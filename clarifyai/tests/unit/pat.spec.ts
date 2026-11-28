import { expect, test } from "@playwright/test";
import { daysUntil, formatDate, patStatus } from "@/domain/pat";

// Fecha local fija: 28/11/2026 a las 23:30 (las horas no cuentan).
const HOY = new Date(2026, 10, 28, 23, 30);

test.describe("Vencimiento del PAT", () => {
  test("días restantes por fecha calendario", () => {
    expect(daysUntil("2026-11-28", HOY)).toBe(0);
    expect(daysUntil("2026-11-29", HOY)).toBe(1);
    expect(daysUntil("2026-12-13", HOY)).toBe(15);
    expect(daysUntil("2027-02-26", HOY)).toBe(90);
    expect(daysUntil("2026-11-27", HOY)).toBe(-1);
  });

  test("OK cuando faltan más días que el umbral", () => {
    expect(patStatus("2026-12-14", 15, HOY)).toEqual({ level: "OK", expiresOn: "2026-12-14", daysLeft: 16 });
  });

  test("AVISO cuando faltan ADO_PAT_WARN_DAYS días o menos (límite incluido)", () => {
    expect(patStatus("2026-12-13", 15, HOY).level).toBe("AVISO");
    expect(patStatus("2026-11-28", 15, HOY).level).toBe("AVISO");
  });

  test("VENCIDO cuando la fecha ya pasó", () => {
    expect(patStatus("2026-11-27", 15, HOY)).toEqual({ level: "VENCIDO", expiresOn: "2026-11-27", daysLeft: -1 });
  });

  test("NO_CONFIGURADO sin fecha", () => {
    expect(patStatus(undefined, 15, HOY)).toEqual({ level: "NO_CONFIGURADO", expiresOn: null, daysLeft: null });
  });

  test("formato de fecha para la interfaz", () => {
    expect(formatDate("2027-02-26")).toBe("26/02/2027");
  });
});
