import { redirect } from "next/navigation";
import { AppError } from "@/server/errors";
import { requireWorkspace } from "@/server/auth/session";
import { getBootstrapShellQuery } from "@/server/queries/bootstrap";
import { AppShellClient } from "@/components/shell/app-shell-client";

async function getBootstrapOrRedirect() {
  try {
    const context = await requireWorkspace();
    return await getBootstrapShellQuery(context);
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 401) {
      redirect("/login");
    }

    throw error;
  }
}

export default async function AuthenticatedLayout({
  children,
  modal,
}: Readonly<{
  children: React.ReactNode;
  modal: React.ReactNode;
}>) {
  const bootstrap = await getBootstrapOrRedirect();

  return (
    <AppShellClient bootstrap={bootstrap}>
      {children}
      {modal}
    </AppShellClient>
  );
}
