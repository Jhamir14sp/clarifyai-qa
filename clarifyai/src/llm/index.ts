import { getEnv, resolveConfigPath, type AppEnv } from "@/config/env";
import { MockProvider } from "./mock-provider";
import { LlmError, type LlmProvider } from "./provider";

export * from "./provider";

/**
 * Elige el proveedor de IA según LLM_PROVIDER. Para agregar otro proveedor basta con crear un
 * archivo en src/llm/ que implemente LlmProvider y registrarlo aquí; los agentes no cambian.
 */
export function getProvider(env: AppEnv = getEnv()): LlmProvider {
  switch (env.LLM_PROVIDER) {
    case "mock":
      return new MockProvider(resolveConfigPath(env.LLM_MOCK_DIR));
    case "claude":
      // ClaudeProvider se implementa en la Fase 2 (hito E4).
      throw new LlmError("El proveedor 'claude' todavía no está implementado (Fase 2).");
  }
}
