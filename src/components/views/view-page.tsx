import { TaskList } from "@/components/tasks/task-list";
import type { ViewPayload } from "@/types/app";

interface ViewPageProps {
  payload: ViewPayload;
  projectId?: string | null;
}

export function ViewPage({ payload, projectId = null }: ViewPageProps) {
  return (
    <div className="mx-auto flex w-full max-w-[860px] flex-col gap-5 px-6 py-7 md:px-10">
      <header className="flex flex-col gap-2">
        <div>
          <h1 className="text-[24px] font-semibold tracking-[-0.02em] text-[var(--color-ink)]">
            {payload.title}
          </h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-[12px] text-[var(--color-muted)]">
            <p>{payload.subtitle}</p>
            {payload.metrics?.map((metric) => (
              <span key={metric.label} className="text-[var(--color-subtle)]">
                <span className="font-semibold text-[var(--color-ink)]">{metric.value}</span>{" "}
                {metric.label}
              </span>
            ))}
          </div>
        </div>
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
