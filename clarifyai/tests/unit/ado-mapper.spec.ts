import { expect, test } from "@playwright/test";
import { backoffMs, type RawWorkItem } from "@/ado/client";
import { extractChildIds, onlyUserStories, toRelease, toUserStory } from "@/ado/mapper";
import { redactProjectName } from "@/domain/project-code";

const ORG = "https://dev.azure.com/org-sintetica";
const AC = "Microsoft.VSTS.Common.AcceptanceCriteria";

function rel(rel: string, id: number) {
  return { rel, url: `${ORG}/_apis/wit/workItems/${id}` };
}

function item(id: number, fields: Record<string, unknown>): RawWorkItem {
  return { id, fields };
}

test.describe("extractChildIds (solo Hierarchy-Forward)", () => {
  test("toma solo los hijos e ignora Related, padre y otros vínculos", () => {
    const ids = extractChildIds([
      rel("System.LinkTypes.Hierarchy-Forward", 101),
      rel("System.LinkTypes.Related", 108),
      rel("System.LinkTypes.Hierarchy-Reverse", 900),
      rel("System.LinkTypes.Dependency-Forward", 901),
      rel("System.LinkTypes.Hierarchy-Forward", 102),
      rel("System.LinkTypes.Hierarchy-Forward", 101), // duplicado
      { rel: "ArtifactLink", url: "vstfs:///Git/Commit/abc" },
    ]);
    expect(ids).toEqual([101, 102]);
  });

  test("sin relaciones → lista vacía", () => {
    expect(extractChildIds(undefined)).toEqual([]);
    expect(extractChildIds(null)).toEqual([]);
    expect(extractChildIds([])).toEqual([]);
  });
});

test.describe("onlyUserStories (filtro por tipo)", () => {
  test("conserva solo 'User Story'; descarta Bug, Task, Feature sin error", () => {
    const items = [
      item(1, { "System.WorkItemType": "User Story" }),
      item(2, { "System.WorkItemType": "Bug" }),
      item(3, { "System.WorkItemType": "Task" }),
      item(4, { "System.WorkItemType": "Feature" }),
      item(5, {}),
    ];
    expect(onlyUserStories(items).map((i) => i.id)).toEqual([1]);
  });
});

test.describe("toUserStory (mapeo de campos por plantilla)", () => {
  const base = {
    "System.Title": "Aplicar cupón",
    "System.State": "Active",
    "System.WorkItemType": "User Story",
    "System.ChangedDate": "2026-11-19T14:00:00Z",
    "System.Description": "<div>Como cliente quiero aplicar un cupón.</div>",
  };

  test("convierte HTML a texto y conserva los criterios", () => {
    const hu = toUserStory(item(103, { ...base, [AC]: "<ul><li>Dado un cupón</li></ul>" }), AC);
    expect(hu).toMatchObject({
      id: 103,
      title: "Aplicar cupón",
      state: "Active",
      description: "Como cliente quiero aplicar un cupón.",
      acceptanceCriteria: "- Dado un cupón",
    });
    expect(hu.contentHash).toMatch(/^[0-9a-f]{64}$/);
  });

  test("plantilla sin campo de criterios (Basic) → acceptanceCriteria null, no string vacío", () => {
    expect(toUserStory(item(1, base), AC).acceptanceCriteria).toBeNull();
  });

  test("criterios vacíos o solo HTML vacío → null", () => {
    expect(toUserStory(item(1, { ...base, [AC]: "" }), AC).acceptanceCriteria).toBeNull();
    expect(toUserStory(item(1, { ...base, [AC]: "<div><br></div>" }), AC).acceptanceCriteria).toBeNull();
  });

  test("campo de criterios configurable (ADO_ACCEPTANCE_FIELD)", () => {
    const custom = "Custom.CriteriosAceptacion";
    const hu = toUserStory(item(1, { ...base, [custom]: "Dado X" }), custom);
    expect(hu.acceptanceCriteria).toBe("Dado X");
  });

  test("contentHash cambia si cambia el contenido y no si cambia el estado", () => {
    const a = toUserStory(item(1, { ...base, [AC]: "Dado X" }), AC).contentHash;
    const b = toUserStory(item(1, { ...base, [AC]: "Dado Y" }), AC).contentHash;
    const c = toUserStory(item(1, { ...base, "System.State": "New", [AC]: "Dado X" }), AC).contentHash;
    expect(a).not.toBe(b);
    expect(a).toBe(c);
  });

  test("enmascara el nombre del proyecto en título, descripción y criterios (P1)", () => {
    const full = "2026-T3-P12-TiendaDemo";
    const redact = (t: string) => redactProjectName(t, full, "2026-T3-P12");
    const hu = toUserStory(
      item(101, {
        ...base,
        "System.Title": "Lista de deseos de TiendaDemo",
        "System.Description": "<div>En 2026-T3-P12-TiendaDemo…</div>",
        [AC]: "Dado un cliente de tiendademo",
      }),
      AC,
      redact,
    );
    expect(JSON.stringify(hu)).not.toMatch(/tiendademo/i);
    expect(hu.title).toBe("Lista de deseos de 2026-T3-P12");
  });
});

test("toRelease mapea título, estado y número de HU", () => {
  const r = toRelease(
    item(1001, { "System.Title": "REL-1", "System.State": "Ready for QA", "System.ChangedDate": null }),
    3,
  );
  expect(r).toEqual({ id: 1001, title: "REL-1", state: "Ready for QA", storyCount: 3, changedDate: null });
});

test("backoff ante 429: usa Retry-After o exponencial, con tope", () => {
  expect(backoffMs(0, "2")).toBe(2000);
  expect(backoffMs(0, null)).toBe(500);
  expect(backoffMs(2, null)).toBe(2000);
  expect(backoffMs(5, null)).toBe(5000);
  expect(backoffMs(0, "60")).toBe(5000);
});
