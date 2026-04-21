import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { forbidCrossWorkspaceAccess, resolveCurrentWorkspace } from "@/server/auth/workspace";
import { AppError } from "@/server/errors";
import { getBootstrapShellQuery } from "@/server/queries/bootstrap";
import { taskSummaryInclude, serializeComment, serializeLabel, serializeProject, serializeReminder, serializeSection, serializeTask } from "@/server/serializers";
import { buildReorderedIds, nextTaskSortOrder } from "@/server/services/ordering";
import { rollForwardRecurrence } from "@/server/services/recurrence";
import type { AppSessionContext } from "@/server/auth/session";
import type { SyncEnvelope } from "@/server/sync/contracts";
import type { SyncResponse } from "@/types/app";

async function getProjectOrThrow(workspaceId: string, projectId: string) {
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) {
    throw new AppError(404, "not_found", "Project not found.");
  }
  forbidCrossWorkspaceAccess(project.workspaceId, workspaceId);
  return project;
}

async function getSectionOrThrow(workspaceId: string, sectionId: string) {
  const section = await prisma.section.findUnique({ where: { id: sectionId } });
  if (!section) {
    throw new AppError(404, "not_found", "Section not found.");
  }
  forbidCrossWorkspaceAccess(section.workspaceId, workspaceId);
  return section;
}

async function getTaskOrThrow(workspaceId: string, taskId: string) {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: taskSummaryInclude,
  });
  if (!task) {
    throw new AppError(404, "not_found", "Task not found.");
  }
  forbidCrossWorkspaceAccess(task.workspaceId, workspaceId);
  return task;
}

async function getLabelOrThrow(workspaceId: string, labelId: string) {
  const label = await prisma.label.findUnique({ where: { id: labelId } });
  if (!label) {
    throw new AppError(404, "not_found", "Label not found.");
  }
  forbidCrossWorkspaceAccess(label.workspaceId, workspaceId);
  return label;
}

async function getReminderOrThrow(workspaceId: string, reminderId: string) {
  const reminder = await prisma.reminder.findUnique({ where: { id: reminderId } });
  if (!reminder) {
    throw new AppError(404, "not_found", "Reminder not found.");
  }
  forbidCrossWorkspaceAccess(reminder.workspaceId, workspaceId);
  return reminder;
}

async function serializeTaskById(workspaceId: string, taskId: string) {
  const task = await prisma.task.findFirst({
    where: { id: taskId, workspaceId },
    include: taskSummaryInclude,
  });
  return task ? serializeTask(task) : null;
}

async function serializeProjectById(workspaceId: string, projectId: string) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, workspaceId },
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
  });
  return project ? serializeProject(project) : null;
}

async function serializeSectionById(workspaceId: string, sectionId: string) {
  const section = await prisma.section.findFirst({
    where: { id: sectionId, workspaceId },
  });
  return section ? serializeSection(section) : null;
}

async function serializeLabelById(workspaceId: string, labelId: string) {
  const label = await prisma.label.findFirst({
    where: { id: labelId, workspaceId },
    include: {
      _count: {
        select: {
          taskLabels: true,
        },
      },
    },
  });
  return label ? serializeLabel(label) : null;
}

function parseDate(value: string | null | undefined) {
  return value ? new Date(value) : null;
}

function invalidatedKeysForTask(projectId?: string | null) {
  return [
    "inbox",
    "today",
    "upcoming",
    "filters-labels",
    "reporting",
    ...(projectId ? [`project:${projectId}`] : []),
  ];
}

async function buildCounters(workspaceId: string, userId: string) {
  const workspace = await resolveCurrentWorkspace(userId);
  const bootstrap = await getBootstrapShellQuery({ userId, workspaceId: workspace.id });
  return bootstrap.counts;
}

