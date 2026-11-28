import { connection } from "next/server";

/**
 * Salud de la aplicación. Fase 0: solo confirma que el servidor responde.
 * En la Fase 1 se agrega la prueba de conexión con Azure DevOps y el vencimiento del PAT:
 * { ado, patExpiresOn, diasRestantes }.
 */
export async function GET() {
  // Con Cache Components, sin esto el GET se prerenderiza en el build. Debe ejecutarse por request.
  await connection();
  return Response.json({ status: "ok", servicio: "ClarifyAI" });
}
