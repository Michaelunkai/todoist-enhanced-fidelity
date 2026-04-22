"use client";

import { useId, useState } from "react";
import { AlignLeft, Plus } from "lucide-react";
import { useSyncCommand } from "@/components/tasks/use-sync-command";

interface QuickAddFormProps {
  projectId?: string | null;
  sectionId?: string | null;
  onSubmitted?: () => void;
  variant?: "inline" | "dialog";
}

export function QuickAddForm({
  projectId = null,
  sectionId = null,
  onSubmitted,
  variant = "inline",
}: QuickAddFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [detailsOpen, setDetailsOpen] = useState(variant === "dialog");
  const { execute, isPending, error } = useSyncCommand();
  const requestId = useId();

  const showDetails = variant === "dialog" || detailsOpen || description.length > 0;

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
    setDetailsOpen(variant === "dialog");
    onSubmitted?.();
  }

  if (variant === "inline") {
    return (
      <form onSubmit={onSubmit} className="border-t border-[var(--color-border)] pt-2">
        <div className="rounded-[12px] px-2 py-1 transition focus-within:bg-[var(--color-accent-soft)]">
          <div className="flex items-center gap-3">
            <span className="flex h-5 w-5 items-center justify-center rounded-full border border-dashed border-[var(--color-border-strong)] text-[var(--color-accent)]">
              <Plus className="h-3 w-3" />
            </span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              onFocus={() => setDetailsOpen(true)}
              placeholder="Task name"
              className="min-w-0 flex-1 bg-transparent py-2 outline-none placeholder:text-[var(--color-subtle)]"
            />
            {(title.trim() || showDetails) ? (
              <button
                type="submit"
                disabled={isPending || !title.trim()}
                className="rounded-full bg-[var(--color-accent)] px-3 py-1.5 text-[11px] font-semibold text-white disabled:opacity-50"
              >
                {isPending ? "Adding..." : "Add task"}
              </button>
            ) : null}
          </div>

          {showDetails ? (
            <div className="flex flex-col gap-2 pb-2 pl-8 pr-1">
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Description"
                rows={2}
                className="resize-none rounded-[10px] border border-[var(--color-border)] bg-white px-3 py-2 outline-none placeholder:text-[var(--color-subtle)] focus:border-[var(--color-border-strong)]"
              />
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setDetailsOpen((current) => !current)}
                  className="inline-flex items-center gap-2 text-[11px] font-medium text-[var(--color-muted)]"
                >
                  <AlignLeft className="h-3.5 w-3.5" />
                  {detailsOpen ? "Hide details" : "Add description"}
                </button>
                <p className="text-[11px] text-[var(--color-muted)]">
                  {error ?? "Enter adds the task without leaving the list."}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <div className="space-y-2">
        <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-subtle)]">
          Task name
        </label>
        <input
          autoFocus
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Task name"
          className="w-full rounded-[12px] border border-[var(--color-border)] bg-white px-3 py-2.5 outline-none placeholder:text-[var(--color-subtle)] focus:border-[var(--color-border-strong)]"
        />
      </div>

      <div className="space-y-2">
        <button
          type="button"
          onClick={() => setDetailsOpen((current) => !current)}
          className="inline-flex items-center gap-2 text-[12px] font-medium text-[var(--color-muted)]"
        >
          <AlignLeft className="h-3.5 w-3.5" />
          {showDetails ? "Hide description" : "Add description"}
        </button>

        {showDetails ? (
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Description"
            rows={4}
            className="w-full resize-none rounded-[12px] border border-[var(--color-border)] bg-white px-3 py-2.5 outline-none placeholder:text-[var(--color-subtle)] focus:border-[var(--color-border-strong)]"
          />
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-[var(--color-border)] pt-3">
        <p className="text-[12px] text-[var(--color-muted)]">
          {error ?? "Quick add keeps you in the current view."}
        </p>
        <button
          type="submit"
          disabled={isPending || !title.trim()}
          className="rounded-full bg-[var(--color-accent)] px-4 py-2 text-[12px] font-semibold text-white disabled:opacity-60"
        >
          {isPending ? "Saving..." : "Add task"}
        </button>
      </div>
    </form>
  );
}
