"use client";

import type { Route } from "next";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarRange,
  Command,
  FolderKanban,
  LayoutGrid,
  Menu,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { QuickAddForm } from "@/components/tasks/quick-add-form";
import type { BootstrapPayload } from "@/types/app";

const PRIMARY_NAV = [
  { href: "/app/inbox", label: "Inbox", countKey: "inbox", icon: LayoutGrid },
  { href: "/app/today", label: "Today", countKey: "today", icon: Sparkles },
  { href: "/app/upcoming", label: "Upcoming", countKey: "upcoming", icon: CalendarRange },
  { href: "/app/filters-labels", label: "Filters & Labels", countKey: null, icon: Search },
  { href: "/app/reporting", label: "Reporting", countKey: null, icon: FolderKanban },
] as const;

interface AppShellClientProps {
  bootstrap: BootstrapPayload;
  children: React.ReactNode;
}

export function AppShellClient({ bootstrap, children }: AppShellClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const mainRef = useRef<HTMLElement | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [quickFindOpen, setQuickFindOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    function isEditableTarget(target: HTMLElement | null) {
      return Boolean(
        target &&
          (target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA" ||
            target.getAttribute("contenteditable") === "true"),
      );
    }

    function setActiveTaskLink(nextLink: HTMLElement | null) {
      const taskLinks = Array.from(
        document.querySelectorAll<HTMLElement>("[data-task-link='true']"),
      );
      const taskRows = Array.from(
        document.querySelectorAll<HTMLElement>("[data-task-row='true']"),
      );

      taskLinks.forEach((link) => {
        delete link.dataset.taskActive;
      });
      taskRows.forEach((row) => {
        delete row.dataset.taskActive;
      });

      if (!nextLink) {
        return;
      }

      nextLink.dataset.taskActive = "true";
      nextLink.closest<HTMLElement>("[data-task-row='true']")?.setAttribute("data-task-active", "true");
      nextLink.focus();
    }

    function focusTaskLink(step: 1 | -1) {
      const taskLinks = Array.from(
        document.querySelectorAll<HTMLElement>("[data-task-link='true']"),
      );

      if (taskLinks.length === 0) {
        return;
      }

      const activeIndex = taskLinks.findIndex(
        (link) => link.dataset.taskActive === "true" || link === document.activeElement,
      );
      const nextIndex =
        activeIndex === -1
          ? step === 1
            ? 0
            : taskLinks.length - 1
          : Math.max(0, Math.min(taskLinks.length - 1, activeIndex + step));

      setActiveTaskLink(taskLinks[nextIndex] ?? null);
    }

    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const isEditable = isEditableTarget(target);

      if (isEditable && event.key !== "Escape") {
        return;
      }

      if (event.key === "Escape") {
        setQuickAddOpen(false);
        setShortcutsOpen(false);
        setQuickFindOpen(false);
        return;
      }

      if (quickAddOpen || shortcutsOpen || quickFindOpen) {
        return;
      }

      if (event.key.toLowerCase() === "q") {
        event.preventDefault();
        setQuickAddOpen(true);
        return;
      }

      if (event.key === "?") {
        event.preventDefault();
        setShortcutsOpen(true);
        return;
      }

      if (event.key.toLowerCase() === "m") {
        event.preventDefault();
        setSidebarOpen((current) => !current);
        return;
      }

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setQuickFindOpen(true);
        return;
      }

      if (event.key.toLowerCase() === "j" || event.key === "ArrowDown") {
        event.preventDefault();
        focusTaskLink(1);
        return;
      }

      if (event.key.toLowerCase() === "k" || event.key === "ArrowUp") {
        event.preventDefault();
        focusTaskLink(-1);
        return;
      }

      if (event.key === "Enter" && target?.dataset.taskLink === "true") {
        event.preventDefault();
        const href = target.getAttribute("href");

        if (href) {
          router.push(href as Route);
        }
        return;
      }

      if (event.key === "Enter") {
        const activeLink = document.querySelector<HTMLElement>(
          "[data-task-link='true'][data-task-active='true']",
        );
        const href = activeLink?.getAttribute("href");

        if (href) {
          event.preventDefault();
          router.push(href as Route);
        }
      }
    }

    function onFocusIn(event: FocusEvent) {
      const target = event.target as HTMLElement | null;
      const taskLink = target?.closest<HTMLElement>("[data-task-link='true']") ?? null;

      if (taskLink) {
        setActiveTaskLink(taskLink);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, [quickAddOpen, quickFindOpen, router, shortcutsOpen]);

  useEffect(() => {
    document
      .querySelectorAll<HTMLElement>("[data-task-link='true'], [data-task-row='true']")
      .forEach((node) => {
        delete node.dataset.taskActive;
      });
    mainRef.current?.focus();
  }, [pathname]);

  const quickFindItems = useMemo(
    () =>
      [
        ...PRIMARY_NAV.map((item) => ({
          href: item.href as Route,
          label: item.label,
          tone: "navigation",
        })),
        ...bootstrap.projects.map((project) => ({
          href: `/app/project/${project.slug}` as Route,
          label: project.name,
          tone: "project",
        })),
      ].filter((item) => item.label.toLowerCase().includes(query.toLowerCase())),
    [bootstrap.projects, query],
  );

  return (
    <div className="min-h-screen md:grid md:grid-cols-[286px_minmax(0,1fr)]">
      <aside
        aria-label="Sidebar"
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-[286px] border-r border-[var(--color-border)] bg-[var(--color-sidebar)] px-4 py-4 transition md:static md:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        )}
      >
        <div className="flex items-center justify-between pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-subtle)]">
              Workspace
            </p>
            <h2 className="pt-1 text-[17px] font-semibold text-[var(--color-ink)]">
              {bootstrap.workspace.name}
            </h2>
          </div>
          <button type="button" onClick={() => setSidebarOpen(false)} className="md:hidden">
            <X className="h-4 w-4 text-[var(--color-muted)]" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setQuickAddOpen(true)}
          className="mb-4 inline-flex items-center gap-2 px-2 py-2 text-[13px] font-semibold text-[var(--color-accent)]"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--color-accent)] text-white">
            <X className="h-3 w-3 rotate-45" />
          </span>
          Add task
        </button>

        <nav className="space-y-1">
          {PRIMARY_NAV.map((item) => {
            const active = pathname === item.href;
            const count =
              item.countKey === null ? null : bootstrap.counts[item.countKey];

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] transition",
                  active
                    ? "bg-[rgba(211,51,34,0.08)] font-semibold text-[var(--color-accent)]"
                    : "text-[var(--color-ink)] hover:bg-white/70",
                )}
              >
                <span className="flex items-center gap-3">
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </span>
                {count !== null ? <span className="text-[11px] text-[var(--color-subtle)]">{count}</span> : null}
              </Link>
            );
          })}
        </nav>

        <div className="pt-6">
          <div className="flex items-center justify-between px-2.5 pb-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-subtle)]">
              Projects
            </h3>
            <span className="text-[11px] text-[var(--color-subtle)]">{bootstrap.projects.length}</span>
          </div>
          <div className="space-y-1">
            {bootstrap.projects.map((project) => (
              <Link
                key={project.id}
                href={`/app/project/${project.slug}`}
                className={cn(
                  "flex items-center justify-between rounded-lg px-2.5 py-1.5 transition hover:bg-white/70",
                  pathname === `/app/project/${project.slug}` && "bg-white font-semibold",
                )}
              >
                <span className="flex items-center gap-3">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: project.color === "charcoal" ? "#60544c" : project.color === "olive" ? "#829565" : "#d33322" }} />
                  {project.name}
                </span>
                <span className="text-[11px] text-[var(--color-subtle)]">{project.openTaskCount}</span>
              </Link>
            ))}
          </div>
        </div>
      </aside>

      {sidebarOpen ? (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-[rgba(15,11,9,0.18)] md:hidden"
        />
      ) : null}

      <div className="min-h-screen">
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-[var(--color-border)] bg-[rgba(246,244,241,0.94)] px-4 py-2.5 backdrop-blur md:px-8">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSidebarOpen((current) => !current)}
              className="rounded-lg p-2 md:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setQuickFindOpen(true)}
              className="inline-flex items-center gap-2 px-2 py-2 text-[12px] text-[var(--color-muted)]"
            >
              <Search className="h-4 w-4" />
              Quick find
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              className="inline-flex items-center gap-2 px-2 py-2 text-[12px] text-[var(--color-muted)]"
            >
              <Command className="h-4 w-4" />
              Shortcuts
            </button>
          </div>
        </div>

        <main ref={mainRef} tabIndex={-1} className="outline-none">
          {children}
        </main>
      </div>

      {quickAddOpen ? (
        <OverlayDialog title="Quick Add" onClose={() => setQuickAddOpen(false)}>
          <QuickAddForm variant="dialog" onSubmitted={() => setQuickAddOpen(false)} />
        </OverlayDialog>
      ) : null}

      {shortcutsOpen ? (
        <OverlayDialog title="Keyboard Shortcuts" onClose={() => setShortcutsOpen(false)}>
          <div className="grid gap-2 text-[13px] text-[var(--color-ink)]">
            {[
              ["Q", "Quick add"],
              ["Ctrl+K", "Quick find"],
              ["?", "Show shortcuts"],
              ["M", "Toggle sidebar"],
              ["J / K", "Move task focus"],
              ["Arrow keys", "Move task focus"],
              ["Enter", "Open the focused task"],
              ["Esc", "Dismiss modal or dialog"],
            ].map(([keys, label]) => (
              <div key={keys} className="flex items-center justify-between rounded-xl border border-[var(--color-border)] px-3 py-2">
                <span>{label}</span>
                <span className="rounded-full bg-[var(--color-app-bg)] px-2 py-1 text-[11px] font-semibold text-[var(--color-muted)]">
                  {keys}
                </span>
              </div>
            ))}
          </div>
        </OverlayDialog>
      ) : null}

      {quickFindOpen ? (
        <OverlayDialog title="Quick Find" onClose={() => setQuickFindOpen(false)}>
          <div className="space-y-3">
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search views and projects"
              className="w-full rounded-xl border border-[var(--color-border)] px-3 py-2 outline-none"
            />
            <div className="grid gap-2">
              {quickFindItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setQuickFindOpen(false)}
                  className="rounded-xl border border-[var(--color-border)] px-3 py-3 hover:bg-[var(--color-app-bg)]"
                >
                  <span className="block text-[13px] font-medium text-[var(--color-ink)]">
                    {item.label}
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.14em] text-[var(--color-subtle)]">
                    {item.tone}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </OverlayDialog>
      ) : null}
    </div>
  );
}

function OverlayDialog({
  children,
  onClose,
  title,
}: {
  children: React.ReactNode;
  onClose: () => void;
  title: string;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(18,14,11,0.26)] px-4">
      <button type="button" className="absolute inset-0" aria-label="Close dialog" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full max-w-xl rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-panel)]"
      >
        <div className="flex items-center justify-between pb-4">
          <h3 className="text-[18px] font-semibold text-[var(--color-ink)]">{title}</h3>
          <button type="button" onClick={onClose}>
            <X className="h-4 w-4 text-[var(--color-muted)]" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
