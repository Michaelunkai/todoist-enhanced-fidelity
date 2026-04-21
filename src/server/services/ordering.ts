import { prisma } from "@/lib/prisma";

type Scope = {
  workspaceId: string;
  projectId?: string | null;
  sectionId?: string | null;
  parentTaskId?: string | null;
};

export async function nextTaskSortOrder(scope: Scope) {
  const task = await prisma.task.findFirst({
    where: {
      workspaceId: scope.workspaceId,
      projectId: scope.projectId ?? null,
      sectionId: scope.sectionId ?? null,
      parentTaskId: scope.parentTaskId ?? null,
    },
    orderBy: {
      sortOrder: "desc",
    },
    select: {
      sortOrder: true,
    },
  });

  return (task?.sortOrder ?? -1) + 1;
}

export function buildReorderedIds(ids: string[], movingId: string, targetIndex: number) {
  const withoutMoving = ids.filter((id) => id !== movingId);
  const boundedIndex = Math.max(0, Math.min(targetIndex, withoutMoving.length));
  withoutMoving.splice(boundedIndex, 0, movingId);
  return withoutMoving;
}
