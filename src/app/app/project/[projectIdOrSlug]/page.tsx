import { requireWorkspace } from "@/server/auth/session";
import { getViewQuery } from "@/server/queries/views";
import { ViewPage } from "@/components/views/view-page";

interface ProjectPageProps {
  params: Promise<{
    projectIdOrSlug: string;
  }>;
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const context = await requireWorkspace();
  const { projectIdOrSlug } = await params;
  const payload = await getViewQuery({
    workspaceId: context.workspaceId,
    viewKey: "project",
    projectIdOrSlug,
  });

  return <ViewPage payload={payload} projectId={payload.viewKey.split(":")[1] ?? null} />;
}
