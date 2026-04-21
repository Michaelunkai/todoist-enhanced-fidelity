import { requireWorkspace } from "@/server/auth/session";
import { getViewQuery } from "@/server/queries/views";
import { ViewPage } from "@/components/views/view-page";

export default async function FiltersLabelsPage() {
  const context = await requireWorkspace();
  const payload = await getViewQuery({
    workspaceId: context.workspaceId,
    viewKey: "filters-labels",
  });

  return <ViewPage payload={payload} />;
}
