/**
 * Errores de Azure DevOps. Los mensajes son fijos: nunca incluyen el token, la URL completa
 * ni el nombre de un proyecto.
 */

export type AdoErrorKind =
  | "TOKEN_INVALIDO"
  | "SIN_PERMISOS"
  | "NO_ENCONTRADO"
  | "SIN_CONEXION"
  | "LIMITE_DE_SOLICITUDES"
  | "RESPUESTA_INVALIDA"
  | "NO_CONFIGURADO";

const MESSAGES: Record<AdoErrorKind, string> = {
  TOKEN_INVALIDO:
    "El token de Azure DevOps venció o no es válido. Hay que renovarlo (ver README → Renovación del PAT).",
  SIN_PERMISOS:
    "El token de Azure DevOps no tiene permisos suficientes (se necesitan Work Items: Read y Project and Team: Read).",
  NO_ENCONTRADO: "El recurso solicitado no existe en Azure DevOps.",
  SIN_CONEXION: "No se pudo conectar con Azure DevOps. Intenta de nuevo en unos minutos.",
  LIMITE_DE_SOLICITUDES:
    "Azure DevOps rechazó la solicitud por exceso de llamadas. Intenta de nuevo en unos minutos.",
  RESPUESTA_INVALIDA: "Azure DevOps devolvió una respuesta con un formato inesperado.",
  NO_CONFIGURADO:
    "Falta configurar la conexión con Azure DevOps (ADO_ORG_URL y ADO_PAT). Ver README.",
};

/** Código HTTP con que la API de ClarifyAI responde cada tipo de error. */
const HTTP_STATUS: Record<AdoErrorKind, number> = {
  TOKEN_INVALIDO: 502,
  SIN_PERMISOS: 502,
  NO_ENCONTRADO: 404,
  SIN_CONEXION: 503,
  LIMITE_DE_SOLICITUDES: 503,
  RESPUESTA_INVALIDA: 502,
  NO_CONFIGURADO: 500,
};

export class AdoError extends Error {
  readonly kind: AdoErrorKind;
  /** Código HTTP original de Azure DevOps, si lo hubo. */
  readonly upstreamStatus?: number;

  constructor(kind: AdoErrorKind, upstreamStatus?: number) {
    super(MESSAGES[kind]);
    this.name = "AdoError";
    this.kind = kind;
    this.upstreamStatus = upstreamStatus;
  }

  get httpStatus(): number {
    return HTTP_STATUS[this.kind];
  }
}

export function isAdoError(err: unknown): err is AdoError {
  return err instanceof AdoError;
}
