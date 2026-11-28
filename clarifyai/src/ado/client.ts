import { z } from "zod";
import {
  BACKOFF_BASE_MS,
  BACKOFF_MAX_MS,
  BATCH_MAX_IDS,
  MAX_RETRIES_429,
  RELEASE_TYPE,
} from "./constants";
import { AdoError } from "./errors";

/**
 * Cliente de la API REST de Azure DevOps. SOLO LECTURA: no expone ninguna operación de escritura
 * (la única llamada POST es WIQL/workitemsbatch, que son consultas).
 *
 * Todas las llamadas usan el ID (GUID) del proyecto, nunca su nombre.
 */

// ── Esquemas de las respuestas de ADO (se validan: si no cumplen → RESPUESTA_INVALIDA) ──────────

export const RawProjectSchema = z.object({
  id: z.string(),
  name: z.string(),
});
export type RawProject = z.infer<typeof RawProjectSchema>;

const ProjectListSchema = z.object({ value: z.array(RawProjectSchema) });

const WiqlSchema = z.object({
  workItems: z.array(z.object({ id: z.number().int() })),
});

export const RawRelationSchema = z.object({
  rel: z.string(),
  url: z.string(),
});
export type RawRelation = z.infer<typeof RawRelationSchema>;

export const RawWorkItemSchema = z.object({
  id: z.number().int(),
  fields: z.record(z.string(), z.unknown()).default({}),
  relations: z.array(RawRelationSchema).nullish(),
});
export type RawWorkItem = z.infer<typeof RawWorkItemSchema>;

const BatchSchema = z.object({
  // Con errorPolicy "Omit", los IDs inexistentes llegan como null.
  value: z.array(RawWorkItemSchema.nullable()),
});

// ─────────────────────────────────────────────────────────────────────────────────────────────

export interface AdoClientConfig {
  orgUrl: string;
  pat: string;
  apiVersion: string;
  timeoutMs: number;
  /** Para pruebas: permite reemplazar la espera del backoff. */
  sleep?: (ms: number) => Promise<void>;
}

const defaultSleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const MAX_PROJECT_PAGES = 50;

export class AdoClient {
  private readonly base: string;
  private readonly auth: string;
  private readonly sleep: (ms: number) => Promise<void>;

  constructor(private readonly config: AdoClientConfig) {
    this.base = config.orgUrl.replace(/\/+$/, "");
    this.auth = "Basic " + Buffer.from(":" + config.pat).toString("base64");
    this.sleep = config.sleep ?? defaultSleep;
  }

  /** Lista todos los proyectos de la organización (sigue el token de continuación). */
  async listProjects(): Promise<RawProject[]> {
    const all: RawProject[] = [];
    let continuationToken: string | undefined;
    for (let page = 0; page < MAX_PROJECT_PAGES; page++) {
      const query: Record<string, string> = {};
      if (continuationToken) query.continuationToken = continuationToken;
      const { body, headers } = await this.request("GET", "/_apis/projects", { query });
      all.push(...parse(ProjectListSchema, body).value);
      continuationToken = headers.get("x-ms-continuationtoken") ?? undefined;
      if (!continuationToken) break;
    }
    return all;
  }

  /** Prueba de conexión liviana para /api/health. */
  async ping(): Promise<void> {
    const { body } = await this.request("GET", "/_apis/projects", { query: { $top: "1" } });
    parse(ProjectListSchema, body);
  }

  async getProject(projectId: string): Promise<RawProject> {
    const { body } = await this.request("GET", `/_apis/projects/${encodeURIComponent(projectId)}`);
    return parse(RawProjectSchema, body);
  }

  /** IDs de todos los releases del proyecto (cualquier estado), del más reciente al más antiguo. */
  async queryReleaseIds(projectId: string): Promise<number[]> {
    const query =
      "SELECT [System.Id] FROM WorkItems WHERE [System.TeamProject] = @project " +
      `AND [System.WorkItemType] = '${RELEASE_TYPE}' ORDER BY [System.ChangedDate] DESC`;
    const { body } = await this.request(
      "POST",
      `/${encodeURIComponent(projectId)}/_apis/wit/wiql`,
      { body: { query } },
    );
    return parse(WiqlSchema, body).workItems.map((w) => w.id);
  }

