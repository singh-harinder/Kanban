import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import NewBoardForm from "./NewBoardForm";

export default async function NewBoardPage() {
  // fetch the user, if no user redirect to login page
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="mx-auto max-w-md p-6">
      <h1 className="mb-4 text-2xl font-bold text-gray-900">
        Create a new board
      </h1>
      <NewBoardForm userId={session.user.id} />
    </div>
  );
}
