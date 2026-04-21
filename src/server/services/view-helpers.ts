import {
  eachDayOfInterval,
  endOfDay,
  format,
  isBefore,
  isSameDay,
  startOfDay,
} from "date-fns";
import type { AppTask } from "@/types/app";

export function isTaskDueToday(task: AppTask, now = new Date()) {
  if (!task.dueDate) {
    return false;
  }

  return isSameDay(new Date(task.dueDate), now);
}

export function isTaskOverdue(task: AppTask, now = new Date()) {
  if (!task.dueDate || task.status !== "ACTIVE") {
    return false;
  }

  return isBefore(new Date(task.dueDate), startOfDay(now));
}

export function buildUpcomingBuckets(tasks: AppTask[], now = new Date()) {
  const start = startOfDay(now);
  const end = endOfDay(new Date(start.getTime() + 6 * 24 * 60 * 60 * 1000));

  return eachDayOfInterval({ start, end }).map((date) => ({
    label: format(date, "EEE d MMM"),
    tasks: tasks.filter((task) => task.dueDate && isSameDay(new Date(task.dueDate), date)),
  }));
}

export function matchesLabelFilter(task: AppTask, labelSlug: string) {
  return task.labels.some((label) => label.slug === labelSlug);
}
