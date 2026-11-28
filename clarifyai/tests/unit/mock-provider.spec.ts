import path from "node:path";
import { expect, test } from "@playwright/test";
import { z } from "zod";
import { parseEnv } from "@/config/env";
import { getProvider } from "@/llm";
import { MockProvider } from "@/llm/mock-provider";
import {
  LlmError,
  LlmFixtureNotFoundError,
  LlmValidationError,
} from "@/llm/provider";

// Esquema de prueba (el esquema real de Evaluation llega en la Fase 2).
const EsquemaPrueba = z.object({
  clasificacion: z.enum([
    "CRITERIOS_AUSENTES",
    "AMBIGUEDAD",
    "CONTRADICCION",
    "COBERTURA_PARCIAL",
    "BIEN_DEFINIDA",
  ]),
  preguntas: z
    .array(z.object({ texto: z.string().min(1), severidad: z.enum(["BLOQUEANTE", "MAYOR", "MENOR"]) }))
    .max(5),
});

const fixturesDir = path.resolve(__dirname, "../fixtures/llm");

function solicitud(huId: number) {
  return {
    system: "prompt de prueba",
    user: "HU de prueba",
    schema: EsquemaPrueba,
    schemaName: "EsquemaPrueba",
    meta: { huId, agent: "evaluacion" as const },
  };
}

test.describe("MockProvider", () => {
  test("devuelve la respuesta fija validada con el esquema", async () => {
    const provider = new MockProvider(fixturesDir);
    const res = await provider.generateStructured(solicitud(101));

    expect(res.model).toBe("mock-fixture");
    expect(res.data.clasificacion).toBe("AMBIGUEDAD");
    expect(res.data.preguntas).toHaveLength(1);
    expect(provider.requests).toHaveLength(1);
  });

  test("falla con LlmValidationError si la salida no cumple el esquema (tras reintentar)", async () => {
    const provider = new MockProvider(fixturesDir);
    await expect(provider.generateStructured(solicitud(102))).rejects.toBeInstanceOf(
      LlmValidationError,
    );
  });

  test("falla con LlmFixtureNotFoundError si no hay respuesta simulada", async () => {
    const provider = new MockProvider(fixturesDir);
    await expect(provider.generateStructured(solicitud(999))).rejects.toBeInstanceOf(
      LlmFixtureNotFoundError,
    );
  });

  test("rechaza un huId inválido (evita rutas arbitrarias)", async () => {
    const provider = new MockProvider(fixturesDir);
    await expect(provider.generateStructured(solicitud(-1))).rejects.toBeInstanceOf(LlmError);
  });
});

test.describe("getProvider y configuración", () => {
  test("LLM_PROVIDER=mock devuelve el MockProvider", () => {
    const provider = getProvider(parseEnv({ LLM_PROVIDER: "mock" }));
    expect(provider.name).toBe("mock");
  });

  test("por defecto usa el proveedor mock y los valores documentados", () => {
    const env = parseEnv({});
    expect(env.LLM_PROVIDER).toBe("mock");
    expect(env.ADO_PAT_WARN_DAYS).toBe(15);
    expect(env.ADO_API_VERSION).toBe("7.1");
    expect(env.DATA_DIR).toBe("./data");
  });

  test("LLM_PROVIDER=claude sin API key falla sin exponer valores", () => {
    expect(() => parseEnv({ LLM_PROVIDER: "claude", ADO_PAT: "secreto-no-mostrar" })).toThrow(
      /ANTHROPIC_API_KEY/,
    );
    try {
      parseEnv({ LLM_PROVIDER: "claude", ADO_PAT: "secreto-no-mostrar" });
    } catch (err) {
      expect(String(err)).not.toContain("secreto-no-mostrar");
    }
  });
});
