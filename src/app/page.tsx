import { redirect } from "next/navigation";
import { getAuthSession } from "../../auth";

export default async function HomePage() {
  const session = await getAuthSession();

  if (session?.user?.id || process.env.DEV_AUTH_BYPASS === "1") {
    redirect("/app/inbox");
  }

  redirect("/login");
}
