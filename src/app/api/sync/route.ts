import { headers } from "next/headers";
import { checkRateLimit } from "@/lib/rate-limit";
import { requireWorkspace } from "@/server/auth/session";
import { toErrorResponse, AppError } from "@/server/errors";
import { syncEnvelopeSchema } from "@/server/sync/contracts";
import { executeSyncCommand } from "@/server/sync/execute-command";

export async function POST(request: Request) {
  try {
    const context = await requireWorkspace();
    const headerStore = await headers();
    const rateLimitKey =
      headerStore.get("x-forwarded-for") ?? `${context.userId}:${context.workspaceId}`;

    if (!checkRateLimit(rateLimitKey, 90, 60_000)) {
      throw new AppError(429, "rate_limited", "Too many sync requests.");
    }

    const payload = syncEnvelopeSchema.parse(await request.json());
    const result = await executeSyncCommand(context, payload);
    return Response.json(result);
  } catch (error) {
    return toErrorResponse(error);
  }
}
