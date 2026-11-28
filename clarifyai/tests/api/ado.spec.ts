import { expect, test, type APIResponse } from "@playwright/test";
import { FULL_PROJECT_NAMES, PROJECT, RELEASE } from "../support/constants";

/** Falla si la respuesta contiene algún nombre completo de proyecto (confidencialidad). */
async function expectNoProjectNames(res: APIResponse) {
  const text = await res.text();
  for (const name of FULL_PROJECT_NAMES) {
    expect(text.toLowerCase(), `la respuesta contiene "${name}"`).not.toContain(name.toLowerCase());
  }
}

test.describe("GET /api/projects", () => {
  test("lista los 3 proyectos solo con su código, ordenados (con paginación del mock)", async ({ request }) => {
    const res = await request.get("/api/projects");
    expect(res.status()).toBe(200);
    const { projects } = await res.json();
    expect(projects).toEqual([
      { id: PROJECT.MANTENIMIENTO, code: "2026-SSI-048" },
      { id: PROJECT.ESTRATEGICO, code: "2026-T3-P12" },
      { id: PROJECT.LIBRE, code: "SIN-CODIGO-C4D6E8F0" },
    ]);
    await expectNoProjectNames(res);
  });
});

test.describe("GET /api/projects/[projectId]/releases", () => {
  test("lista TODOS los releases (incluido Ready for QA), del más reciente al más antiguo", async ({ request }) => {
    const res = await request.get(`/api/projects/${PROJECT.ESTRATEGICO}/releases`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.project).toEqual({ id: PROJECT.ESTRATEGICO, code: "2026-T3-P12" });
    expect(
      body.releases.map((r: { id: number; state: string; storyCount: number }) => [r.id, r.state, r.storyCount]),
    ).toEqual([
      [RELEASE.REL2, "New", 2],
      [RELEASE.REL1, "Active", 3], // el Bug hijo y la HU Related no cuentan
      [RELEASE.REL3, "Ready for QA", 0],
    ]);
    await expectNoProjectNames(res);
  });

  test("proyecto sin releases → lista vacía", async ({ request }) => {
    const res = await request.get(`/api/projects/${PROJECT.MANTENIMIENTO}/releases`);
    expect(res.status()).toBe(200);
    expect((await res.json()).releases).toEqual([]);
  });

  test("proyecto inexistente → 404 con mensaje en español", async ({ request }) => {
    const res = await request.get("/api/projects/00000000-0000-4000-8000-000000000000/releases");
    expect(res.status()).toBe(404);
    expect(await res.json()).toEqual({
      error: "NO_ENCONTRADO",
      mensaje: "El recurso solicitado no existe en Azure DevOps.",
    });
  });

  test("ID de proyecto que no es GUID → 404 (no se llama a ADO con texto arbitrario)", async ({ request }) => {
    const res = await request.get("/api/projects/..%2F_apis/releases");
    expect(res.status()).toBe(404);
  });
});

test.describe("GET /api/projects/[projectId]/releases/[releaseId]", () => {
  const url = (releaseId: number | string, projectId: string = PROJECT.ESTRATEGICO) =>
    `/api/projects/${projectId}/releases/${releaseId}`;

  test("REL-1: solo las HU hijas de tipo User Story (sin el Bug ni la HU Related)", async ({ request }) => {
    const res = await request.get(url(RELEASE.REL1));
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.release).toMatchObject({ id: RELEASE.REL1, state: "Active", storyCount: 3 });
    expect(body.stories.map((s: { id: number }) => s.id)).toEqual([101, 102, 103]);
    await expectNoProjectNames(res);
  });

  test("criterios ausentes → null; criterios HTML → texto plano", async ({ request }) => {
    const { stories } = await (await request.get(url(RELEASE.REL1))).json();
    const hu101 = stories.find((s: { id: number }) => s.id === 101);
    const hu103 = stories.find((s: { id: number }) => s.id === 103);

    expect(hu101.acceptanceCriteria).toBeNull();
    // El nombre del proyecto que menciona la HU 101 llega enmascarado (P1).
    expect(hu101.description).toContain("Como cliente de 2026-T3-P12 quiero");

    expect(hu103.acceptanceCriteria).not.toMatch(/<[^>]+>|&nbsp;|&quot;/);
    expect(hu103.acceptanceCriteria).toContain('- Dado un carrito con S/ 200 y el cupón vigente AHORRO10');
    expect(hu103.acceptanceCriteria).toContain('"Cupón aplicado"');
    expect(hu103.contentHash).toMatch(/^[0-9a-f]{64}$/);
  });

  test("release sin HU → lista vacía", async ({ request }) => {
    const res = await request.get(url(RELEASE.REL3));
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.release).toMatchObject({ id: RELEASE.REL3, state: "Ready for QA", storyCount: 0 });
    expect(body.stories).toEqual([]);
  });

  test("release inexistente → 404", async ({ request }) => {
    expect((await request.get(url(99999))).status()).toBe(404);
  });

  test("un work item que no es Release → 404", async ({ request }) => {
    expect((await request.get(url(101))).status()).toBe(404);
  });

  test("release de otro proyecto → 404", async ({ request }) => {
    expect((await request.get(url(RELEASE.REL1, PROJECT.MANTENIMIENTO))).status()).toBe(404);
  });

  test("ID de release no numérico → 404", async ({ request }) => {
    expect((await request.get(url("abc"))).status()).toBe(404);
  });
});
