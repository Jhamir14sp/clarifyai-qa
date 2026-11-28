import path from "node:path";
import { z } from "zod";

/**
 * Configuración de ClarifyAI. Todo se lee de variables de entorno (ver `.env.example`).
 * Los valores secretos (ADO_PAT, ANTHROPIC_API_KEY) nunca se registran ni se devuelven en errores.
 */

// Una variable definida pero vacía (`FOO=`) se trata como no definida.
const optionalString = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
  z.string().optional(),
);

const EnvSchema = z
  .object({
    ADO_ORG_URL: z.preprocess(
      (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
      z.url().optional(),
    ),
    ADO_PAT: optionalString,
    ADO_PAT_EXPIRES_ON: z.preprocess(
      (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
      z.iso.date().optional(),
    ),
    ADO_PAT_WARN_DAYS: z.coerce.number().int().min(0).default(15),
    ADO_API_VERSION: z.string().min(1).default("7.1"),
    ADO_TIMEOUT_MS: z.coerce.number().int().positive().default(10_000),
    ADO_ACCEPTANCE_FIELD: z
      .string()
      .min(1)
      .default("Microsoft.VSTS.Common.AcceptanceCriteria"),
    LLM_PROVIDER: z.enum(["claude", "mock"]).default("mock"),
    LLM_MODEL: z.string().min(1).default("claude-opus-5-5"),
    LLM_EFFORT: z.string().min(1).default("medium"),
    ANTHROPIC_API_KEY: optionalString,
    DATA_DIR: z.string().min(1).default("./data"),
    LLM_MOCK_DIR: z.string().min(1).default("./mocks/llm"),
  })
  .superRefine((env, ctx) => {
    if (env.LLM_PROVIDER === "claude" && !env.ANTHROPIC_API_KEY) {
      ctx.addIssue({
        code: "custom",
        path: ["ANTHROPIC_API_KEY"],
        message: "ANTHROPIC_API_KEY es obligatoria cuando LLM_PROVIDER=claude",
      });
    }
  });

export type AppEnv = z.infer<typeof EnvSchema>;

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}

/**
 * Valida la configuración. El mensaje de error solo nombra las variables con problemas,
 * nunca sus valores (podrían ser secretos).
 */
export function parseEnv(source: NodeJS.ProcessEnv | Record<string, string | undefined>): AppEnv {
  const result = EnvSchema.safeParse(source);
  if (!result.success) {
    const detalle = result.error.issues
      .map((i) => `${i.path.join(".") || "(general)"}: ${i.message}`)
      .join("; ");
    throw new ConfigError(`Configuración inválida → ${detalle}`);
  }
  return result.data;
}

export function getEnv(): AppEnv {
  return parseEnv(process.env);
}

/**
 * Convierte una ruta de configuración en absoluta (relativa al directorio de trabajo actual).
 * `turbopackIgnore`: son rutas de ejecución (DATA_DIR, LLM_MOCK_DIR). Sin esta marca, Next copia
 * TODO el proyecto (incluido un posible .env) dentro del build standalone.
 */
export function resolveConfigPath(p: string): string {
  return path.isAbsolute(p) ? p : path.resolve(/*turbopackIgnore: true*/ process.cwd(), p);
}
