import { auth } from "@/lib/auth";
import KanbanNavbar from "./_components/KanbanNavbar";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Check if the user is authenticated before rendering the dashboard layout. This check is made against the db
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  return (
    <div>
      <KanbanNavbar />
      <main>{children}</main>
    </div>
  );
}