  async getWorkItemWithRelations(id: number): Promise<RawWorkItem> {
    const { body } = await this.request("GET", `/_apis/wit/workitems/${id}`, {
      query: { $expand: "relations" },
    });
    return parse(RawWorkItemSchema, body);
  }

  /**
   * Obtiene work items en lotes de máximo 200 IDs. Con `fields` trae solo esos campos;
   * con `expandRelations` trae todos los campos y los vínculos (ADO no permite ambos a la vez).
   */
  async getWorkItemsBatch(
    ids: number[],
    opts: { fields: string[] } | { expandRelations: true },
  ): Promise<RawWorkItem[]> {
    const result: RawWorkItem[] = [];
    for (let i = 0; i < ids.length; i += BATCH_MAX_IDS) {
      const chunk = ids.slice(i, i + BATCH_MAX_IDS);
      const payload =
        "fields" in opts
          ? { ids: chunk, fields: opts.fields, errorPolicy: "Omit" }
          : { ids: chunk, $expand: "Relations", errorPolicy: "Omit" };
      const { body } = await this.request("POST", "/_apis/wit/workitemsbatch", { body: payload });
      for (const item of parse(BatchSchema, body).value) {
        if (item) result.push(item);
      }
    }
    return result;
  }

  // ── HTTP ────────────────────────────────────────────────────────────────────────────────────

  private async request(
    method: "GET" | "POST",
    path: string,
    opts: { query?: Record<string, string>; body?: unknown } = {},
  ): Promise<{ body: unknown; headers: Headers }> {
    const url = new URL(this.base + path);
    for (const [k, v] of Object.entries(opts.query ?? {})) url.searchParams.set(k, v);
    url.searchParams.set("api-version", this.config.apiVersion);

    for (let attempt = 0; ; attempt++) {
      let res: Response;
      try {
        res = await fetch(url, {
          method,
          headers: {
            Authorization: this.auth,
            Accept: "application/json",
            ...(opts.body !== undefined ? { "Content-Type": "application/json" } : {}),
          },
          body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
          signal: AbortSignal.timeout(this.config.timeoutMs),
          cache: "no-store",
        });
      } catch {
        // Red caída, DNS o timeout. No se propaga el error original (podría incluir la URL).
        throw new AdoError("SIN_CONEXION");
      }

      if (res.status === 429) {
        if (attempt >= MAX_RETRIES_429) throw new AdoError("LIMITE_DE_SOLICITUDES", 429);
        await this.sleep(backoffMs(attempt, res.headers.get("retry-after")));
        continue;
      }

      // ADO responde 203 con una página de inicio de sesión cuando el token no es válido.
      if (res.status === 401 || res.status === 203) throw new AdoError("TOKEN_INVALIDO", res.status);
      if (res.status === 403) throw new AdoError("SIN_PERMISOS", 403);
      if (res.status === 404) throw new AdoError("NO_ENCONTRADO", 404);
      if (res.status >= 500) throw new AdoError("SIN_CONEXION", res.status);
      if (!res.ok) throw new AdoError("RESPUESTA_INVALIDA", res.status);

      let body: unknown;
      try {
        body = await res.json();
      } catch {
        throw new AdoError("RESPUESTA_INVALIDA", res.status);
      }
      return { body, headers: res.headers };
    }
  }
}

export function backoffMs(attempt: number, retryAfter: string | null): number {
  const seconds = retryAfter ? Number(retryAfter) : NaN;
  const ms = Number.isFinite(seconds) && seconds >= 0 ? seconds * 1000 : BACKOFF_BASE_MS * 2 ** attempt;
  return Math.min(ms, BACKOFF_MAX_MS);
}

function parse<T>(schema: z.ZodType<T>, body: unknown): T {
  const r = schema.safeParse(body);
  if (!r.success) throw new AdoError("RESPUESTA_INVALIDA");
  return r.data;
}
