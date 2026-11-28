/**
 * Servidor mock de la API REST de Azure DevOps (solo los endpoints que usa ClarifyAI).
 * Responde a partir de `datos/hu-sinteticas.json` (datos SINTÉTICOS).
 *
 * Se usa porque las llamadas a ADO salen del servidor de Next.js y `page.route` de Playwright
 * no las intercepta: las pruebas apuntan ADO_ORG_URL a este servidor.
 *
 * Variables:
 *   MOCK_ADO_PORT  (4010)                     Puerto.
 *   MOCK_ADO_PAT   (pat-sintetico-de-prueba)  Único token aceptado; cualquier otro → 401.
 *   MOCK_ADO_DATA  (datos/hu-sinteticas.json) Archivo de datos.
 *
 * Endpoint de control SOLO para pruebas (P3): POST /__control/mode { "mode": ... }
 *   normal | 401 | 403 | 429-once | caido
 */
import { readFileSync } from "node:fs";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import path from "node:path";

// ── Datos ──────────────────────────────────────────────────────────────────────────────────────

interface SyntheticProject {
  id: string;
  nombre: string;
}
interface SyntheticWorkItem {
  id: number;
  proyectoId: string;
  tipo: string;
  titulo: string;
  estado: string;
  fechaCambio: string;
  descripcion?: string | null;
  criterios?: string | null;
  relaciones?: { rel: string; id: number }[];
}
interface SyntheticData {
  proyectos: SyntheticProject[];
  workItems: SyntheticWorkItem[];
}

const PORT = Number(process.env.MOCK_ADO_PORT ?? 4010);
const PAT = process.env.MOCK_ADO_PAT ?? "pat-sintetico-de-prueba";
const DATA_FILE = path.resolve(process.env.MOCK_ADO_DATA ?? "datos/hu-sinteticas.json");
const PROJECTS_PAGE_SIZE = 2; // Pequeño a propósito: obliga al cliente a paginar.
const ACCEPTANCE_FIELD = "Microsoft.VSTS.Common.AcceptanceCriteria";

const data = JSON.parse(readFileSync(DATA_FILE, "utf8")) as SyntheticData;
const projectsById = new Map(data.proyectos.map((p) => [p.id.toLowerCase(), p]));
const itemsById = new Map(data.workItems.map((w) => [w.id, w]));

type Mode = "normal" | "401" | "403" | "429-once" | "caido";
const MODES: Mode[] = ["normal", "401", "403", "429-once", "caido"];
let mode: Mode = "normal";

// ── Utilidades ─────────────────────────────────────────────────────────────────────────────────

function send(res: ServerResponse, status: number, body?: unknown, headers: Record<string, string> = {}) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", ...headers });
  res.end(body === undefined ? "" : JSON.stringify(body));
}

function adoError(res: ServerResponse, status: number, message: string) {
  send(res, status, { $id: "1", message, typeKey: "MockError", errorCode: 0 });
}

async function readJson(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(c as Buffer);
  const text = Buffer.concat(chunks).toString("utf8");
  return text ? JSON.parse(text) : {};
}

function isAuthorized(req: IncomingMessage): boolean {
  const expected = "Basic " + Buffer.from(":" + PAT).toString("base64");
  return req.headers.authorization === expected;
}

function workItemUrl(origin: string, id: number) {
  return `${origin}/_apis/wit/workItems/${id}`;
}

function toAdoWorkItem(
  w: SyntheticWorkItem,
  origin: string,
  opts: { fields?: string[]; relations?: boolean },
) {
  const project = projectsById.get(w.proyectoId.toLowerCase());
  const all: Record<string, unknown> = {
    "System.Id": w.id,
    "System.TeamProject": project?.nombre,
    "System.WorkItemType": w.tipo,
    "System.Title": w.titulo,
    "System.State": w.estado,
    "System.ChangedDate": w.fechaCambio,
  };
  // Como en ADO real: los campos vacíos no se devuelven.
  if (w.descripcion) all["System.Description"] = w.descripcion;
  if (w.criterios) all[ACCEPTANCE_FIELD] = w.criterios;

  const fields = opts.fields
    ? Object.fromEntries(opts.fields.filter((f) => f in all).map((f) => [f, all[f]]))
    : all;

  const result: Record<string, unknown> = { id: w.id, rev: 1, fields, url: workItemUrl(origin, w.id) };
  if (opts.relations) {
    result.relations = (w.relaciones ?? []).map((r) => ({
      rel: r.rel,
      url: workItemUrl(origin, r.id),
      attributes: { isLocked: false, name: r.rel.split(".").pop() },
    }));
  }
  return result;
}

// ── Rutas ──────────────────────────────────────────────────────────────────────────────────────

