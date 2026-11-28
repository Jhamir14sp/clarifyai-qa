import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { z } from "zod";
import { maskProjectName } from "@/domain/project-code";

/** Valida la forma de datos/hu-sinteticas.json y que cubra lo que exige el prompt (oráculo). */

const Clasificacion = z.enum([
  "CRITERIOS_AUSENTES",
  "AMBIGUEDAD",
  "CONTRADICCION",
  "COBERTURA_PARCIAL",
  "BIEN_DEFINIDA",
]);

const DataSchema = z.object({
  proyectos: z.array(z.object({ id: z.uuid(), nombre: z.string(), codigoEsperado: z.string() })),
  workItems: z.array(
    z.object({
      id: z.number().int().positive(),
      proyectoId: z.uuid(),
      tipo: z.string(),
      titulo: z.string(),
      estado: z.string(),
      fechaCambio: z.iso.datetime(),
      descripcion: z.string().nullable().optional(),
      criterios: z.string().nullable().optional(),
      relaciones: z.array(z.object({ rel: z.string(), id: z.number().int() })).optional(),
      resultadoEsperado: z
        .object({
          clasificacion: Clasificacion,
          severidadMaxima: z.enum(["BLOQUEANTE", "MAYOR", "MENOR"]).nullable(),
        })
        .optional(),
    }),
  ),
});

const data = DataSchema.parse(
  JSON.parse(readFileSync(path.resolve(__dirname, "../../datos/hu-sinteticas.json"), "utf8")),
);
const byId = new Map(data.workItems.map((w) => [w.id, w]));

test("cada proyecto sintético se enmascara con el código esperado", () => {
  for (const p of data.proyectos) {
    expect(maskProjectName(p.nombre, p.id)).toBe(p.codigoEsperado);
  }
});

test("hay una HU por cada una de las 5 situaciones, con su resultado esperado", () => {
  const clasificaciones = data.workItems
    .filter((w) => w.resultadoEsperado)
    .map((w) => w.resultadoEsperado!.clasificacion)
    .sort();
  expect(clasificaciones).toEqual([...Clasificacion.options].sort());
});

test("REL-1, REL-2 y REL-3 tienen la estructura y estados pedidos", () => {
  const releases = data.workItems.filter((w) => w.tipo === "Release");
  const resumen = releases.map((r) => ({
    titulo: r.titulo.slice(0, 5),
    estado: r.estado,
    hijasUS: (r.relaciones ?? []).filter(
      (x) => x.rel === "System.LinkTypes.Hierarchy-Forward" && byId.get(x.id)?.tipo === "User Story",
    ).length,
  }));
  expect(resumen).toEqual([
    { titulo: "REL-1", estado: "Active", hijasUS: 3 },
    { titulo: "REL-2", estado: "New", hijasUS: 2 },
    { titulo: "REL-3", estado: "Ready for QA", hijasUS: 0 },
  ]);
});

test("REL-1 incluye los casos que deben ignorarse: un Bug hijo y una HU 'Related'", () => {
  const rel1 = data.workItems.find((w) => w.titulo.startsWith("REL-1"))!;
  const bugHijo = rel1.relaciones!.find(
    (x) => x.rel === "System.LinkTypes.Hierarchy-Forward" && byId.get(x.id)?.tipo === "Bug",
  );
  const huRelated = rel1.relaciones!.find(
    (x) => x.rel === "System.LinkTypes.Related" && byId.get(x.id)?.tipo === "User Story",
  );
  expect(bugHijo).toBeDefined();
  expect(huRelated).toBeDefined();
});

test("hay al menos una HU con criterios en HTML", () => {
  expect(data.workItems.some((w) => w.tipo === "User Story" && /<li>|&nbsp;|&quot;/.test(w.criterios ?? ""))).toBe(true);
});

test("los títulos de releases y HU no contienen nombres completos de proyecto", () => {
  for (const w of data.workItems) {
    expect(w.titulo).not.toMatch(/tiendademo|proyecto libre/i);
  }
});
