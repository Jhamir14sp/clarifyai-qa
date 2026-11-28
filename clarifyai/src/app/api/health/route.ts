import { connection } from "next/server";
import { checkAdoHealth } from "@/ado/service";
import { getEnv } from "@/config/env";
import { patStatus } from "@/domain/pat";
import { errorResponse } from "@/lib/http";

/**
 * Salud de la aplicación: prueba la conexión con Azure DevOps (listar proyectos) e informa el
 * vencimiento del PAT. Sin datos sensibles. Siempre responde 200: el estado va en el cuerpo.
 *
 * { ado: "ok" | "token_invalido" | "sin_permisos" | "sin_conexion", patExpiresOn, diasRestantes }
 */
export async function GET() {
  // Con Cache Components, sin esto el GET se prerenderiza en el build. Debe ejecutarse por request.
  await connection();
  try {
    const env = getEnv();
    const pat = patStatus(env.ADO_PAT_EXPIRES_ON, env.ADO_PAT_WARN_DAYS);
    return Response.json({
      ado: await checkAdoHealth(env),
      patExpiresOn: pat.expiresOn,
      diasRestantes: pat.daysLeft,
    });
  } catch (err) {
    return errorResponse(err);
  }
}
