import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  LlmError,
  LlmFixtureNotFoundError,
  type AgentName,
  type LlmProvider,
  type StructuredRequest,
  type StructuredResponse,
} from "./provider";
import { validateWithRetry } from "./validate";

const AGENTS: readonly AgentName[] = ["evaluacion", "propuesta"];

export const MOCK_MODEL = "mock-fixture";

/**
 * Proveedor simulado: devuelve respuestas fijas desde `<dir>/<huId>.<agente>.json`.
 * Es el único proveedor que se usa en CI. Valida con Zod igual que cualquier otro proveedor.
 */
export class MockProvider implements LlmProvider {
  readonly name = "mock";

  /** Solicitudes recibidas (para verificar en pruebas qué se envía al LLM). */
  readonly requests: Array<{ system: string; user: string; schemaName: string }> = [];

  constructor(private readonly fixturesDir: string) {}

  async generateStructured<T>(req: StructuredRequest<T>): Promise<StructuredResponse<T>> {
    const { huId, agent } = req.meta;
    // Evita rutas arbitrarias: el huId debe ser entero positivo y el agente uno conocido.
    if (!Number.isInteger(huId) || huId <= 0 || !AGENTS.includes(agent)) {
      throw new LlmError("Parámetros inválidos para la respuesta simulada.");
    }
    this.requests.push({ system: req.system, user: req.user, schemaName: req.schemaName });

    const fixture = `${huId}.${agent}.json`;
    const file = path.join(this.fixturesDir, fixture);

    return validateWithRetry(req.schema, req.schemaName, async () => ({
      raw: await readFixture(file, fixture),
      model: MOCK_MODEL,
    }));
  }
}

async function readFixture(file: string, fixture: string): Promise<unknown> {
  let text: string;
  try {
    text = await readFile(file, "utf8");
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      throw new LlmFixtureNotFoundError(fixture);
    }
    throw err;
  }
  try {
    return JSON.parse(text) as unknown;
  } catch (err) {
    throw new LlmError(`La respuesta simulada "${fixture}" no es JSON válido.`, { cause: err });
  }
}
