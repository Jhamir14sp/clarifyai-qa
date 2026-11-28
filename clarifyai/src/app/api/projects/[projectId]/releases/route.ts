import { connection } from "next/server";
import { listReleases } from "@/ado/service";
import { errorResponse } from "@/lib/http";

/** Releases del proyecto (todos los estados). */
export async function GET(_req: Request, ctx: RouteContext<"/api/projects/[projectId]/releases">) {
  await connection();
  try {
    const { projectId } = await ctx.params;
    return Response.json(await listReleases(projectId));
  } catch (err) {
    return errorResponse(err);
  }
}
