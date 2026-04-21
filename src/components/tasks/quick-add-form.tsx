"use client";

import { useId, useState } from "react";
import { useSyncCommand } from "@/components/tasks/use-sync-command";

interface QuickAddFormProps {
  projectId?: string | null;
  sectionId?: string | null;
  onSubmitted?: () => void;
}

export function QuickAddForm({
  projectId = null,
  sectionId = null,
  onSubmitted,
}: QuickAddFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const { execute, isPending, error } = useSyncCommand();
  const requestId = useId();

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) {
      return;
    }

    await execute({
      commandType: "task.create",
      clientRequestId: requestId,
      payload: {
        title,
        description,
        projectId,
        sectionId,
      },
    });

    setTitle("");
    setDescription("");
    onSubmitted?.();
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
      <input
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Task name"
        className="rounded-xl border border-[var(--color-border)] px-3 py-2 outline-none placeholder:text-[var(--color-subtle)] focus:border-[var(--color-border-strong)]"
      />
      <textarea
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        placeholder="Description"
        rows={3}
        className="resize-none rounded-xl border border-[var(--color-border)] px-3 py-2 outline-none placeholder:text-[var(--color-subtle)] focus:border-[var(--color-border-strong)]"
      />
      <div className="flex items-center justify-between gap-4">
        <p className="text-[12px] text-[var(--color-muted)]">{error ?? "Quick add keeps you in the current view."}</p>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-xl bg-[var(--color-accent)] px-4 py-2 text-[12px] font-semibold text-white disabled:opacity-60"
        >
          {isPending ? "Saving..." : "Add task"}
        </button>
      </div>
    </form>
  );
}
