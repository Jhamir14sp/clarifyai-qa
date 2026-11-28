import { getEnv, type AppEnv } from "@/config/env";
import { classifyProjectName, redactProjectName } from "@/domain/project-code";
import type { Project, Release, ReleaseDetail } from "@/domain/types";
import { AdoClient } from "./client";
import { FIELD, RELEASE_TYPE } from "./constants";
import { AdoError } from "./errors";
import { extractChildIds, fieldString, onlyUserStories, toRelease, toUserStory, type Redactor } from "./mapper";

/**
 * Casos de uso de lectura de Azure DevOps. Los usan las páginas y los route handlers.
 * El nombre completo del proyecto solo vive dentro de estas funciones (en memoria): nunca se
 * devuelve, ni se registra, ni se incluye en errores.
 */

const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function createAdoClient(env: AppEnv = getEnv()): AdoClient {
  if (!env.ADO_ORG_URL || !env.ADO_PAT) throw new AdoError("NO_CONFIGURADO");
  return new AdoClient({
    orgUrl: env.ADO_ORG_URL,
    pat: env.ADO_PAT,
    apiVersion: env.ADO_API_VERSION,
    timeoutMs: env.ADO_TIMEOUT_MS,
  });
}

interface ProjectContext {
  project: Project;
  redact: Redactor;
  /** Solo para comparar con System.TeamProject. No sale de este módulo. */
  matchesTeamProject: (teamProject: string | null) => boolean;
}

async function resolveProject(client: AdoClient, projectId: string): Promise<ProjectContext> {
  if (!GUID.test(projectId)) throw new AdoError("NO_ENCONTRADO");
  const raw = await client.getProject(projectId);
  const { code } = classifyProjectName(raw.name, raw.id);
  const fullName = raw.name;
  return {
    project: { id: raw.id, code },
    redact: (text) => redactProjectName(text, fullName, code),
    matchesTeamProject: (tp) => tp != null && tp.toLowerCase() === fullName.toLowerCase(),
  };
}

/** Proyectos de la organización, solo con su código enmascarado, ordenados por código. */
export async function listProjects(env: AppEnv = getEnv()): Promise<Project[]> {
  const client = createAdoClient(env);
  const raws = await client.listProjects();
  const projects = raws.map((raw) => {
    const { code, kind } = classifyProjectName(raw.name, raw.id);
    if (kind === "SIN_CODIGO") {
      // Aviso SIN el nombre del proyecto (política de confidencialidad).
      console.warn(
        `[ClarifyAI] El proyecto ${raw.id.slice(0, 8)}… no sigue el formato de código; se muestra como ${code}.`,
      );
    }
    return { id: raw.id, code };
  });
  return projects.sort((a, b) => a.code.localeCompare(b.code, "es"));
}

export async function getProject(projectId: string, env: AppEnv = getEnv()): Promise<Project> {
  return (await resolveProject(createAdoClient(env), projectId)).project;
}

/** Todos los releases del proyecto (cualquier estado) con su número de HU hijas de tipo User Story. */
export async function listReleases(
  projectId: string,
  env: AppEnv = getEnv(),
): Promise<{ project: Project; releases: Release[] }> {
  const client = createAdoClient(env);
  const ctx = await resolveProject(client, projectId);

  const ids = await client.queryReleaseIds(projectId);
  if (ids.length === 0) return { project: ctx.project, releases: [] };

  const items = await client.getWorkItemsBatch(ids, { expandRelations: true });
  const releasesById = new Map(items.map((i) => [i.id, i]));

  const childIdsByRelease = new Map(items.map((i) => [i.id, extractChildIds(i.relations)]));
  const allChildIds = [...new Set([...childIdsByRelease.values()].flat())];
  const children = allChildIds.length
    ? await client.getWorkItemsBatch(allChildIds, { fields: [FIELD.ID, FIELD.TYPE] })
    : [];
  const storyIds = new Set(onlyUserStories(children).map((c) => c.id));

  // Se respeta el orden de la consulta WIQL (más reciente primero).
  const releases = ids
    .map((id) => releasesById.get(id))
    .filter((i) => i !== undefined)
    .map((item) => {
      const count = (childIdsByRelease.get(item.id) ?? []).filter((c) => storyIds.has(c)).length;
      return toRelease(item, count, ctx.redact);
    });

  return { project: ctx.project, releases };
}

/** Un release con sus HU: solo hijos (Hierarchy-Forward) de tipo User Story. */
export async function getReleaseDetail(
  projectId: string,
  releaseId: number,
  env: AppEnv = getEnv(),
): Promise<ReleaseDetail> {
  if (!Number.isInteger(releaseId) || releaseId <= 0) throw new AdoError("NO_ENCONTRADO");
  const client = createAdoClient(env);
  const ctx = await resolveProject(client, projectId);

  const item = await client.getWorkItemWithRelations(releaseId);
  // Debe ser un Release y pertenecer al proyecto de la URL.
  if (
    fieldString(item, FIELD.TYPE) !== RELEASE_TYPE ||
    !ctx.matchesTeamProject(fieldString(item, FIELD.TEAM_PROJECT))
  ) {
    throw new AdoError("NO_ENCONTRADO");
  }

  const childIds = extractChildIds(item.relations);
  const children = childIds.length
    ? await client.getWorkItemsBatch(childIds, {
        fields: [
          FIELD.ID,
          FIELD.TITLE,
          FIELD.STATE,
          FIELD.TYPE,
          FIELD.DESCRIPTION,
          env.ADO_ACCEPTANCE_FIELD,
          FIELD.CHANGED_DATE,
        ],
      })
    : [];

  const stories = onlyUserStories(children)
    .sort((a, b) => a.id - b.id)
    .map((s) => toUserStory(s, env.ADO_ACCEPTANCE_FIELD, ctx.redact));

  return {
    project: ctx.project,
    release: toRelease(item, stories.length, ctx.redact),
    stories,
  };
}

export type AdoHealth = "ok" | "token_invalido" | "sin_permisos" | "sin_conexion";

/** Estado de la conexión con Azure DevOps para /api/health (P6). */
export async function checkAdoHealth(env: AppEnv = getEnv()): Promise<AdoHealth> {
  if (!env.ADO_ORG_URL || !env.ADO_PAT) return "token_invalido";
  try {
    await createAdoClient(env).ping();
    return "ok";
  } catch (err) {
    if (err instanceof AdoError) {
      if (err.kind === "TOKEN_INVALIDO") return "token_invalido";
      if (err.kind === "SIN_PERMISOS") return "sin_permisos";
    }
    return "sin_conexion";
  }
}
