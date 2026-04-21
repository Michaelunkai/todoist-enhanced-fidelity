import "dotenv/config";
import { addDays, addHours, startOfDay } from "date-fns";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, TaskStatus } from "@prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL must be configured before seeding.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "demo@todoist-enhanced.local" },
    update: { name: "Demo User" },
    create: {
      email: "demo@todoist-enhanced.local",
      name: "Demo User",
    },
  });

  const workspace = await prisma.workspace.upsert({
    where: { ownerId: user.id },
    update: { name: "Michael's Workspace" },
    create: {
      name: "Michael's Workspace",
      ownerId: user.id,
    },
  });

  const [personalProject, workProject, healthProject] = await Promise.all(
    ["Personal", "Work", "Health"].map((name, index) =>
      prisma.project.upsert({
        where: {
          workspaceId_slug: {
            workspaceId: workspace.id,
            slug: slugify(name),
          },
        },
        update: {
          name,
          sortOrder: index,
          color: ["berry", "charcoal", "olive"][index] ?? "charcoal",
        },
        create: {
          workspaceId: workspace.id,
          name,
          slug: slugify(name),
          sortOrder: index,
          color: ["berry", "charcoal", "olive"][index] ?? "charcoal",
          isFavorite: index < 2,
        },
      }),
    ),
  );

  const [planningSection, shippingSection] = await Promise.all([
    prisma.section.upsert({
      where: {
        id: `${workProject.id}-planning`,
      },
      update: {
        name: "Planning",
      },
      create: {
        id: `${workProject.id}-planning`,
        workspaceId: workspace.id,
        projectId: workProject.id,
        name: "Planning",
        sortOrder: 0,
      },
    }),
    prisma.section.upsert({
      where: {
        id: `${workProject.id}-shipping`,
      },
      update: {
        name: "Shipping",
      },
      create: {
        id: `${workProject.id}-shipping`,
        workspaceId: workspace.id,
        projectId: workProject.id,
        name: "Shipping",
        sortOrder: 1,
      },
    }),
  ]);

  const [focusLabel, errandLabel, deepWorkLabel] = await Promise.all(
    ["Focus", "Errand", "Deep Work"].map((name) =>
      prisma.label.upsert({
        where: {
          workspaceId_slug: {
            workspaceId: workspace.id,
            slug: slugify(name),
          },
        },
        update: { name },
        create: {
          workspaceId: workspace.id,
          name,
          slug: slugify(name),
          color:
            name === "Focus" ? "berry" : name === "Errand" ? "mustard" : "charcoal",
        },
      }),
    ),
  );

  const today = startOfDay(new Date());

  const inboxTask = await prisma.task.upsert({
    where: { id: "seed-inbox-task" },
    update: {
      title: "Draft the parity matrix",
      description: "Translate the product forensics into a launch-tier checklist.",
      dueDate: today,
      deadlineDate: addDays(today, 1),
      status: TaskStatus.ACTIVE,
      workspaceId: workspace.id,
    },
    create: {
      id: "seed-inbox-task",
      workspaceId: workspace.id,
      title: "Draft the parity matrix",
      description: "Translate the product forensics into a launch-tier checklist.",
      sortOrder: 0,
      dueDate: today,
      deadlineDate: addDays(today, 1),
      priority: 2,
      status: TaskStatus.ACTIVE,
    },
  });

  const projectTask = await prisma.task.upsert({
    where: { id: "seed-project-task" },
    update: {
      workspaceId: workspace.id,
      projectId: workProject.id,
      sectionId: shippingSection.id,
      title: "Ship the sync route",
      description: "Complete validation, mutation dispatch, and response invalidation keys.",
      dueDate: addDays(today, 2),
      priority: 1,
    },
    create: {
      id: "seed-project-task",
      workspaceId: workspace.id,
      projectId: workProject.id,
      sectionId: shippingSection.id,
      title: "Ship the sync route",
      description: "Complete validation, mutation dispatch, and response invalidation keys.",
      sortOrder: 0,
      dueDate: addDays(today, 2),
      priority: 1,
    },
  });

  const recurringTask = await prisma.task.upsert({
    where: { id: "seed-recurring-task" },
    update: {
      workspaceId: workspace.id,
      projectId: healthProject.id,
      title: "Daily walk",
      description: "Keep the recurring engine honest with a real example.",
      dueDate: addDays(today, 1),
      priority: 3,
    },
    create: {
      id: "seed-recurring-task",
      workspaceId: workspace.id,
      projectId: healthProject.id,
      title: "Daily walk",
      description: "Keep the recurring engine honest with a real example.",
      sortOrder: 0,
      dueDate: addDays(today, 1),
      priority: 3,
    },
  });

  await prisma.task.upsert({
    where: { id: "seed-subtask" },
    update: {
      workspaceId: workspace.id,
      projectId: workProject.id,
      sectionId: planningSection.id,
      parentTaskId: projectTask.id,
      title: "Confirm payload schema coverage",
      description: "Ensure every v1 command has a matching parser branch.",
    },
    create: {
      id: "seed-subtask",
      workspaceId: workspace.id,
      projectId: workProject.id,
      sectionId: planningSection.id,
      parentTaskId: projectTask.id,
      title: "Confirm payload schema coverage",
      description: "Ensure every v1 command has a matching parser branch.",
      sortOrder: 0,
      priority: 2,
    },
  });

  await prisma.taskRecurrence.upsert({
    where: { taskId: recurringTask.id },
    update: {
      cadence: "daily",
      intervalValue: 1,
      nextDueDate: addDays(today, 2),
    },
    create: {
      taskId: recurringTask.id,
      cadence: "daily",
      intervalValue: 1,
      nextDueDate: addDays(today, 2),
    },
  });

  await prisma.taskLabel.upsert({
    where: {
      taskId_labelId: {
        taskId: inboxTask.id,
        labelId: focusLabel.id,
      },
    },
    update: {},
    create: {
      taskId: inboxTask.id,
      labelId: focusLabel.id,
    },
  });

  await prisma.taskLabel.upsert({
    where: {
      taskId_labelId: {
        taskId: projectTask.id,
        labelId: deepWorkLabel.id,
      },
    },
    update: {},
    create: {
      taskId: projectTask.id,
      labelId: deepWorkLabel.id,
    },
  });

  await prisma.taskLabel.upsert({
    where: {
      taskId_labelId: {
        taskId: recurringTask.id,
        labelId: errandLabel.id,
      },
    },
    update: {},
    create: {
      taskId: recurringTask.id,
      labelId: errandLabel.id,
    },
  });

  await prisma.comment.upsert({
    where: { id: "seed-comment" },
    update: {
      body: "Task detail should keep the metadata rail visible while editing.",
    },
    create: {
      id: "seed-comment",
      workspaceId: workspace.id,
      taskId: projectTask.id,
      authorId: user.id,
      body: "Task detail should keep the metadata rail visible while editing.",
    },
  });

  await prisma.reminder.upsert({
    where: { id: "seed-reminder" },
    update: {
      workspaceId: workspace.id,
      taskId: projectTask.id,
      remindAt: addHours(addDays(today, 1), 9),
    },
    create: {
      id: "seed-reminder",
      workspaceId: workspace.id,
      taskId: projectTask.id,
      remindAt: addHours(addDays(today, 1), 9),
    },
  });

  await prisma.viewPreference.upsert({
    where: {
      userId_workspaceId_viewKey: {
        userId: user.id,
        workspaceId: workspace.id,
        viewKey: "shell",
      },
    },
    update: {},
    create: {
      userId: user.id,
      workspaceId: workspace.id,
      viewKey: "shell",
      compactMode: true,
      sidebarCollapsed: false,
    },
  });

  await prisma.task.updateMany({
    where: {
      workspaceId: workspace.id,
      projectId: personalProject.id,
      status: TaskStatus.COMPLETED,
    },
    data: {
      status: TaskStatus.ACTIVE,
      completedAt: null,
    },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
