import { connection } from "next/server";
import { getEnv } from "@/config/env";
import { formatDate, patStatus } from "@/domain/pat";

const RESPONSABLE = "Solicita un nuevo token al jefe del departamento.";

/** Aviso de vencimiento del PAT. Se muestra en todas las pantallas (desde el layout). */
export async function PatBanner() {
  await connection(); // La fecha de hoy y la configuración se evalúan por request.
  let status;
  try {
    const env = getEnv();
    status = patStatus(env.ADO_PAT_EXPIRES_ON, env.ADO_PAT_WARN_DAYS);
  } catch {
    return (
      <div role="alert" className="aviso aviso-error">
        La configuración de ClarifyAI no es válida. Revisa las variables de entorno.
      </div>
    );
  }

  switch (status.level) {
    case "OK":
      return null;
    case "NO_CONFIGURADO":
      return (
        <p className="aviso aviso-discreto" data-testid="aviso-pat">
          Fecha de vencimiento del token no configurada (ADO_PAT_EXPIRES_ON).
        </p>
      );
    case "AVISO":
      return (
        <div role="alert" className="aviso aviso-advertencia" data-testid="aviso-pat">
          El token de Azure DevOps vence el {formatDate(status.expiresOn!)}. Renuévalo antes de esa
          fecha. {RESPONSABLE}
        </div>
      );
    case "VENCIDO":
      return (
        <div role="alert" className="aviso aviso-error" data-testid="aviso-pat">
          El token de Azure DevOps venció el {formatDate(status.expiresOn!)}. {RESPONSABLE}
        </div>
      );
  }
}
