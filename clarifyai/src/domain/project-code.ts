/**
 * Política de confidencialidad: el nombre completo de un proyecto nunca se muestra, guarda,
 * registra ni envía al LLM. Este módulo es la ÚNICA fuente del nombre visible de un proyecto.
 */

const STRATEGIC = /^(\d{4})-T([1-4])-P(\d+)-(.+)$/i;
const MAINTENANCE = /^SSI-(\d{4})-(\d+)-(.+)$/i;

/** Variantes de menos de este largo no se reemplazan en el texto (evita falsos reemplazos; SUPUESTO S-07). */
const MIN_VARIANT_LENGTH = 4;

export type ProjectCodeKind = "ESTRATEGICO" | "MANTENIMIENTO" | "SIN_CODIGO";

export interface MaskResult {
  code: string;
  kind: ProjectCodeKind;
}

/**
 * Devuelve el código visible del proyecto:
 * - Estratégico `AAAA-T<t>-P<n>-<nombre>`   → `AAAA-T<t>-P<n>`
 * - Mantenimiento `SSI-AAAA-<n>-<atención>` → `AAAA-SSI-<n>`
 * - Otro formato                            → `SIN-CODIGO-<8 primeros caracteres del GUID>`
 * Conserva los ceros a la izquierda y devuelve el código en mayúsculas.
 */
export function maskProjectName(name: string, projectId: string): string {
  return classifyProjectName(name, projectId).code;
}

export function classifyProjectName(name: string, projectId: string): MaskResult {
  const trimmed = name.trim();

  const s = STRATEGIC.exec(trimmed);
  if (s) {
    return { code: `${s[1]}-T${s[2]}-P${s[3]}`.toUpperCase(), kind: "ESTRATEGICO" };
  }

  const m = MAINTENANCE.exec(trimmed);
  if (m) {
    return { code: `${m[1]}-SSI-${m[2]}`.toUpperCase(), kind: "MANTENIMIENTO" };
  }

  const guidPrefix = projectId.replace(/-/g, "").slice(0, 8).toUpperCase();
  return { code: `SIN-CODIGO-${guidPrefix}`, kind: "SIN_CODIGO" };
}

/** Parte descriptiva del nombre (sin el prefijo de código). Para otros formatos, el nombre completo. */
function descriptivePart(name: string): string {
  const trimmed = name.trim();
  const s = STRATEGIC.exec(trimmed);
  if (s) return s[4];
  const m = MAINTENANCE.exec(trimmed);
  if (m) return m[3];
  return trimmed;
}

function variantsOf(text: string): string[] {
  return [
    text,
    text.replace(/[-\s]+/g, ""), // ProyectoABC
    text.replace(/[-\s]+/g, " "), // Proyecto ABC
    text.replace(/[-\s]+/g, "-"), // Proyecto-ABC
  ];
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Reemplaza en un texto cualquier aparición del nombre completo del proyecto o de su parte
 * descriptiva (y sus variantes con o sin guiones/espacios) por el código enmascarado.
 * No distingue mayúsculas de minúsculas.
 */
export function redactProjectName(text: string, fullName: string, code: string): string {
  if (!text) return text;
  const candidates = new Set<string>();
  for (const base of [fullName.trim(), descriptivePart(fullName)]) {
    for (const v of variantsOf(base)) {
      if (v.length >= MIN_VARIANT_LENGTH) candidates.add(v);
    }
  }
  // Primero las variantes más largas, para que el nombre completo no quede a medio reemplazar.
  const ordered = [...candidates].sort((a, b) => b.length - a.length);
  if (ordered.length === 0) return text;
  const pattern = new RegExp(ordered.map(escapeRegExp).join("|"), "gi");
  return text.replace(pattern, code);
}
