import { requireWorkspace } from "@/server/auth/session";
import { toErrorResponse } from "@/server/errors";
import { getBootstrapShellQuery } from "@/server/queries/bootstrap";

export async function GET() {
  try {
    const context = await requireWorkspace();
    const payload = await getBootstrapShellQuery(context);
    return Response.json(payload);
  } catch (error) {
    return toErrorResponse(error);
  }
}
