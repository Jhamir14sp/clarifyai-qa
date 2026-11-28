import type { z } from "zod";
import { LlmValidationError } from "./provider";

export interface RawAttempt {
  raw: unknown;
  model: string;
  usage?: { inputTokens: number; outputTokens: number };
}

/**
 * Valida la salida del proveedor con el esquema del dominio. Si no valida, reintenta una vez
 * (nueva llamada al proveedor) y, si vuelve a fallar, lanza LlmValidationError.
 * Se aplica a todos los proveedores, aunque el proveedor garantice JSON.
 */
export async function validateWithRetry<T>(
  schema: z.ZodType<T>,
  schemaName: string,
  attempt: () => Promise<RawAttempt>,
  maxAttempts = 2,
): Promise<{ data: T; model: string; usage?: RawAttempt["usage"] }> {
  let lastIssues: string[] = [];
  for (let i = 0; i < maxAttempts; i++) {
    const { raw, model, usage } = await attempt();
    const parsed = schema.safeParse(raw);
    if (parsed.success) {
      return { data: parsed.data, model, usage };
    }
    lastIssues = parsed.error.issues.map(
      (issue) => `${issue.path.join(".") || "(raíz)"}: ${issue.message}`,
    );
  }
  throw new LlmValidationError(schemaName, lastIssues);
}
