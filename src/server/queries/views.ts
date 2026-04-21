import { addDays, endOfDay, startOfDay } from "date-fns";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/server/errors";
import { serializeSection, serializeTask, taskSummaryInclude } from "@/server/serializers";
import { buildUpcomingBuckets } from "@/server/services/view-helpers";
import type { ViewPayload } from "@/types/app";

async function getInboxView(workspaceId: string): Promise<ViewPayload> {
  const tasks = await prisma.task.findMany({
    where: {
      workspaceId,
      projectId: null,
      parentTaskId: null,
      status: "ACTIVE",
    },
    include: taskSummaryInclude,
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return {
    viewKey: "inbox",
    title: "Inbox",
    subtitle: "Unsorted tasks waiting for a home.",
    tasks: tasks.map(serializeTask),
  };
}

async function getTodayView(workspaceId: string): Promise<ViewPayload> {
  const start = startOfDay(new Date());
  const end = endOfDay(new Date());
  const tasks = await prisma.task.findMany({
    where: {
      workspaceId,
      parentTaskId: null,
      status: "ACTIVE",
      dueDate: {
        gte: start,
        lte: end,
      },
    },
    include: taskSummaryInclude,
    orderBy: [{ priority: "asc" }, { sortOrder: "asc" }],
  });

  return {
    viewKey: "today",
    title: "Today",
    subtitle: `${tasks.length} tasks due today.`,
    tasks: tasks.map(serializeTask),
  };
}

async function getUpcomingView(workspaceId: string): Promise<ViewPayload> {
  const start = startOfDay(new Date());
  const end = endOfDay(addDays(start, 6));
  const tasks = await prisma.task.findMany({
    where: {
      workspaceId,
      parentTaskId: null,
      status: "ACTIVE",
      dueDate: {
        gte: start,
        lte: end,
      },
    },
    include: taskSummaryInclude,
    orderBy: [{ dueDate: "asc" }, { sortOrder: "asc" }],
  });

  const serializedTasks = tasks.map(serializeTask);
  const buckets = buildUpcomingBuckets(serializedTasks);

  return {
    viewKey: "upcoming",
    title: "Upcoming",
    subtitle: "The next seven days of work.",
    tasks: serializedTasks,
    metrics: buckets.map((bucket) => ({
      label: bucket.label,
      value: String(bucket.tasks.length),
    })),
  };
}

async function getFiltersAndLabelsView(workspaceId: string): Promise<ViewPayload> {
  const tasks = await prisma.task.findMany({
    where: {
      workspaceId,
      parentTaskId: null,
      status: "ACTIVE",
      taskLabels: {
        some: {},
      },
    },
    include: taskSummaryInclude,
    orderBy: [{ dueDate: "asc" }, { sortOrder: "asc" }],
  });

  return {
    viewKey: "filters-labels",
    title: "Filters & Labels",
    subtitle: "Tasks grouped by your labels and saved focus surfaces.",
    tasks: tasks.map(serializeTask),
  };
}

async function getReportingView(workspaceId: string): Promise<ViewPayload> {
  const [openCount, completedCount, overdueCount, favorites] = await Promise.all([
    prisma.task.count({
      where: { workspaceId, status: "ACTIVE" },
    }),
    prisma.task.count({
      where: { workspaceId, status: "COMPLETED" },
    }),
    prisma.task.count({
      where: {
        workspaceId,
        status: "ACTIVE",
        dueDate: {
          lt: startOfDay(new Date()),
        },
      },
    }),
    prisma.project.findMany({
      where: {
        workspaceId,
        isFavorite: true,
      },
      orderBy: {
        sortOrder: "asc",
      },
      include: {
        _count: {
          select: {
            tasks: {
              where: {
                status: "ACTIVE",
              },
            },
          },
        },
      },
    }),
  ]);

  return {
    viewKey: "reporting",
    title: "Reporting",
    subtitle: "A compact pulse check on your current workload.",
    tasks: [],
    metrics: [
      { label: "Open tasks", value: String(openCount) },
      { label: "Completed tasks", value: String(completedCount) },
      { label: "Overdue tasks", value: String(overdueCount) },
      {
        label: "Favorite projects",
        value: favorites.map((project) => `${project.name} (${project._count.tasks})`).join(", "),
      },
    ],
  };
}

async function getProjectView(workspaceId: string, projectIdOrSlug: string): Promise<ViewPayload> {
  const project = await prisma.project.findFirst({
    where: {
      workspaceId,
      OR: [{ id: projectIdOrSlug }, { slug: projectIdOrSlug }],
    },
  });

  if (!project) {
    throw new AppError(404, "not_found", "Project not found.");
  }

  const [sections, unsectionedTasks] = await Promise.all([
    prisma.section.findMany({
      where: {
        workspaceId,
        projectId: project.id,
      },
      orderBy: {
        sortOrder: "asc",
      },
    }),
    prisma.task.findMany({
      where: {
        workspaceId,
        projectId: project.id,
        sectionId: null,
        parentTaskId: null,
        status: "ACTIVE",
      },
      include: taskSummaryInclude,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
  ]);

  const sectionTasks = await Promise.all(
    sections.map(async (section) => {
      const tasks = await prisma.task.findMany({
        where: {
          workspaceId,
          projectId: project.id,
          sectionId: section.id,
          parentTaskId: null,
          status: "ACTIVE",
        },
        include: taskSummaryInclude,
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      });

      return {
        section: serializeSection(section),
        tasks: tasks.map(serializeTask),
      };
    }),
  );

  return {
    viewKey: `project:${project.id}`,
    title: project.name,
    subtitle: "Project view with stable section ordering.",
    tasks: unsectionedTasks.map(serializeTask),
    sections: sectionTasks,
  };
}

export async function getViewQuery(input: {
  workspaceId: string;
  viewKey: string;
  projectIdOrSlug?: string;
}): Promise<ViewPayload> {
  switch (input.viewKey) {
    case "inbox":
      return getInboxView(input.workspaceId);
    case "today":
      return getTodayView(input.workspaceId);
    case "upcoming":
      return getUpcomingView(input.workspaceId);
    case "filters-labels":
      return getFiltersAndLabelsView(input.workspaceId);
    case "reporting":
      return getReportingView(input.workspaceId);
    case "project":
      if (!input.projectIdOrSlug) {
        throw new AppError(400, "validation_error", "Project id or slug is required.");
      }
      return getProjectView(input.workspaceId, input.projectIdOrSlug);
    default:
      throw new AppError(404, "not_found", "Unknown view.");
  }
}
