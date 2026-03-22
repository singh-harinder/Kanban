import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Check if the user is authenticated before rendering the auth layout. This check is made against the db. If the user is logged in then redirect to the dashboard page
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session) {
    return redirect("/dashboard");
  }

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-100 px-4 py-12">
      {children}
    </div>
  );
}
