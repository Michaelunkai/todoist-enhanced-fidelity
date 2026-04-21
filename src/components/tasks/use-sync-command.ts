"use client";

import { startTransition, useState } from "react";
import { useRouter } from "next/navigation";

export function useSyncCommand() {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function execute(command: unknown) {
    setIsPending(true);
    setError(null);

    try {
      const response = await fetch("/api/sync", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(command),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload?.error?.message ?? "Sync request failed.");
      }

      startTransition(() => {
        router.refresh();
      });

      return payload;
    } catch (caughtError) {
      const message =
        caughtError instanceof Error ? caughtError.message : "Sync request failed.";
      setError(message);
      throw caughtError;
    } finally {
      setIsPending(false);
    }
  }

  return {
    error,
    execute,
    isPending,
  };
}
