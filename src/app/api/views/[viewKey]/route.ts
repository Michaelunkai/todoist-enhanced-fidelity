import { requireWorkspace } from "@/server/auth/session";
import { toErrorResponse } from "@/server/errors";
import { getViewQuery } from "@/server/queries/views";

interface RouteProps {
  params: Promise<{
    viewKey: string;
  }>;
}

export async function GET(request: Request, { params }: RouteProps) {
  try {
    const context = await requireWorkspace();
    const { viewKey } = await params;
    const url = new URL(request.url);
    const projectIdOrSlug = url.searchParams.get("projectIdOrSlug") ?? undefined;
    const payload = await getViewQuery({
      workspaceId: context.workspaceId,
      viewKey,
      projectIdOrSlug,
    });
    return Response.json(payload);
  } catch (error) {
    return toErrorResponse(error);
  }
}