export async function executeSyncCommand(
  context: AppSessionContext,
  envelope: SyncEnvelope,
): Promise<SyncResponse> {
  const changedEntities: SyncResponse["changedEntities"] = {};
  const deletedIds: SyncResponse["deletedIds"] = {};
  let invalidatedViewKeys = ["inbox", "today", "upcoming", "filters-labels", "reporting"];
  let authoritativeOrderingData: SyncResponse["authoritativeOrderingData"] | undefined;

  switch (envelope.commandType) {
    case "project.create": {
      const project = await prisma.project.create({
        data: {
          workspaceId: context.workspaceId,
          name: envelope.payload.name,
          slug: slugify(envelope.payload.name),
          color: envelope.payload.color ?? "charcoal",
          isFavorite: envelope.payload.isFavorite ?? false,
          sortOrder: await prisma.project.count({ where: { workspaceId: context.workspaceId } }),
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
      });
      changedEntities.projects = [serializeProject(project)];
      invalidatedViewKeys.push(`project:${project.id}`);
      break;
    }
    case "project.update": {
      const project = await getProjectOrThrow(context.workspaceId, envelope.payload.projectId);
      const updated = await prisma.project.update({
        where: { id: project.id },
        data: {
          name: envelope.payload.name ?? undefined,
          slug: envelope.payload.name ? slugify(envelope.payload.name) : undefined,
          color: envelope.payload.color ?? undefined,
          isArchived: envelope.payload.isArchived ?? undefined,
          isFavorite: envelope.payload.isFavorite ?? undefined,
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
      });
      changedEntities.projects = [serializeProject(updated)];
      invalidatedViewKeys.push(`project:${project.id}`);
      break;
    }
    case "project.delete": {
      await getProjectOrThrow(context.workspaceId, envelope.payload.projectId);
      await prisma.project.delete({ where: { id: envelope.payload.projectId } });
      deletedIds.projects = [envelope.payload.projectId];
      break;
    }
    case "project.reorder": {
      const projects = await prisma.project.findMany({
        where: { workspaceId: context.workspaceId },
        orderBy: { sortOrder: "asc" },
      });
      const orderedIds = buildReorderedIds(
        projects.map((project) => project.id),
        envelope.payload.projectId,
        envelope.payload.targetIndex,
      );
      await prisma.$transaction(
        orderedIds.map((id, index) =>
          prisma.project.update({
            where: { id },
            data: { sortOrder: index },
          }),
        ),
      );
      changedEntities.projects = (
        await Promise.all(orderedIds.map((projectId) => serializeProjectById(context.workspaceId, projectId)))
      ).filter(Boolean) as NonNullable<SyncResponse["changedEntities"]["projects"]>;
      authoritativeOrderingData = {
        scope: "projects",
        ids: orderedIds,
      };
      break;
    }
    case "section.create": {
      const project = await getProjectOrThrow(context.workspaceId, envelope.payload.projectId);
      const sortOrder = await prisma.section.count({
        where: {
          workspaceId: context.workspaceId,
          projectId: project.id,
        },
      });
      const section = await prisma.section.create({
        data: {
          workspaceId: context.workspaceId,
          projectId: project.id,
          name: envelope.payload.name,
          sortOrder,
        },
      });
      changedEntities.sections = [serializeSection(section)];
      invalidatedViewKeys.push(`project:${project.id}`);
      break;
    }
    case "section.update": {
      const section = await getSectionOrThrow(context.workspaceId, envelope.payload.sectionId);
      const updated = await prisma.section.update({
        where: { id: section.id },
        data: {
          name: envelope.payload.name ?? undefined,
          collapsed: envelope.payload.collapsed ?? undefined,
        },
      });
      changedEntities.sections = [serializeSection(updated)];
      invalidatedViewKeys.push(`project:${section.projectId}`);
      break;
    }
    case "section.delete": {
      const section = await getSectionOrThrow(context.workspaceId, envelope.payload.sectionId);
      await prisma.section.delete({ where: { id: section.id } });
      deletedIds.sections = [section.id];
      invalidatedViewKeys.push(`project:${section.projectId}`);
      break;
    }
    case "section.reorder": {
      await getProjectOrThrow(context.workspaceId, envelope.payload.projectId);
      const sections = await prisma.section.findMany({
        where: {
          workspaceId: context.workspaceId,
          projectId: envelope.payload.projectId,
        },
        orderBy: { sortOrder: "asc" },
      });
      const orderedIds = buildReorderedIds(
        sections.map((section) => section.id),
        envelope.payload.sectionId,
        envelope.payload.targetIndex,
      );
      await prisma.$transaction(
        orderedIds.map((id, index) =>
          prisma.section.update({
            where: { id },
            data: { sortOrder: index },
          }),
        ),
      );
      changedEntities.sections = (
        await Promise.all(orderedIds.map((sectionId) => serializeSectionById(context.workspaceId, sectionId)))
      ).filter(Boolean) as NonNullable<SyncResponse["changedEntities"]["sections"]>;
      authoritativeOrderingData = {
        scope: `sections:${envelope.payload.projectId}`,
        ids: orderedIds,
      };
      invalidatedViewKeys.push(`project:${envelope.payload.projectId}`);
      break;
    }
    case "task.create":
    case "subtask.create": {
      if (envelope.payload.projectId) {
        await getProjectOrThrow(context.workspaceId, envelope.payload.projectId);
      }
      if (envelope.payload.sectionId) {
        await getSectionOrThrow(context.workspaceId, envelope.payload.sectionId);
      }
      if (envelope.payload.parentTaskId) {
        await getTaskOrThrow(context.workspaceId, envelope.payload.parentTaskId);
      }
      const task = await prisma.task.create({
        data: {
          workspaceId: context.workspaceId,
          projectId: envelope.payload.projectId ?? null,
          sectionId: envelope.payload.sectionId ?? null,
          parentTaskId: envelope.payload.parentTaskId ?? null,
          title: envelope.payload.title,
          description: envelope.payload.description ?? "",
          priority: envelope.payload.priority ?? 4,
          dueDate: parseDate(envelope.payload.dueDate),
          deadlineDate: parseDate(envelope.payload.deadlineDate),
          locationText: envelope.payload.locationText ?? null,
          sortOrder: await nextTaskSortOrder({
            workspaceId: context.workspaceId,
            projectId: envelope.payload.projectId ?? null,
            sectionId: envelope.payload.sectionId ?? null,
            parentTaskId: envelope.payload.parentTaskId ?? null,
          }),
          recurrence: envelope.payload.recurrence
            ? {
                create: {
                  cadence: envelope.payload.recurrence.cadence,
                  intervalValue: envelope.payload.recurrence.intervalValue,
                  nextDueDate: parseDate(envelope.payload.dueDate),
                },
              }
            : undefined,
          taskLabels: envelope.payload.labelIds?.length
            ? {
                createMany: {
                  data: envelope.payload.labelIds.map((labelId) => ({ labelId })),
                },
              }
            : undefined,
        },
        include: taskSummaryInclude,
      });
      changedEntities.tasks = [serializeTask(task)];
      invalidatedViewKeys = invalidatedKeysForTask(task.projectId);
      break;
    }
    case "task.update": {
      await getTaskOrThrow(context.workspaceId, envelope.payload.taskId);
      const updated = await prisma.task.update({
        where: { id: envelope.payload.taskId },
        data: {
          title: envelope.payload.title ?? undefined,
          description: envelope.payload.description ?? undefined,
          projectId: envelope.payload.projectId ?? undefined,
          sectionId: envelope.payload.sectionId ?? undefined,
          dueDate:
            envelope.payload.dueDate !== undefined ? parseDate(envelope.payload.dueDate) : undefined,
          deadlineDate:
            envelope.payload.deadlineDate !== undefined
              ? parseDate(envelope.payload.deadlineDate)
              : undefined,
          priority: envelope.payload.priority ?? undefined,
          locationText:
            envelope.payload.locationText !== undefined
              ? envelope.payload.locationText
              : undefined,
          status: envelope.payload.status ?? undefined,
          taskLabels: envelope.payload.labelIds
            ? {
                deleteMany: {},
                createMany: {
                  data: envelope.payload.labelIds.map((labelId) => ({ labelId })),
                },
              }
            : undefined,
        },
        include: taskSummaryInclude,
      });
      if (envelope.payload.recurrence !== undefined) {
        if (envelope.payload.recurrence === null) {
          await prisma.taskRecurrence.deleteMany({ where: { taskId: updated.id } });
        } else {
          await prisma.taskRecurrence.upsert({
            where: { taskId: updated.id },
            update: {
              cadence: envelope.payload.recurrence.cadence,
              intervalValue: envelope.payload.recurrence.intervalValue,
              nextDueDate: updated.dueDate,
            },
            create: {
              taskId: updated.id,
              cadence: envelope.payload.recurrence.cadence,
              intervalValue: envelope.payload.recurrence.intervalValue,
              nextDueDate: updated.dueDate,
            },
          });
        }
      }
      const serialized = await serializeTaskById(context.workspaceId, updated.id);
      changedEntities.tasks = serialized ? [serialized] : [];
      invalidatedViewKeys = invalidatedKeysForTask(updated.projectId);
      break;
    }
    case "task.delete": {
      const task = await getTaskOrThrow(context.workspaceId, envelope.payload.taskId);
      await prisma.task.delete({ where: { id: task.id } });
      deletedIds.tasks = [task.id];
      invalidatedViewKeys = invalidatedKeysForTask(task.projectId);
      break;
    }
    case "task.complete": {
      const task = await getTaskOrThrow(context.workspaceId, envelope.payload.taskId);
      if (task.recurrence && task.dueDate) {
        const nextDueDate = rollForwardRecurrence(
          task.recurrence.cadence,
          task.recurrence.intervalValue,
          task.dueDate,
        );
        await prisma.task.update({
          where: { id: task.id },
          data: {
            dueDate: nextDueDate,
            completedAt: null,
            status: "ACTIVE",
          },
        });
        await prisma.taskRecurrence.update({
          where: { taskId: task.id },
          data: {
            nextDueDate,
          },
        });
      } else {
        await prisma.task.update({
          where: { id: task.id },
          data: {
            status: "COMPLETED",
            completedAt: new Date(),
          },
        });
      }
      const serialized = await serializeTaskById(context.workspaceId, task.id);
      changedEntities.tasks = serialized ? [serialized] : [];
      invalidatedViewKeys = invalidatedKeysForTask(task.projectId);
      break;
    }
    case "task.reopen": {
      const task = await getTaskOrThrow(context.workspaceId, envelope.payload.taskId);
      const updated = await prisma.task.update({
        where: { id: task.id },
        data: {
          status: "ACTIVE",
          completedAt: null,
        },
        include: taskSummaryInclude,
      });
      changedEntities.tasks = [serializeTask(updated)];
      invalidatedViewKeys = invalidatedKeysForTask(task.projectId);
      break;
    }
    case "task.move": {
      const task = await getTaskOrThrow(context.workspaceId, envelope.payload.taskId);
      if (envelope.payload.projectId) {
        await getProjectOrThrow(context.workspaceId, envelope.payload.projectId);
      }
      if (envelope.payload.sectionId) {
        await getSectionOrThrow(context.workspaceId, envelope.payload.sectionId);
      }
      const updated = await prisma.task.update({
        where: { id: task.id },
        data: {
          projectId: envelope.payload.projectId ?? null,
          sectionId: envelope.payload.sectionId ?? null,
          parentTaskId: envelope.payload.parentTaskId ?? null,
          sortOrder: await nextTaskSortOrder({
            workspaceId: context.workspaceId,
            projectId: envelope.payload.projectId ?? null,
            sectionId: envelope.payload.sectionId ?? null,
            parentTaskId: envelope.payload.parentTaskId ?? null,
          }),
        },
        include: taskSummaryInclude,
      });
      changedEntities.tasks = [serializeTask(updated)];
      invalidatedViewKeys = [
        ...new Set([...invalidatedKeysForTask(task.projectId), ...invalidatedKeysForTask(updated.projectId)]),
      ];
      break;
    }
    case "task.reorder": {
      const task = await getTaskOrThrow(context.workspaceId, envelope.payload.taskId);
      const scope = {
        workspaceId: context.workspaceId,
        projectId: envelope.payload.projectId ?? task.projectId ?? null,
        sectionId: envelope.payload.sectionId ?? task.sectionId ?? null,
        parentTaskId: envelope.payload.parentTaskId ?? task.parentTaskId ?? null,
      };
      const siblings = await prisma.task.findMany({
        where: {
          workspaceId: scope.workspaceId,
          projectId: scope.projectId,
          sectionId: scope.sectionId,
          parentTaskId: scope.parentTaskId,
        },
        orderBy: { sortOrder: "asc" },
      });
      const orderedIds = buildReorderedIds(
        siblings.map((sibling) => sibling.id),
        task.id,
        envelope.payload.targetIndex,
      );
      await prisma.$transaction(
        orderedIds.map((id, index) =>
          prisma.task.update({
            where: { id },
            data: { sortOrder: index },
          }),
        ),
      );
      changedEntities.tasks = (
        await Promise.all(orderedIds.map((taskId) => serializeTaskById(context.workspaceId, taskId)))
      ).filter(Boolean) as NonNullable<SyncResponse["changedEntities"]["tasks"]>;
      authoritativeOrderingData = {
        scope: `tasks:${scope.projectId ?? "inbox"}:${scope.sectionId ?? "root"}:${scope.parentTaskId ?? "root"}`,
        ids: orderedIds,
      };
      invalidatedViewKeys = invalidatedKeysForTask(scope.projectId);
      break;
    }
    case "comment.create": {
      await getTaskOrThrow(context.workspaceId, envelope.payload.taskId);
      const comment = await prisma.comment.create({
        data: {
          workspaceId: context.workspaceId,
          taskId: envelope.payload.taskId,
          authorId: context.userId,
          body: envelope.payload.body,
        },
        include: {
          author: true,
        },
      });
      changedEntities.comments = [serializeComment(comment)];
      invalidatedViewKeys.push(`task:${envelope.payload.taskId}`);
      break;
    }
    case "label.create": {
      const label = await prisma.label.create({
        data: {
          workspaceId: context.workspaceId,
          name: envelope.payload.name,
          slug: slugify(envelope.payload.name),
          color: envelope.payload.color ?? "berry",
        },
        include: {
          _count: {
            select: {
              taskLabels: true,
            },
          },
        },
      });
      changedEntities.labels = [serializeLabel(label)];
      break;
    }
    case "label.update": {
      await getLabelOrThrow(context.workspaceId, envelope.payload.labelId);
      const label = await prisma.label.update({
        where: { id: envelope.payload.labelId },
        data: {
          name: envelope.payload.name ?? undefined,
          slug: envelope.payload.name ? slugify(envelope.payload.name) : undefined,
          color: envelope.payload.color ?? undefined,
        },
        include: {
          _count: {
            select: {
              taskLabels: true,
            },
          },
        },
      });
      changedEntities.labels = [serializeLabel(label)];
      break;
    }
    case "label.delete": {
      await getLabelOrThrow(context.workspaceId, envelope.payload.labelId);
      await prisma.label.delete({ where: { id: envelope.payload.labelId } });
      deletedIds.labels = [envelope.payload.labelId];
      break;
    }
    case "label.assign": {
      await getTaskOrThrow(context.workspaceId, envelope.payload.taskId);
      await getLabelOrThrow(context.workspaceId, envelope.payload.labelId);
      await prisma.taskLabel.upsert({
        where: {
          taskId_labelId: {
            taskId: envelope.payload.taskId,
            labelId: envelope.payload.labelId,
          },
        },
        update: {},
        create: {
          taskId: envelope.payload.taskId,
          labelId: envelope.payload.labelId,
        },
      });
      const serializedTask = await serializeTaskById(context.workspaceId, envelope.payload.taskId);
      const serializedLabel = await serializeLabelById(context.workspaceId, envelope.payload.labelId);
      changedEntities.tasks = serializedTask ? [serializedTask] : [];
      changedEntities.labels = serializedLabel ? [serializedLabel] : [];
      break;
    }
    case "label.unassign": {
      await prisma.taskLabel.deleteMany({
        where: {
          taskId: envelope.payload.taskId,
          labelId: envelope.payload.labelId,
        },
      });
      const serializedTask = await serializeTaskById(context.workspaceId, envelope.payload.taskId);
      const serializedLabel = await serializeLabelById(context.workspaceId, envelope.payload.labelId);
      changedEntities.tasks = serializedTask ? [serializedTask] : [];
      changedEntities.labels = serializedLabel ? [serializedLabel] : [];
      break;
    }
    case "task.setDueDate": {
      const updated = await prisma.task.update({
        where: { id: envelope.payload.taskId },
        data: { dueDate: parseDate(envelope.payload.dueDate) },
        include: taskSummaryInclude,
      });
      forbidCrossWorkspaceAccess(updated.workspaceId, context.workspaceId);
      changedEntities.tasks = [serializeTask(updated)];
      invalidatedViewKeys = invalidatedKeysForTask(updated.projectId);
      break;
    }
    case "task.setDeadline": {
      const updated = await prisma.task.update({
        where: { id: envelope.payload.taskId },
        data: { deadlineDate: parseDate(envelope.payload.deadlineDate) },
        include: taskSummaryInclude,
      });
      forbidCrossWorkspaceAccess(updated.workspaceId, context.workspaceId);
      changedEntities.tasks = [serializeTask(updated)];
      invalidatedViewKeys = invalidatedKeysForTask(updated.projectId);
      break;
    }
    case "task.setPriority": {
      const updated = await prisma.task.update({
        where: { id: envelope.payload.taskId },
        data: { priority: envelope.payload.priority },
        include: taskSummaryInclude,
      });
      forbidCrossWorkspaceAccess(updated.workspaceId, context.workspaceId);
      changedEntities.tasks = [serializeTask(updated)];
      invalidatedViewKeys = invalidatedKeysForTask(updated.projectId);
      break;
    }
    case "reminder.add": {
      const task = await getTaskOrThrow(context.workspaceId, envelope.payload.taskId);
      const reminder = await prisma.reminder.create({
        data: {
          workspaceId: context.workspaceId,
          taskId: task.id,
          remindAt: new Date(envelope.payload.remindAt),
          channel: envelope.payload.channel ?? "IN_APP",
        },
      });
      changedEntities.reminders = [serializeReminder(reminder)];
      invalidatedViewKeys = invalidatedKeysForTask(task.projectId);
      break;
    }
    case "reminder.update": {
      await getReminderOrThrow(context.workspaceId, envelope.payload.reminderId);
      const reminder = await prisma.reminder.update({
        where: { id: envelope.payload.reminderId },
        data: {
          remindAt: envelope.payload.remindAt ? new Date(envelope.payload.remindAt) : undefined,
          channel: envelope.payload.channel ?? undefined,
          acknowledgedAt:
            envelope.payload.acknowledgedAt !== undefined
              ? parseDate(envelope.payload.acknowledgedAt)
              : undefined,
        },
      });
      changedEntities.reminders = [serializeReminder(reminder)];
      break;
    }
    case "reminder.remove": {
      await getReminderOrThrow(context.workspaceId, envelope.payload.reminderId);
      await prisma.reminder.delete({ where: { id: envelope.payload.reminderId } });
      deletedIds.reminders = [envelope.payload.reminderId];
      break;
    }
    default: {
      const neverEnvelope: never = envelope;
      throw new AppError(400, "validation_error", `Unhandled command ${(neverEnvelope as SyncEnvelope).commandType}`);
    }
  }

  const updatedCounters = await buildCounters(context.workspaceId, context.userId);

  return {
    ok: true,
    commandType: envelope.commandType,
    clientRequestId: envelope.clientRequestId,
    changedEntities,
    deletedIds,
    updatedCounters,
    invalidatedViewKeys: [...new Set(invalidatedViewKeys)],
    authoritativeOrderingData,
  };
}
