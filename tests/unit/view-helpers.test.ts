import {
  buildUpcomingBuckets,
  isTaskOverdue,
  isTaskDueToday,
  matchesLabelFilter,
} from "@/server/services/view-helpers";
import type { AppTask } from "@/types/app";

function makeTask(overrides: Partial<AppTask>): AppTask {
  return {
    id: "task-1",
    workspaceId: "workspace-1",
    projectId: null,
    sectionId: null,
    parentTaskId: null,
    title: "Test task",
    description: "",
    priority: 4,
    status: "ACTIVE",
    sortOrder: 0,
    dueDate: null,
    deadlineDate: null,
    completedAt: null,
    locationText: null,
    createdAt: "2026-04-20T00:00:00.000Z",
    updatedAt: "2026-04-20T00:00:00.000Z",
    project: null,
    section: null,
    labels: [],
    recurrence: null,
    reminders: [],
    commentCount: 0,
    subtaskCount: 0,
    ...overrides,
  };
}

describe("view helpers", () => {
  it("treats tasks due on the same day as today tasks", () => {
    const task = makeTask({ dueDate: "2026-04-22T09:00:00.000Z" });
    expect(isTaskDueToday(task, new Date("2026-04-22T12:00:00.000Z"))).toBe(true);
  });

  it("treats older active tasks as overdue", () => {
    const task = makeTask({ dueDate: "2026-04-20T09:00:00.000Z" });
    expect(isTaskOverdue(task, new Date("2026-04-22T12:00:00.000Z"))).toBe(true);
  });

  it("matches labels by slug", () => {
    const task = makeTask({
      labels: [{ id: "label-1", name: "Focus", slug: "focus", color: "berry", taskCount: 1 }],
    });
    expect(matchesLabelFilter(task, "focus")).toBe(true);
    expect(matchesLabelFilter(task, "deep-work")).toBe(false);
  });

  it("creates a seven-day upcoming bucket window", () => {
    const tasks = [
      makeTask({ id: "a", dueDate: "2026-04-22T09:00:00.000Z" }),
      makeTask({ id: "b", dueDate: "2026-04-24T09:00:00.000Z" }),
    ];

    const buckets = buildUpcomingBuckets(tasks, new Date("2026-04-22T12:00:00.000Z"));

    expect(buckets).toHaveLength(7);
    expect(buckets[0]?.tasks).toHaveLength(1);
    expect(buckets[2]?.tasks).toHaveLength(1);
  });
});
