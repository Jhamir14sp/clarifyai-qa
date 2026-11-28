import { expect, test, type APIRequestContext } from "@playwright/test";
import { ADO_MOCK_URL, TEST_ADO_PAT } from "../../support/constants";

/**
 * Estados de error de Azure DevOps. Cambian el modo GLOBAL del mock, por eso este proyecto
 * ("api-estados") corre después de los demás y en serie (P3).
 */
test.describe.configure({ mode: "serial" });

type Mode = "normal" | "401" | "403" | "429-once" | "caido";

async function setMode(request: APIRequestContext, mode: Mode) {
  const res = await request.post(`${ADO_MOCK_URL}/__control/mode`, { data: { mode } });
  expect(res.ok()).toBe(true);
}

test.afterEach(async ({ request }) => {
  await setMode(request, "normal");
});

test("token vencido (401): /api/health → token_invalido y la API da el mensaje de renovación", async ({ request }) => {
  await setMode(request, "401");

  const health = await (await request.get("/api/health")).json();
  expect(health.ado).toBe("token_invalido");

  const res = await request.get("/api/projects");
  expect(res.status()).toBe(502);
  const body = await res.json();
  expect(body).toEqual({
    error: "TOKEN_INVALIDO",
    mensaje:
      "El token de Azure DevOps venció o no es válido. Hay que renovarlo (ver README → Renovación del PAT).",
  });
  expect(JSON.stringify(body)).not.toContain(TEST_ADO_PAT);
});

test("token sin permisos (403): /api/health → sin_permisos", async ({ request }) => {
  await setMode(request, "403");
  expect((await (await request.get("/api/health")).json()).ado).toBe("sin_permisos");
  expect((await request.get("/api/projects")).status()).toBe(502);
});

test("Azure DevOps caído: /api/health → sin_conexion", async ({ request }) => {
  await setMode(request, "caido");
  expect((await (await request.get("/api/health")).json()).ado).toBe("sin_conexion");
  const res = await request.get("/api/projects");
  expect(res.status()).toBe(503);
  expect((await res.json()).error).toBe("SIN_CONEXION");
});

test("429 una vez: el cliente reintenta con backoff y la respuesta es correcta", async ({ request }) => {
  await setMode(request, "429-once");
  const res = await request.get("/api/projects");
  expect(res.status()).toBe(200);
  expect((await res.json()).projects).toHaveLength(3);
});

test("todo normal: /api/health → ok", async ({ request }) => {
  expect((await (await request.get("/api/health")).json()).ado).toBe("ok");
});
