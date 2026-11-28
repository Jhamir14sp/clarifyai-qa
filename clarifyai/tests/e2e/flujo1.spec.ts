import { expect, test, type Page } from "@playwright/test";
import { FULL_PROJECT_NAMES } from "../support/constants";

/** Falla si la pantalla muestra algún nombre completo de proyecto (confidencialidad). */
async function expectNoProjectNames(page: Page) {
  const html = (await page.content()).toLowerCase();
  for (const name of FULL_PROJECT_NAMES) {
    expect(html, `la pantalla contiene "${name}"`).not.toContain(name.toLowerCase());
  }
}

test("Flujo 1: Proyectos → Releases → Detalle de REL-1 (solo HU hijas de tipo User Story)", async ({ page }) => {
  // Inicio redirige a Proyectos.
  await page.goto("/");
  await expect(page).toHaveURL(/\/proyectos$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.getByRole("heading", { level: 1, name: "Proyectos" })).toBeVisible();

  // Aviso discreto: en las pruebas ADO_PAT_EXPIRES_ON no está configurado.
  await expect(page.getByTestId("aviso-pat")).toHaveText(/Fecha de vencimiento del token no configurada/);

  // Proyectos: solo códigos.
  const proyectos = page.getByRole("table", { name: "Proyectos de la organización" });
  await expect(proyectos.getByRole("link")).toHaveText(["2026-SSI-048", "2026-T3-P12", "SIN-CODIGO-C4D6E8F0"]);
  await expectNoProjectNames(page);

  // Releases del proyecto: REL-1, REL-2 y REL-3 con su estado.
  await proyectos.getByRole("link", { name: "2026-T3-P12" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Releases del proyecto" })).toBeVisible();
  await expect(page.getByTestId("codigo-proyecto")).toHaveText("2026-T3-P12");
  await expect(page.getByTestId("release-1001")).toContainText("REL-1");
  await expect(page.getByTestId("release-1001")).toContainText("Active");
  await expect(page.getByTestId("release-1002")).toContainText("REL-2");
  await expect(page.getByTestId("release-1002")).toContainText("New");
  await expect(page.getByTestId("release-1003")).toContainText("REL-3");
  await expect(page.getByTestId("release-1003")).toContainText("Ready for QA");
  await expect(page.getByTestId("release-1001")).toContainText("Sin evaluar");
  await expectNoProjectNames(page);

  // Detalle de REL-1: HU 101, 102 y 103. No aparecen el Bug hijo (107) ni la HU Related (108).
  await page.getByRole("link", { name: /REL-1/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: /REL-1/ })).toBeVisible();
  await expect(page.getByTestId("estado-release")).toHaveText("Active");
  for (const id of [101, 102, 103]) {
    await expect(page.getByTestId(`hu-${id}`)).toBeVisible();
  }
  await expect(page.getByTestId("hu-107")).toHaveCount(0);
  await expect(page.getByTestId("hu-108")).toHaveCount(0);
  await expect(page.getByText("BUG-IGNORAR")).toHaveCount(0);
  await expect(page.getByText("HU-RELACIONADA-IGNORAR")).toHaveCount(0);

  // HU 101 sin criterios; HU 103 con criterios HTML convertidos a texto.
  await expect(page.getByTestId("hu-101")).toContainText("No");
  await page.getByTestId("hu-103").locator("summary").click();
  await expect(page.getByTestId("hu-103")).toContainText('"Cupón aplicado"');
  await expect(page.getByTestId("hu-103")).not.toContainText("<li>");
  await expectNoProjectNames(page);
});

test("Release Ready for QA sin HU muestra el mensaje correspondiente", async ({ page }) => {
  await page.goto("/proyectos/6f1c2a90-1b3d-4c5e-9a10-5d2e8b7c4f01/releases/1003");
  await expect(page.getByTestId("estado-release")).toHaveText("Ready for QA");
  await expect(page.getByText("Este release no tiene historias de usuario vinculadas como hijas.")).toBeVisible();
});

test("Release inexistente muestra la página de no encontrado", async ({ page }) => {
  await page.goto("/proyectos/6f1c2a90-1b3d-4c5e-9a10-5d2e8b7c4f01/releases/99999");
  await expect(page.getByRole("heading", { level: 1, name: "No encontrado" })).toBeVisible();
});
