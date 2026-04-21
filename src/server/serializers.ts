import type { Prisma } from "@prisma/client";
import type {
  AppComment,
  AppLabel,
  AppProject,
  AppReminder,
  AppSection,
  AppTask,
  AppUser,
  ShellCounts,
} from "@/types/app";

export const taskSummaryInclude = {
  project: true,
  section: true,
  recurrence: true,
  reminders: {
    orderBy: {
      remindAt: "asc",
    },
  },
  taskLabels: {
    include: {
      label: true,
    },
  },
  _count: {
    select: {
      comments: true,
      subtasks: true,
    },
  },
} satisfies Prisma.TaskInclude;

export const taskDetailInclude = {
  ...taskSummaryInclude,
  comments: {
    include: {
      author: true,
    },
    orderBy: {
      createdAt: "asc",
    },
  },
  subtasks: {
    include: taskSummaryInclude,
    orderBy: {
      sortOrder: "asc",
    },
  },
} satisfies Prisma.TaskInclude;

type TaskSummaryRecord = Prisma.TaskGetPayload<{
  include: typeof taskSummaryInclude;
}>;

type TaskDetailRecord = Prisma.TaskGetPayload<{
  include: typeof taskDetailInclude;
}>;

type CommentRecord = Prisma.CommentGetPayload<{
  include: {
    author: true;
  };
}>;

export function serializeUser(user: {
  id: string;
  email: string | null;
  name: string | null;
  image: string | null;
}): AppUser {
  return {
    id: user.id,
    email: user.email,
    image: user.image,
    name: user.name,
  };
}

export function serializeProject(project: {
  id: string;
  name: string;
  slug: string;
  color: string;
  isArchived: boolean;
  isFavorite: boolean;
  sortOrder: number;
  _count?: {
    tasks: number;
  };
}): AppProject {
  return {
    id: project.id,
    name: project.name,
    slug: project.slug,
    color: project.color,
    isArchived: project.isArchived,
    isFavorite: project.isFavorite,
    sortOrder: project.sortOrder,
    openTaskCount: project._count?.tasks ?? 0,
  };
}

export function serializeSection(section: {
  id: string;
  projectId: string;
  name: string;
  sortOrder: number;
  collapsed: boolean;
}): AppSection {
  return {
    id: section.id,
    projectId: section.projectId,
    name: section.name,
    sortOrder: section.sortOrder,
    collapsed: section.collapsed,
  };
}

export function serializeLabel(label: {
  id: string;
  name: string;
  slug: string;
  color: string;
  _count?: {
    taskLabels: number;
  };
}): AppLabel {
  return {
    id: label.id,
    name: label.name,
    slug: label.slug,
    color: label.color,
    taskCount: label._count?.taskLabels ?? 0,
  };
}

export function serializeReminder(reminder: {
  id: string;
  taskId: string;
  remindAt: Date;
  channel: "IN_APP" | "EMAIL";
  acknowledgedAt: Date | null;
}): AppReminder {
  return {
    id: reminder.id,
    taskId: reminder.taskId,
    remindAt: reminder.remindAt.toISOString(),
    channel: reminder.channel,
    acknowledgedAt: reminder.acknowledgedAt?.toISOString() ?? null,
  };
}

export function serializeComment(comment: CommentRecord): AppComment {
  return {
    id: comment.id,
    taskId: comment.taskId,
    body: comment.body,
    createdAt: comment.createdAt.toISOString(),
    updatedAt: comment.updatedAt.toISOString(),
    author: serializeUser(comment.author),
  };
}

export function serializeTask(task: TaskSummaryRecord | TaskDetailRecord): AppTask {
  return {
    id: task.id,
    workspaceId: task.workspaceId,
    projectId: task.projectId,
    sectionId: task.sectionId,
    parentTaskId: task.parentTaskId,
    title: task.title,
    description: task.description,
    priority: task.priority,
    status: task.status,
    sortOrder: task.sortOrder,
    dueDate: task.dueDate?.toISOString() ?? null,
    deadlineDate: task.deadlineDate?.toISOString() ?? null,
    completedAt: task.completedAt?.toISOString() ?? null,
    locationText: task.locationText,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
    project: task.project
      ? {
          id: task.project.id,
          name: task.project.name,
          slug: task.project.slug,
          color: task.project.color,
        }
      : null,
    section: task.section
      ? {
          id: task.section.id,
          name: task.section.name,
          projectId: task.section.projectId,
        }
      : null,
    labels: task.taskLabels.map(({ label }) => serializeLabel(label)),
    recurrence: task.recurrence
      ? {
          id: task.recurrence.id,
          cadence: task.recurrence.cadence,
          intervalValue: task.recurrence.intervalValue,
          nextDueDate: task.recurrence.nextDueDate?.toISOString() ?? null,
        }
      : null,
    reminders: task.reminders.map(serializeReminder),
    commentCount: task._count.comments,
    subtaskCount: task._count.subtasks,
  };
}

export function makeShellCounts(input: ShellCounts): ShellCounts {
  return input;
}
