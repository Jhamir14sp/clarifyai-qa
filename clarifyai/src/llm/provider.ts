import type { z } from "zod";

/** Agentes de ClarifyAI. Cada uno tiene su prompt versionado en `prompts/`. */
export type AgentName = "evaluacion" | "propuesta";

export interface StructuredRequest<T> {
  /** Prompt del agente (contenido de prompts/*.md). Sin sintaxis propia de ningún proveedor. */
  system: string;
  /** HU serializada (ya enmascarada: sin nombres completos de proyecto). */
  user: string;
  /** Esquema de salida del dominio. Nuestro código valida siempre con él. */
  schema: z.ZodType<T>;
  schemaName: string;
  /**
   * Contexto neutral respecto del proveedor. El MockProvider lo usa para elegir la respuesta fija
   * (`mocks/llm/<huId>.<agent>.json`). Ver SUPUESTO S-04 en docs/decisiones.md.
   */
  meta: { huId: number; agent: AgentName };
}

export interface StructuredResponse<T> {
  data: T;
  model: string;
  usage?: { inputTokens: number; outputTokens: number };
}

export interface LlmProvider {
  readonly name: string;
  generateStructured<T>(req: StructuredRequest<T>): Promise<StructuredResponse<T>>;
}

// ---------------------------------------------------------------------------
// Errores tipados del dominio. Los agentes los manejan por tipo, no por mensaje.
// ---------------------------------------------------------------------------

export class LlmError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "LlmError";
  }
}

/** El modelo se negó a responder. No se guarda evaluación parcial. */
export class LlmRefusalError extends LlmError {
  constructor(message = "El modelo rechazó la solicitud.") {
    super(message);
    this.name = "LlmRefusalError";
  }
}

/** La respuesta se cortó por límite de tokens. No se guarda evaluación parcial. */
export class LlmMaxTokensError extends LlmError {
  constructor(message = "La respuesta del modelo se cortó por el límite de tokens.") {
    super(message);
    this.name = "LlmMaxTokensError";
  }
}

/** La salida no cumple el esquema Zod incluso después de un reintento. */
export class LlmValidationError extends LlmError {
  constructor(
    readonly schemaName: string,
    readonly issues: string[],
  ) {
    super(
      `La respuesta del modelo no cumple el esquema "${schemaName}" tras reintentar: ${issues.join("; ")}`,
    );
    this.name = "LlmValidationError";
  }
}

/** No existe una respuesta fija para el MockProvider. */
export class LlmFixtureNotFoundError extends LlmError {
  constructor(readonly fixture: string) {
    super(`No existe la respuesta simulada "${fixture}".`);
    this.name = "LlmFixtureNotFoundError";
  }
}
