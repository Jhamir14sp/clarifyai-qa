import { expect, test } from "@playwright/test";
import { TEST_ADO_PAT } from "../support/constants";

test("GET /api/health → ado ok y PAT sin fecha configurada", async ({ request }) => {
  const res = await request.get("/api/health");
  expect(res.status()).toBe(200);
  const body = await res.json();
  expect(body).toEqual({ ado: "ok", patExpiresOn: null, diasRestantes: null });
  expect(JSON.stringify(body)).not.toContain(TEST_ADO_PAT);
});
