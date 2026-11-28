/**
 * Vencimiento del PAT de Azure DevOps (solo lectura, vence cada 3 meses).
 * Los días se cuentan por fecha calendario, sin horas (SUPUESTO S-10).
 */

export type PatLevel = "OK" | "AVISO" | "VENCIDO" | "NO_CONFIGURADO";

export interface PatStatus {
  level: PatLevel;
  expiresOn: string | null;
  daysLeft: number | null;
}

const MS_PER_DAY = 86_400_000;

/** Días entre hoy (fecha local) y la fecha de vencimiento (AAAA-MM-DD). Negativo si ya venció. */
export function daysUntil(expiresOn: string, today: Date = new Date()): number {
  const [y, m, d] = expiresOn.split("-").map(Number);
  const expiry = Date.UTC(y, m - 1, d);
  const start = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((expiry - start) / MS_PER_DAY);
}

export function patStatus(
  expiresOn: string | undefined,
  warnDays: number,
  today: Date = new Date(),
): PatStatus {
  if (!expiresOn) return { level: "NO_CONFIGURADO", expiresOn: null, daysLeft: null };
  const daysLeft = daysUntil(expiresOn, today);
  const level: PatLevel = daysLeft < 0 ? "VENCIDO" : daysLeft <= warnDays ? "AVISO" : "OK";
  return { level, expiresOn, daysLeft };
}

/** Fecha AAAA-MM-DD → DD/MM/AAAA (formato de la interfaz). */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}
