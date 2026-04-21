import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { AppError } from "@/server/errors";

export async function ensurePersonalWorkspaceForUser(
  userId: string,
  userName?: string | null,
) {
  const workspace = await prisma.workspace.upsert({
    where: { ownerId: userId },
    update: {},
    create: {
      ownerId: userId,
      name: userName ? `${userName}'s Workspace` : "My Workspace",
    },
  });

  const projectCount = await prisma.project.count({
    where: { workspaceId: workspace.id },
  });

  if (projectCount === 0) {
    await prisma.project.createMany({
      data: [
        {
          workspaceId: workspace.id,
          name: "Personal",
          slug: slugify("Personal"),
          sortOrder: 0,
          color: "berry",
          isFavorite: true,
        },
        {
          workspaceId: workspace.id,
          name: "Work",
          slug: slugify("Work"),
          sortOrder: 1,
          color: "charcoal",
          isFavorite: true,
        },
      ],
    });
  }

  return workspace;
}

export async function resolveCurrentWorkspace(userId: string, userName?: string | null) {
  const workspace = await ensurePersonalWorkspaceForUser(userId, userName);
  return workspace;
}

export function forbidCrossWorkspaceAccess(
  entityWorkspaceId: string,
  workspaceId: string,
) {
  if (entityWorkspaceId !== workspaceId) {
    throw new AppError(403, "forbidden", "Cross-workspace access is not allowed.");
  }
}
