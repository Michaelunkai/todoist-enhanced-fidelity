import { TaskList } from "@/components/tasks/task-list";
import type { ViewPayload } from "@/types/app";

interface ViewPageProps {
  payload: ViewPayload;
  projectId?: string | null;
}

export function ViewPage({ payload, projectId = null }: ViewPageProps) {
  return (
    <div className="mx-auto flex w-full max-w-[860px] flex-col gap-6 px-6 py-8 md:px-10">
      <header className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-[30px] font-semibold tracking-[-0.03em] text-[var(--color-ink)]">
            {payload.title}
          </h1>
          <p className="pt-1 text-[13px] text-[var(--color-muted)]">{payload.subtitle}</p>
        </div>

        {payload.metrics?.length ? (
          <div className="flex flex-wrap gap-2">
            {payload.metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[11px] text-[var(--color-muted)]"
              >
                <span className="font-semibold text-[var(--color-ink)]">{metric.value}</span>{" "}
                {metric.label}
              </div>
            ))}
          </div>
        ) : null}
      </header>

      <TaskList tasks={payload.tasks} projectId={projectId} />

      {payload.sections?.map((entry) => (
        <section key={entry.section.id} className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--color-subtle)]">
              {entry.section.name}
            </h2>
            <span className="text-[11px] text-[var(--color-subtle)]">{entry.tasks.length}</span>
          </div>
          <TaskList
            tasks={entry.tasks}
            projectId={entry.section.projectId}
            sectionId={entry.section.id}
          />
        </section>
      ))}
    </div>
  );
}
