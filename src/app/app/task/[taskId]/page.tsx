import { requireWorkspace } from "@/server/auth/session";
import { getTaskDetailQuery } from "@/server/queries/task-detail";
import { TaskDetailCard } from "@/components/tasks/task-detail-card";

interface TaskPageProps {
  params: Promise<{
    taskId: string;
  }>;
}

export default async function TaskPage({ params }: TaskPageProps) {
  const context = await requireWorkspace();
  const { taskId } = await params;
  const payload = await getTaskDetailQuery({
    workspaceId: context.workspaceId,
    taskId,
  });

  return (
    <div className="mx-auto flex w-full max-w-[980px] px-6 py-8 md:px-10">
      <TaskDetailCard payload={payload} />
    </div>
  );
}
