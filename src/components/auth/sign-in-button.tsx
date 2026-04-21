"use client";

import { GitBranch } from "lucide-react";
import { signIn } from "next-auth/react";

export function SignInButton() {
  return (
    <button
      type="button"
      onClick={() => signIn("github", { callbackUrl: "/app/inbox" })}
      className="inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-[var(--color-accent)] px-4 py-3 text-[14px] font-semibold text-white transition hover:brightness-95"
    >
      <GitBranch className="h-4 w-4" />
      Continue with GitHub
    </button>
  );
}
