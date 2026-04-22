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
    <div
      data-task-row="true"
      data-task-id={task.id}
      className="group/task grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 border-b border-[var(--color-border)] py-2.5 transition hover:bg-[rgba(36,33,30,0.015)] data-[task-active=true]:bg-[rgba(211,51,34,0.05)] focus-within:bg-[rgba(211,51,34,0.05)]"
    >
      <button
        type="button"
        onClick={toggleComplete}
        disabled={isPending}
        className="mt-0.5 text-[var(--color-subtle)] transition hover:text-[var(--color-accent)]"
        aria-label={task.status === "ACTIVE" ? "Complete task" : "Reopen task"}
      >
        {task.status === "ACTIVE" ? <Circle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4 text-[var(--color-accent)]" />}
      </button>

      <Link
        href={`/app/task/${task.id}`}
        data-task-link="true"
        data-task-id={task.id}
        aria-label={`Open task ${task.title}`}
        className="min-w-0 space-y-1 rounded-[10px] outline-none focus-visible:ring-2 focus-visible:ring-[rgba(211,51,34,0.22)]"
      >
        <p className="truncate text-[14px] font-medium text-[var(--color-ink)] group-focus-within/task:text-[var(--color-accent)]">
          {task.title}
        </p>
        {task.description ? (
          <p className="line-clamp-2 text-[12px] leading-5 text-[var(--color-muted)]">
            {task.description}
          </p>
        ) : null}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--color-subtle)]">
          {task.priority > 1 ? (
            <span className="inline-flex items-center gap-1">
              <Flag className="h-3 w-3" />
              Priority {task.priority}
            </span>
          ) : null}
          {task.dueDate ? <span>{formatHumanDate(task.dueDate)}</span> : null}
          {task.deadlineDate ? <span>Deadline {formatHumanDate(task.deadlineDate)}</span> : null}
          {task.labels.map((label) => (
            <span key={label.id} className="inline-flex items-center gap-1">
              <Hash className="h-3 w-3" />
              {label.name}
            </span>
          ))}
        </div>
      </Link>

      <div className="hidden min-w-[120px] flex-col items-end gap-1 pt-0.5 text-[11px] text-[var(--color-subtle)] md:flex">
        <span className="truncate">{task.project?.name ?? "Inbox"}</span>
        {task.section ? <span className="truncate">{task.section.name}</span> : null}
      </div>
    </div>
  );
}
