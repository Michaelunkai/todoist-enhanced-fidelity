import { getAuthSession } from "../../../auth";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/server/errors";
import { ensurePersonalWorkspaceForUser, resolveCurrentWorkspace } from "@/server/auth/workspace";

const DEV_BYPASS_EMAIL = "demo@todoist-enhanced.local";

export interface AppSessionContext {
  userId: string;
  email: string | null;
  name: string | null;
  image: string | null;
  workspaceId: string;
}

async function resolveDevBypassUser() {
  const user = await prisma.user.upsert({
    where: { email: DEV_BYPASS_EMAIL },
    update: { name: "Demo User" },
    create: {
      email: DEV_BYPASS_EMAIL,
      name: "Demo User",
    },
  });

  await ensurePersonalWorkspaceForUser(user.id, user.name);
  return user;
}

export async function requireSession() {
  const session = await getAuthSession();

  if (session?.user?.id) {
    return session;
  }

  if (process.env.NODE_ENV !== "production" && process.env.DEV_AUTH_BYPASS === "1") {
    const devUser = await resolveDevBypassUser();
    return {
      user: {
        id: devUser.id,
        email: devUser.email,
        name: devUser.name,
        image: devUser.image,
      },
      expires: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    };
  }

  throw new AppError(401, "unauthorized", "You must sign in to continue.");
}

export async function requireWorkspace(): Promise<AppSessionContext> {
  const session = await requireSession();
  const workspace = await resolveCurrentWorkspace(session.user.id, session.user.name);

  return {
    userId: session.user.id,
    email: session.user.email ?? null,
    name: session.user.name ?? null,
    image: session.user.image ?? null,
    workspaceId: workspace.id,
  };
}
