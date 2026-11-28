import { connection } from "next/server";
import { AdoError } from "@/ado/errors";
import { getReleaseDetail } from "@/ado/service";
import { errorResponse, parseWorkItemId } from "@/lib/http";

/** Un release con sus HU (solo hijas de tipo User Story). */
export async function GET(
  _req: Request,
  ctx: RouteContext<"/api/projects/[projectId]/releases/[releaseId]">,
) {
  await connection();
  try {
    const { projectId, releaseId } = await ctx.params;
    const id = parseWorkItemId(releaseId);
    if (id === null) throw new AdoError("NO_ENCONTRADO");
    return Response.json(await getReleaseDetail(projectId, id));
  } catch (err) {
    return errorResponse(err);
  }
}
