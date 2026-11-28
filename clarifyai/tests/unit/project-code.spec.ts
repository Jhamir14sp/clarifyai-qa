import { expect, test } from "@playwright/test";
import { classifyProjectName, maskProjectName, redactProjectName } from "@/domain/project-code";

const GUID = "c4d6e8f0-3a5b-4c7d-9e1f-2a4b6c8d0e03";

test.describe("maskProjectName", () => {
  test("estratégico: AAAA-T<t>-P<n>-<nombre> → AAAA-T<t>-P<n>", () => {
    expect(maskProjectName("2026-T3-P12-TiendaDemo", GUID)).toBe("2026-T3-P12");
  });

  test("mantenimiento: SSI-AAAA-<n>-<atención> → AAAA-SSI-<n> (el año pasa adelante)", () => {
    expect(maskProjectName("SSI-2026-048-MantenimientoTiendaDemo", GUID)).toBe("2026-SSI-048");
  });

  test("ignora mayúsculas/minúsculas al reconocer y devuelve el código en mayúsculas", () => {
    expect(maskProjectName("2026-t3-p12-tiendademo", GUID)).toBe("2026-T3-P12");
    expect(maskProjectName("ssi-2026-048-atencion", GUID)).toBe("2026-SSI-048");
  });

  test("conserva los ceros a la izquierda", () => {
    expect(maskProjectName("SSI-2026-007-Atencion", GUID)).toBe("2026-SSI-007");
    expect(maskProjectName("2026-T1-P007-Algo", GUID)).toBe("2026-T1-P007");
  });

  test("la parte del nombre puede tener guiones", () => {
    expect(maskProjectName("2026-T3-P12-Proyecto-ABC", GUID)).toBe("2026-T3-P12");
    expect(maskProjectName("SSI-2026-048-Atencion-Urgente-X", GUID)).toBe("2026-SSI-048");
  });

  test("formato desconocido → SIN-CODIGO-<8 primeros caracteres del GUID>", () => {
    const r = classifyProjectName("Proyecto Libre", GUID);
    expect(r).toEqual({ code: "SIN-CODIGO-C4D6E8F0", kind: "SIN_CODIGO" });
  });

  test("trimestre fuera de rango o sin nombre no es formato estratégico", () => {
    expect(maskProjectName("2026-T5-P12-Algo", GUID)).toBe("SIN-CODIGO-C4D6E8F0");
    expect(maskProjectName("2026-T3-P12", GUID)).toBe("SIN-CODIGO-C4D6E8F0");
  });
});

test.describe("redactProjectName (reemplazo del nombre dentro del texto de una HU)", () => {
  test("reemplaza el nombre completo y la parte descriptiva", () => {
    const text = "Como cliente de TiendaDemo quiero… en 2026-T3-P12-TiendaDemo.";
    expect(redactProjectName(text, "2026-T3-P12-TiendaDemo", "2026-T3-P12")).toBe(
      "Como cliente de 2026-T3-P12 quiero… en 2026-T3-P12.",
    );
  });

  test("reconoce variantes sin guiones, con espacios y en minúsculas", () => {
    const full = "2026-T3-P12-Proyecto-ABC";
    const out = redactProjectName(
      "ProyectoABC, Proyecto ABC, proyecto-abc y PROYECTOABC",
      full,
      "2026-T3-P12",
    );
    expect(out).toBe("2026-T3-P12, 2026-T3-P12, 2026-T3-P12 y 2026-T3-P12");
  });

  test("formato desconocido: reemplaza el nombre completo y sus variantes", () => {
    const out = redactProjectName("Equipo de Proyecto Libre / ProyectoLibre", "Proyecto Libre", "SIN-CODIGO-C4D6E8F0");
    expect(out).toBe("Equipo de SIN-CODIGO-C4D6E8F0 / SIN-CODIGO-C4D6E8F0");
  });

  test("no reemplaza variantes de menos de 4 caracteres (SUPUESTO S-07)", () => {
    const out = redactProjectName("El ABC del carrito", "2026-T3-P12-ABC", "2026-T3-P12");
    expect(out).toBe("El ABC del carrito");
  });

  test("texto sin el nombre queda igual", () => {
    expect(redactProjectName("Carrito de compras", "2026-T3-P12-TiendaDemo", "2026-T3-P12")).toBe(
      "Carrito de compras",
    );
  });
});
