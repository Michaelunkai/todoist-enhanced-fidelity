import { TaskDetailEditor } from "@/components/tasks/task-detail-editor";
import type { TaskDetailPayload } from "@/types/app";

interface TaskDetailCardProps {
  payload: TaskDetailPayload;
}

export function TaskDetailCard({ payload }: TaskDetailCardProps) {
  return (
    <div className="rounded-[26px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-panel)]">
      <TaskDetailEditor payload={payload} />
    </div>
  );
}
