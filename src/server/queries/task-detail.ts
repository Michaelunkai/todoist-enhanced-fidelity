import { prisma } from "@/lib/prisma";
import { AppError } from "@/server/errors";
import {
  serializeComment,
  serializeLabel,
  serializeProject,
  serializeReminder,
  serializeSection,
  serializeTask,
  taskDetailInclude,
} from "@/server/serializers";
import type { TaskDetailPayload } from "@/types/app";

export async function getTaskDetailQuery(input: {
  workspaceId: string;
  taskId: string;
}): Promise<TaskDetailPayload> {
  const task = await prisma.task.findFirst({
    where: {
      id: input.taskId,
      workspaceId: input.workspaceId,
    },
    include: taskDetailInclude,
  });

  if (!task) {
    throw new AppError(404, "not_found", "Task not found.");
  }

  const [projects, sections, labels] = await Promise.all([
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
    prisma.section.findMany({
      where: {
        workspaceId: input.workspaceId,
      },
      orderBy: [{ projectId: "asc" }, { sortOrder: "asc" }],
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
  ]);

  return {
    task: serializeTask(task),
    subtasks: task.subtasks.map(serializeTask),
    comments: task.comments.map(serializeComment),
    reminders: task.reminders.map(serializeReminder),
    labels: labels.map(serializeLabel),
    projects: projects.map(serializeProject),
    sections: sections.map(serializeSection),
  };
}
