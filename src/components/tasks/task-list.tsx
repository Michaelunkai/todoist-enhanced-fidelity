import { QuickAddForm } from "@/components/tasks/quick-add-form";
import { TaskRow } from "@/components/tasks/task-row";
import type { AppTask } from "@/types/app";

interface TaskListProps {
  tasks: AppTask[];
  projectId?: string | null;
  sectionId?: string | null;
}

export function TaskList({ tasks, projectId = null, sectionId = null }: TaskListProps) {
  return (
    <div className="rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-4">
      {tasks.length === 0 ? (
        <div className="border-b border-[var(--color-border)] py-8 text-center text-[13px] text-[var(--color-muted)]">
          Nothing here yet.
        </div>
      ) : (
        tasks.map((task) => <TaskRow key={task.id} task={task} />)
      )}

      <div className="pt-4">
        <QuickAddForm projectId={projectId} sectionId={sectionId} />
      </div>
    </div>
  );
}
