import { z } from "zod";

const idSchema = z.string().min(1);
const nullableDateSchema = z.string().datetime().nullable();

const recurrenceSchema = z.object({
  cadence: z.enum(["daily", "weekly", "monthly"]),
  intervalValue: z.number().int().min(1).max(365).default(1),
});

const createProjectSchema = z.object({
  commandType: z.literal("project.create"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: z.object({
    name: z.string().min(1).max(80),
    color: z.string().min(1).max(32).optional(),
    isFavorite: z.boolean().optional(),
  }),
});

const updateProjectSchema = z.object({
  commandType: z.literal("project.update"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: z.object({
    projectId: idSchema,
    name: z.string().min(1).max(80).optional(),
    color: z.string().min(1).max(32).optional(),
    isArchived: z.boolean().optional(),
    isFavorite: z.boolean().optional(),
  }),
});

const deleteProjectSchema = z.object({
  commandType: z.literal("project.delete"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: z.object({
    projectId: idSchema,
  }),
});

const reorderProjectSchema = z.object({
  commandType: z.literal("project.reorder"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: z.object({
    projectId: idSchema,
    targetIndex: z.number().int().min(0),
  }),
});

const createSectionSchema = z.object({
  commandType: z.literal("section.create"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: z.object({
    projectId: idSchema,
    name: z.string().min(1).max(80),
  }),
});

const updateSectionSchema = z.object({
  commandType: z.literal("section.update"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: z.object({
    sectionId: idSchema,
    name: z.string().min(1).max(80).optional(),
    collapsed: z.boolean().optional(),
  }),
});

const deleteSectionSchema = z.object({
  commandType: z.literal("section.delete"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: z.object({
    sectionId: idSchema,
  }),
});

const reorderSectionSchema = z.object({
  commandType: z.literal("section.reorder"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: z.object({
    sectionId: idSchema,
    projectId: idSchema,
    targetIndex: z.number().int().min(0),
  }),
});

const baseTaskPayload = z.object({
  title: z.string().min(1).max(240),
  description: z.string().max(4000).optional(),
  projectId: idSchema.nullable().optional(),
  sectionId: idSchema.nullable().optional(),
  dueDate: nullableDateSchema.optional(),
  deadlineDate: nullableDateSchema.optional(),
  priority: z.number().int().min(1).max(4).optional(),
  locationText: z.string().max(240).nullable().optional(),
  recurrence: recurrenceSchema.nullable().optional(),
  labelIds: z.array(idSchema).optional(),
});

const createTaskSchema = z.object({
  commandType: z.literal("task.create"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: baseTaskPayload.extend({
    parentTaskId: idSchema.nullable().optional(),
  }),
});

const updateTaskSchema = z.object({
  commandType: z.literal("task.update"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: baseTaskPayload
    .partial()
    .extend({
      taskId: idSchema,
      status: z.enum(["ACTIVE", "COMPLETED", "ARCHIVED"]).optional(),
    }),
});

const deleteTaskSchema = z.object({
  commandType: z.literal("task.delete"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: z.object({
    taskId: idSchema,
  }),
});

const completeTaskSchema = z.object({
  commandType: z.literal("task.complete"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: z.object({
    taskId: idSchema,
  }),
});

const reopenTaskSchema = z.object({
  commandType: z.literal("task.reopen"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: z.object({
    taskId: idSchema,
  }),
});

const moveTaskSchema = z.object({
  commandType: z.literal("task.move"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: z.object({
    taskId: idSchema,
    projectId: idSchema.nullable().optional(),
    sectionId: idSchema.nullable().optional(),
    parentTaskId: idSchema.nullable().optional(),
  }),
});

const reorderTaskSchema = z.object({
  commandType: z.literal("task.reorder"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: z.object({
    taskId: idSchema,
    projectId: idSchema.nullable().optional(),
    sectionId: idSchema.nullable().optional(),
    parentTaskId: idSchema.nullable().optional(),
    targetIndex: z.number().int().min(0),
  }),
});

const createSubtaskSchema = z.object({
  commandType: z.literal("subtask.create"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: baseTaskPayload.extend({
    parentTaskId: idSchema,
  }),
});

const createCommentSchema = z.object({
  commandType: z.literal("comment.create"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: z.object({
    taskId: idSchema,
    body: z.string().min(1).max(4000),
  }),
});

const createLabelSchema = z.object({
  commandType: z.literal("label.create"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: z.object({
    name: z.string().min(1).max(80),
    color: z.string().min(1).max(32).optional(),
  }),
});

const updateLabelSchema = z.object({
  commandType: z.literal("label.update"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: z.object({
    labelId: idSchema,
    name: z.string().min(1).max(80).optional(),
    color: z.string().min(1).max(32).optional(),
  }),
});

const deleteLabelSchema = z.object({
  commandType: z.literal("label.delete"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: z.object({
    labelId: idSchema,
  }),
});

const assignLabelSchema = z.object({
  commandType: z.literal("label.assign"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: z.object({
    taskId: idSchema,
    labelId: idSchema,
  }),
});

const unassignLabelSchema = z.object({
  commandType: z.literal("label.unassign"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: z.object({
    taskId: idSchema,
    labelId: idSchema,
  }),
});

const setDueDateSchema = z.object({
  commandType: z.literal("task.setDueDate"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: z.object({
    taskId: idSchema,
    dueDate: nullableDateSchema,
  }),
});

const setDeadlineSchema = z.object({
  commandType: z.literal("task.setDeadline"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: z.object({
    taskId: idSchema,
    deadlineDate: nullableDateSchema,
  }),
});

const setPrioritySchema = z.object({
  commandType: z.literal("task.setPriority"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: z.object({
    taskId: idSchema,
    priority: z.number().int().min(1).max(4),
  }),
});

const addReminderSchema = z.object({
  commandType: z.literal("reminder.add"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: z.object({
    taskId: idSchema,
    remindAt: z.string().datetime(),
    channel: z.enum(["IN_APP", "EMAIL"]).optional(),
  }),
});

const updateReminderSchema = z.object({
  commandType: z.literal("reminder.update"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: z.object({
    reminderId: idSchema,
    remindAt: z.string().datetime().optional(),
    channel: z.enum(["IN_APP", "EMAIL"]).optional(),
    acknowledgedAt: nullableDateSchema.optional(),
  }),
});

const removeReminderSchema = z.object({
  commandType: z.literal("reminder.remove"),
  clientRequestId: idSchema,
  optimisticVersionToken: z.string().optional(),
  payload: z.object({
    reminderId: idSchema,
  }),
});

export const syncEnvelopeSchema = z.discriminatedUnion("commandType", [
  createProjectSchema,
  updateProjectSchema,
  deleteProjectSchema,
  reorderProjectSchema,
  createSectionSchema,
  updateSectionSchema,
  deleteSectionSchema,
  reorderSectionSchema,
  createTaskSchema,
  updateTaskSchema,
  deleteTaskSchema,
  completeTaskSchema,
  reopenTaskSchema,
  moveTaskSchema,
  reorderTaskSchema,
  createSubtaskSchema,
  createCommentSchema,
  createLabelSchema,
  updateLabelSchema,
  deleteLabelSchema,
  assignLabelSchema,
  unassignLabelSchema,
  setDueDateSchema,
  setDeadlineSchema,
  setPrioritySchema,
  addReminderSchema,
  updateReminderSchema,
  removeReminderSchema,
]);

export type SyncEnvelope = z.infer<typeof syncEnvelopeSchema>;
