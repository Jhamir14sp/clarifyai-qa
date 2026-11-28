import { expect, test } from "@playwright/test";

test("GET /api/health responde 200 (prueba de humo)", async ({ request }) => {
  const res = await request.get("/api/health");
  expect(res.status()).toBe(200);
  expect(await res.json()).toMatchObject({ status: "ok", servicio: "ClarifyAI" });
});
