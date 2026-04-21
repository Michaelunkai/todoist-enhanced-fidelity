import { startOfDay } from "date-fns";
import { prisma } from "@/lib/prisma";
import { serializeLabel, serializeProject, serializeUser } from "@/server/serializers";
import type { BootstrapPayload } from "@/types/app";

export async function getBootstrapShellQuery(input: {
  userId: string;
  workspaceId: string;
}): Promise<BootstrapPayload> {
  const [user, workspace, preference, projects, labels, tasks] = await Promise.all([
    prisma.user.findUniqueOrThrow({
      where: { id: input.userId },
    }),
    prisma.workspace.findUniqueOrThrow({
      where: { id: input.workspaceId },
    }),
    prisma.viewPreference.findUnique({
      where: {
        userId_workspaceId_viewKey: {
          userId: input.userId,
          workspaceId: input.workspaceId,
          viewKey: "shell",
        },
      },
    }),
    prisma.project.findMany({
      where: {
        workspaceId: input.workspaceId,
        isArchived: false,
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
    prisma.label.findMany({
      where: {
        workspaceId: input.workspaceId,
      },
      orderBy: {
        name: "asc",
      },
      include: {
        _count: {
          select: {
            taskLabels: true,
          },
        },
      },
    }),
    prisma.task.findMany({
      where: {
        workspaceId: input.workspaceId,
      },
      select: {
        dueDate: true,
        status: true,
        projectId: true,
      },
    }),
  ]);

  const todayStart = startOfDay(new Date());

  return {
    currentUser: serializeUser(user),
    workspace: {
      id: workspace.id,
      name: workspace.name,
    },
    counts: {
      inbox: tasks.filter((task) => task.status === "ACTIVE" && !task.projectId).length,
      today: tasks.filter(
        (task) =>
          task.status === "ACTIVE" &&
          task.dueDate &&
          startOfDay(task.dueDate).getTime() === todayStart.getTime(),
      ).length,
      upcoming: tasks.filter(
        (task) =>
          task.status === "ACTIVE" &&
          task.dueDate &&
          startOfDay(task.dueDate).getTime() > todayStart.getTime(),
      ).length,
      overdue: tasks.filter(
        (task) =>
          task.status === "ACTIVE" &&
          task.dueDate &&
          startOfDay(task.dueDate).getTime() < todayStart.getTime(),
      ).length,
      completed: tasks.filter((task) => task.status === "COMPLETED").length,
    },
    sidebarCollapsed: preference?.sidebarCollapsed ?? false,
    projects: projects.map(serializeProject),
    labels: labels.map(serializeLabel),
  };
}
