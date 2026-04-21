"use client";

import Link from "next/link";
import { useId } from "react";
import { CheckCircle2, Circle, Flag, Hash } from "lucide-react";
import { formatHumanDate } from "@/lib/utils";
import { useSyncCommand } from "@/components/tasks/use-sync-command";
import type { AppTask } from "@/types/app";

interface TaskRowProps {
  task: AppTask;
}

export function TaskRow({ task }: TaskRowProps) {
  const { execute, isPending } = useSyncCommand();
  const requestId = useId();

  async function toggleComplete() {
    await execute({
      commandType: task.status === "ACTIVE" ? "task.complete" : "task.reopen",
      clientRequestId: `${requestId}-${task.id}`,
      payload: {
        taskId: task.id,
      },
    });
  }

  return (
    <div className="group grid grid-cols-[auto_1fr_auto] gap-3 border-b border-[var(--color-border)] py-3">
      <button
        type="button"
        onClick={toggleComplete}
        disabled={isPending}
        className="mt-0.5 text-[var(--color-subtle)] transition hover:text-[var(--color-accent)]"
        aria-label={task.status === "ACTIVE" ? "Complete task" : "Reopen task"}
      >
        {task.status === "ACTIVE" ? <Circle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4 text-[var(--color-accent)]" />}
      </button>

      <Link href={`/app/task/${task.id}`} className="space-y-1">
        <div className="flex items-center gap-2">
          <p className="font-medium text-[var(--color-ink)]">{task.title}</p>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-app-bg)] px-2 py-0.5 text-[11px] text-[var(--color-muted)]">
            <Flag className="h-3 w-3" />
            P{task.priority}
          </span>
        </div>
        {task.description ? (
          <p className="line-clamp-2 text-[12px] leading-5 text-[var(--color-muted)]">
            {task.description}
          </p>
        ) : null}
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--color-subtle)]">
          {task.labels.map((label) => (
            <span key={label.id} className="inline-flex items-center gap-1">
              <Hash className="h-3 w-3" />
              {label.name}
            </span>
          ))}
        </div>
      </Link>

      <div className="flex min-w-[120px] flex-col items-end justify-between gap-2 text-[11px] text-[var(--color-subtle)]">
        <span>{formatHumanDate(task.dueDate)}</span>
        <span>{task.project?.name ?? "Inbox"}</span>
      </div>
    </div>
  );
}
