import { requireWorkspace } from "@/server/auth/session";
import { toErrorResponse } from "@/server/errors";
import { getTaskDetailQuery } from "@/server/queries/task-detail";

interface RouteProps {
  params: Promise<{
    taskId: string;
  }>;
}

export async function GET(_: Request, { params }: RouteProps) {
  try {
    const context = await requireWorkspace();
    const { taskId } = await params;
    const payload = await getTaskDetailQuery({
      workspaceId: context.workspaceId,
      taskId,
    });
    return Response.json(payload);
  } catch (error) {
    return toErrorResponse(error);
  }
}