async function handle(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
  const origin = url.origin;
  const p = url.pathname.replace(/\/+$/, "");

  // Endpoints propios del mock (sin autenticación).
  if (p === "/__health") return send(res, 200, { status: "ok", mode });
  if (p === "/__control/mode") {
    if (req.method === "POST") {
      const body = (await readJson(req)) as { mode?: Mode };
      if (!body.mode || !MODES.includes(body.mode)) return send(res, 400, { error: "modo inválido" });
      mode = body.mode;
    }
    return send(res, 200, { mode });
  }

  // Simulación de fallos.
  if (mode === "caido") {
    req.socket.destroy();
    return;
  }
  if (mode === "429-once") {
    mode = "normal";
    return send(res, 429, { message: "Too many requests" }, { "Retry-After": "0" });
  }
  if (mode === "401" || !isAuthorized(req)) return adoError(res, 401, "Unauthorized");
  if (mode === "403") return adoError(res, 403, "Forbidden");

  if (!url.searchParams.get("api-version")) return adoError(res, 400, "api-version requerido");

  // GET /_apis/projects
  if (req.method === "GET" && p === "/_apis/projects") {
    const top = Number(url.searchParams.get("$top") ?? PROJECTS_PAGE_SIZE);
    const start = Number(url.searchParams.get("continuationToken") ?? 0);
    const page = data.proyectos.slice(start, start + Math.min(top, PROJECTS_PAGE_SIZE));
    const next = start + page.length;
    const headers: Record<string, string> =
      next < data.proyectos.length && !url.searchParams.has("$top")
        ? { "x-ms-continuationtoken": String(next) }
        : {};
    return send(
      res,
      200,
      { count: page.length, value: page.map((x) => ({ id: x.id, name: x.nombre, state: "wellFormed" })) },
      headers,
    );
  }

  // GET /_apis/projects/{id}
  let m = /^\/_apis\/projects\/([^/]+)$/.exec(p);
  if (req.method === "GET" && m) {
    const project = projectsById.get(decodeURIComponent(m[1]).toLowerCase());
    if (!project) return adoError(res, 404, "Project not found");
    return send(res, 200, { id: project.id, name: project.nombre, state: "wellFormed" });
  }

  // POST /{project}/_apis/wit/wiql
  m = /^\/([^/]+)\/_apis\/wit\/wiql$/.exec(p);
  if (req.method === "POST" && m) {
    const project = projectsById.get(decodeURIComponent(m[1]).toLowerCase());
    if (!project) return adoError(res, 404, "Project not found");
    const body = (await readJson(req)) as { query?: string };
    if (!body.query?.includes("[System.WorkItemType] = 'Release'")) {
      return adoError(res, 400, "Consulta WIQL no soportada por el mock");
    }
    const releases = data.workItems
      .filter((w) => w.proyectoId.toLowerCase() === project.id.toLowerCase() && w.tipo === "Release")
      .sort((a, b) => b.fechaCambio.localeCompare(a.fechaCambio));
    return send(res, 200, {
      queryType: "flat",
      workItems: releases.map((w) => ({ id: w.id, url: workItemUrl(origin, w.id) })),
    });
  }

  // GET /_apis/wit/workitems/{id}
  m = /^\/_apis\/wit\/workitems\/(\d+)$/i.exec(p);
  if (req.method === "GET" && m) {
    const item = itemsById.get(Number(m[1]));
    if (!item) return adoError(res, 404, "Work item not found");
    const expand = (url.searchParams.get("$expand") ?? "").toLowerCase();
    return send(res, 200, toAdoWorkItem(item, origin, { relations: expand === "relations" || expand === "all" }));
  }

  // POST /_apis/wit/workitemsbatch
  if (req.method === "POST" && /^\/_apis\/wit\/workitemsbatch$/i.test(p)) {
    const body = (await readJson(req)) as {
      ids?: number[];
      fields?: string[];
      $expand?: string;
      errorPolicy?: string;
    };
    const ids = body.ids ?? [];
    if (ids.length === 0 || ids.length > 200) return adoError(res, 400, "Entre 1 y 200 IDs");
    if (body.fields && body.$expand && body.$expand.toLowerCase() !== "none") {
      return adoError(res, 400, "No se puede usar $expand junto con fields");
    }
    const omit = body.errorPolicy?.toLowerCase() === "omit";
    const value = [];
    for (const id of ids) {
      const item = itemsById.get(id);
      if (!item) {
        if (!omit) return adoError(res, 404, `Work item ${id} not found`);
        value.push(null);
        continue;
      }
      value.push(
        toAdoWorkItem(item, origin, {
          fields: body.fields,
          relations: (body.$expand ?? "").toLowerCase() === "relations",
        }),
      );
    }
    return send(res, 200, { count: value.length, value });
  }

  return adoError(res, 404, "Ruta no soportada por el mock");
}

const server = createServer((req, res) => {
  handle(req, res).catch(() => {
    if (!res.headersSent) adoError(res, 500, "Error interno del mock");
  });
});

server.listen(PORT, () => {
  console.log(`[mock-ado] Escuchando en http://localhost:${PORT} (datos: ${path.basename(DATA_FILE)})`);
});
