import { requireWorkspace } from "@/server/auth/session";
import { getTaskDetailQuery } from "@/server/queries/task-detail";
import { TaskDetailCard } from "@/components/tasks/task-detail-card";
import { TaskModal } from "@/components/tasks/task-modal";

interface TaskModalPageProps {
  params: Promise<{
    taskId: string;
  }>;
}

export default async function TaskModalPage({ params }: TaskModalPageProps) {
  const context = await requireWorkspace();
  const { taskId } = await params;
  const payload = await getTaskDetailQuery({
    workspaceId: context.workspaceId,
    taskId,
  });

  return (
    <TaskModal>
      <TaskDetailCard payload={payload} />
    </TaskModal>
  );
}
