import { GitBranch, LockKeyhole } from "lucide-react";
import { SignInButton } from "@/components/auth/sign-in-button";

export default function LoginPage() {
  const githubConfigured = Boolean(
    process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET,
  );

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="grid w-full max-w-5xl gap-10 rounded-[28px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-panel)] md:grid-cols-[1.1fr_0.9fr] md:p-10">
        <section className="flex flex-col justify-between rounded-[24px] bg-[linear-gradient(135deg,#fff7f3,transparent_62%)] p-8">
          <div className="space-y-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-subtle)]">
              Todoist Enhanced Fidelity
            </p>
            <h1 className="max-w-md text-[32px] font-semibold leading-[1.05] text-[var(--color-ink)]">
              Dense task management, shaped to the rhythm of Todoist.
            </h1>
            <p className="max-w-lg text-[15px] leading-7 text-[var(--color-muted)]">
              The application shell is tuned for compact lists, route-backed task detail,
              and a sync-oriented backend instead of disconnected one-off forms.
            </p>
          </div>

          <div className="grid gap-3 pt-10 text-[13px] text-[var(--color-muted)]">
            <div className="flex items-center gap-3 rounded-2xl border border-[var(--color-border)] bg-white/70 px-4 py-3">
              <GitBranch className="h-4 w-4 text-[var(--color-accent)]" />
              GitHub OAuth in production, Prisma-backed sessions underneath.
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-[var(--color-border)] bg-white/70 px-4 py-3">
              <LockKeyhole className="h-4 w-4 text-[var(--color-accent)]" />
              Local development can use `DEV_AUTH_BYPASS=1` to exercise the app shell safely.
            </div>
          </div>
        </section>

        <section className="flex flex-col justify-center gap-6 px-2 py-4 md:px-8">
          <div className="space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-subtle)]">
              Sign in
            </p>
            <h2 className="text-[24px] font-semibold text-[var(--color-ink)]">
              Continue into the workspace
            </h2>
            <p className="text-[14px] leading-7 text-[var(--color-muted)]">
              Use GitHub when credentials are configured. If you are only verifying the local
              implementation, enable the documented development bypass and go straight to
              `/app/inbox`.
            </p>
          </div>

          {githubConfigured ? (
            <SignInButton />
          ) : (
            <div className="rounded-2xl border border-dashed border-[var(--color-border-strong)] bg-[var(--color-app-bg)] px-4 py-4 text-[13px] leading-6 text-[var(--color-muted)]">
              GitHub OAuth is not configured yet. Add `AUTH_GITHUB_ID`,
              `AUTH_GITHUB_SECRET`, and `AUTH_SECRET` in `.env`, or use
              `DEV_AUTH_BYPASS=1` for local implementation verification.
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
