import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.TEST_PORT ?? 3100);
const baseURL = `http://localhost:${PORT}`;
const isCI = !!process.env.CI;

export default defineConfig({
  testDir: "./tests",
  // tests/eval se ejecuta a mano contra el LLM real (Fase 3), nunca en CI.
  testIgnore: ["**/eval/**"],
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "unit", testDir: "./tests/unit" },
    { name: "api", testDir: "./tests/api" },
    { name: "e2e", testDir: "./tests/e2e", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    // En CI se prueba el build standalone (lo mismo que se desplegará); en local, el modo dev.
    // Se invoca node directamente (no `npm start`): en Windows npm no reenvía la señal de cierre
    // al proceso hijo y Playwright queda esperando varios minutos al terminar.
    command: isCI ? "node .next/standalone/server.js" : "npm run dev",
    url: `${baseURL}/api/health`,
    reuseExistingServer: !isCI,
    timeout: 120_000,
    env: {
      PORT: String(PORT),
      LLM_PROVIDER: "mock",
      // Rutas absolutas: el server.js standalone cambia el directorio de trabajo.
      LLM_MOCK_DIR: path.resolve(__dirname, "mocks/llm"),
      DATA_DIR: path.resolve(__dirname, "test-data"),
    },
  },
});
