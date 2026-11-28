import { AdoError } from "@/ado/errors";
import { ConfigError } from "@/config/env";

/**
 * Convierte un error en una respuesta JSON segura: mensaje en español, sin token, sin URL de la
 * organización y sin nombres de proyecto.
 */
export function errorResponse(err: unknown): Response {
  if (err instanceof AdoError) {
    return Response.json({ error: err.kind, mensaje: err.message }, { status: err.httpStatus });
  }
  if (err instanceof ConfigError) {
    console.error(`[ClarifyAI] ${err.message}`);
    return Response.json(
      { error: "CONFIGURACION_INVALIDA", mensaje: "La configuración de ClarifyAI no es válida. Revisa las variables de entorno." },
      { status: 500 },
    );
  }
  // Solo se registra el tipo de error: el mensaje podría contener datos sensibles.
  console.error(`[ClarifyAI] Error inesperado: ${err instanceof Error ? err.name : typeof err}`);
  return Response.json(
    { error: "ERROR_INTERNO", mensaje: "Ocurrió un error inesperado." },
    { status: 500 },
  );
}

/** Convierte el segmento de la URL en un ID numérico de work item, o null si no es válido. */
export function parseWorkItemId(segment: string): number | null {
  return /^\d{1,10}$/.test(segment) ? Number(segment) : null;
}
