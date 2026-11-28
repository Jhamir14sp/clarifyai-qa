import path from "node:path";
import { defineConfig, devices } from "@playwright/test";
import { ADO_MOCK_PORT, ADO_MOCK_URL, TEST_ADO_PAT } from "./tests/support/constants";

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
    { name: "api", testDir: "./tests/api", testIgnore: "**/estados/**" },
    { name: "e2e", testDir: "./tests/e2e", use: { ...devices["Desktop Chrome"] } },
    {
      // Cambian el modo del mock de ADO (401, 403, 429, caído): corren al final y en serie (P3).
      name: "api-estados",
      testDir: "./tests/api/estados",
      dependencies: ["unit", "api", "e2e"],
      fullyParallel: false,
    },
  ],
  webServer: [
    {
      command: "npx tsx mocks/ado-server.ts",
      url: `${ADO_MOCK_URL}/__health`,
      reuseExistingServer: !isCI,
      timeout: 30_000,
      env: {
        MOCK_ADO_PORT: String(ADO_MOCK_PORT),
        MOCK_ADO_PAT: TEST_ADO_PAT,
        MOCK_ADO_DATA: path.resolve(__dirname, "datos/hu-sinteticas.json"),
      },
    },
    {
      // En CI se prueba el build standalone (lo mismo que se desplegará); en local, el modo dev.
      // Se invoca node directamente (no `npm start`): en Windows npm no reenvía la señal de cierre.
      command: isCI ? "node .next/standalone/server.js" : "npm run dev",
      url: `${baseURL}/api/health`,
      reuseExistingServer: !isCI,
      timeout: 120_000,
      env: {
        PORT: String(PORT),
        ADO_ORG_URL: ADO_MOCK_URL,
        ADO_PAT: TEST_ADO_PAT,
        ADO_PAT_EXPIRES_ON: "",
        ADO_TIMEOUT_MS: "5000",
        LLM_PROVIDER: "mock",
        // Rutas absolutas: el server.js standalone cambia el directorio de trabajo.
        LLM_MOCK_DIR: path.resolve(__dirname, "mocks/llm"),
        DATA_DIR: path.resolve(__dirname, "test-data"),
      },
    },
  ],
});
