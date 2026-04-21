"use client";

import { format } from "date-fns";
import { useId, useState } from "react";
import { useSyncCommand } from "@/components/tasks/use-sync-command";
import type { AppLabel, AppProject, AppSection, TaskDetailPayload } from "@/types/app";

function formatDateInput(value: string | null) {
  return value ? value.slice(0, 10) : "";
}

function formatReminderDisplay(value: string) {
  return format(new Date(value), "yyyy-MM-dd HH:mm");
}

interface TaskDetailEditorProps {
  payload: TaskDetailPayload;
}

export function TaskDetailEditor({ payload }: TaskDetailEditorProps) {
  const task = payload.task;
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [projectId, setProjectId] = useState(task.projectId ?? "");
  const [sectionId, setSectionId] = useState(task.sectionId ?? "");
  const [dueDate, setDueDate] = useState(formatDateInput(task.dueDate));
  const [deadlineDate, setDeadlineDate] = useState(formatDateInput(task.deadlineDate));
  const [priority, setPriority] = useState(String(task.priority));
  const [selectedLabelIds, setSelectedLabelIds] = useState(task.labels.map((label) => label.id));
  const [commentBody, setCommentBody] = useState("");
  const [subtaskTitle, setSubtaskTitle] = useState("");
  const [reminderAt, setReminderAt] = useState("");
  const { execute, isPending, error } = useSyncCommand();
  const requestId = useId();

  const sectionOptions = payload.sections.filter(
    (section) => !projectId || section.projectId === projectId,
  );

  function toggleLabel(labelId: string) {
    setSelectedLabelIds((current) =>
      current.includes(labelId)
        ? current.filter((id) => id !== labelId)
        : [...current, labelId],
    );
  }

  async function saveTaskChanges() {
    await execute({
      commandType: "task.update",
      clientRequestId: `${requestId}-update`,
      payload: {
        taskId: task.id,
        title,
        description,
        projectId: projectId || null,
        sectionId: sectionId || null,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
        deadlineDate: deadlineDate ? new Date(deadlineDate).toISOString() : null,
        priority: Number(priority),
        labelIds: selectedLabelIds,
      },
    });
  }

  async function addComment(event: React.FormEvent) {
    event.preventDefault();

    if (!commentBody.trim()) {
      return;
    }

    await execute({
      commandType: "comment.create",
      clientRequestId: `${requestId}-comment`,
      payload: {
        taskId: task.id,
        body: commentBody,
      },
    });

    setCommentBody("");
  }

  async function addSubtask(event: React.FormEvent) {
    event.preventDefault();

    if (!subtaskTitle.trim()) {
      return;
    }

    await execute({
      commandType: "subtask.create",
      clientRequestId: `${requestId}-subtask`,
      payload: {
        parentTaskId: task.id,
        title: subtaskTitle,
        projectId: projectId || null,
        sectionId: sectionId || null,
      },
    });

    setSubtaskTitle("");
  }

  async function addReminder(event: React.FormEvent) {
    event.preventDefault();

    if (!reminderAt) {
      return;
    }

    await execute({
      commandType: "reminder.add",
      clientRequestId: `${requestId}-reminder`,
      payload: {
        taskId: task.id,
        remindAt: new Date(reminderAt).toISOString(),
      },
    });

    setReminderAt("");
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_260px]">
      <section className="space-y-6">
        <div className="space-y-3">
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="w-full border-none bg-transparent p-0 text-[26px] font-semibold leading-tight outline-none"
          />
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={5}
            className="w-full resize-none rounded-2xl border border-[var(--color-border)] px-4 py-3 text-[13px] leading-6 outline-none focus:border-[var(--color-border-strong)]"
            placeholder="Add a description"
          />
          <div className="flex items-center justify-between gap-4">
            <p className="text-[12px] text-[var(--color-muted)]">{error ?? "Changes are persisted through /api/sync."}</p>
            <button
              type="button"
              onClick={saveTaskChanges}
              disabled={isPending}
              className="rounded-xl bg-[var(--color-accent)] px-4 py-2 text-[12px] font-semibold text-white disabled:opacity-60"
            >
              {isPending ? "Saving..." : "Save changes"}
            </button>
          </div>
        </div>

        <section className="space-y-3">
          <h3 className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--color-subtle)]">
            Subtasks
          </h3>
          <div className="space-y-2">
            {payload.subtasks.map((subtask) => (
              <div
                key={subtask.id}
                className="rounded-2xl border border-[var(--color-border)] px-4 py-3 text-[13px] text-[var(--color-ink)]"
              >
                {subtask.title}
              </div>
            ))}
          </div>
          <form onSubmit={addSubtask} className="flex gap-2">
            <input
              value={subtaskTitle}
              onChange={(event) => setSubtaskTitle(event.target.value)}
              placeholder="Add subtask"
              className="min-w-0 flex-1 rounded-xl border border-[var(--color-border)] px-3 py-2 outline-none focus:border-[var(--color-border-strong)]"
            />
            <button className="rounded-xl border border-[var(--color-border-strong)] px-3 py-2 text-[12px] font-semibold">
              Add
            </button>
          </form>
        </section>

        <section className="space-y-3">
          <h3 className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--color-subtle)]">
            Comments
          </h3>
          <div className="space-y-3">
            {payload.comments.map((comment) => (
              <div
                key={comment.id}
                className="rounded-2xl border border-[var(--color-border)] px-4 py-3"
              >
                <p className="text-[12px] font-semibold text-[var(--color-ink)]">
                  {comment.author.name ?? comment.author.email ?? "Unknown"}
                </p>
                <p className="pt-1 text-[13px] leading-6 text-[var(--color-muted)]">
                  {comment.body}
                </p>
              </div>
            ))}
          </div>
          <form onSubmit={addComment} className="grid gap-2">
            <textarea
              value={commentBody}
              onChange={(event) => setCommentBody(event.target.value)}
              rows={3}
              placeholder="Write a comment"
              className="resize-none rounded-xl border border-[var(--color-border)] px-3 py-2 outline-none focus:border-[var(--color-border-strong)]"
            />
            <div className="flex justify-end">
              <button className="rounded-xl border border-[var(--color-border-strong)] px-3 py-2 text-[12px] font-semibold">
                Comment
              </button>
            </div>
          </form>
        </section>
      </section>

      <aside className="space-y-4 rounded-[24px] border border-[var(--color-border)] bg-[var(--color-app-bg)] p-4">
        <MetadataField label="Project">
          <select
            value={projectId}
            onChange={(event) => {
              setProjectId(event.target.value);
              setSectionId("");
            }}
            className="w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 outline-none"
          >
            <option value="">Inbox</option>
            {payload.projects.map((project: AppProject) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </MetadataField>

        <MetadataField label="Section">
          <select
            value={sectionId}
            onChange={(event) => setSectionId(event.target.value)}
            className="w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 outline-none"
          >
            <option value="">No section</option>
            {sectionOptions.map((section: AppSection) => (
              <option key={section.id} value={section.id}>
                {section.name}
              </option>
            ))}
          </select>
        </MetadataField>

        <MetadataField label="Due date">
          <input
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
            className="w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 outline-none"
          />
        </MetadataField>

        <MetadataField label="Deadline">
          <input
            type="date"
            value={deadlineDate}
            onChange={(event) => setDeadlineDate(event.target.value)}
            className="w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 outline-none"
          />
        </MetadataField>

        <MetadataField label="Priority">
          <select
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
            className="w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 outline-none"
          >
            <option value="1">P1</option>
            <option value="2">P2</option>
            <option value="3">P3</option>
            <option value="4">P4</option>
          </select>
        </MetadataField>

        <MetadataField label="Labels">
          <div className="grid gap-2">
            {payload.labels.map((label: AppLabel) => (
              <label
                key={label.id}
                className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-white px-3 py-2"
              >
                <input
                  type="checkbox"
                  checked={selectedLabelIds.includes(label.id)}
                  onChange={() => toggleLabel(label.id)}
                />
                <span>{label.name}</span>
              </label>
            ))}
          </div>
        </MetadataField>

        <MetadataField label="Reminders">
          <div className="space-y-2">
            {payload.reminders.map((reminder) => (
              <div key={reminder.id} className="rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 text-[12px]">
                {formatReminderDisplay(reminder.remindAt)}
              </div>
            ))}
            <form onSubmit={addReminder} className="grid gap-2">
              <input
                type="datetime-local"
                value={reminderAt}
                onChange={(event) => setReminderAt(event.target.value)}
                className="w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 outline-none"
              />
              <button className="rounded-xl border border-[var(--color-border-strong)] px-3 py-2 text-[12px] font-semibold">
                Add reminder
              </button>
            </form>
          </div>
        </MetadataField>
      </aside>
    </div>
  );
}

function MetadataField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-subtle)]">
        {label}
      </p>
      {children}
    </div>
  );
}
