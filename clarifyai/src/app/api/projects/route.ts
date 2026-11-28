import { connection } from "next/server";
import { listProjects } from "@/ado/service";
import { errorResponse } from "@/lib/http";

/** Proyectos de la organización (solo código enmascarado). */
export async function GET() {
  await connection();
  try {
    return Response.json({ projects: await listProjects() });
  } catch (err) {
    return errorResponse(err);
  }
}
