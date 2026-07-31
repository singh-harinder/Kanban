import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return null;
  }

  const boardsData = await prisma.user.findUnique({
    where: {
      id: session?.user.id,
    },
    select: {
      displayUsername: true,
      board: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 lg:p-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
          Welcome back, {boardsData?.displayUsername || "Unable to fetch name"}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          You have tasks remaining across {boardsData?.board.length} boards.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {boardsData?.board.map((board) => (
          <Link href={`/dashboard/${board.id}`} key={board.id}>
            <div className="flex aspect-square flex-col justify-between rounded-2xl border border-gray-300 bg-white p-5 shadow-[0_2px_10px_rgba(0,0,0,0.12)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(0,0,0,0.16)]">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                  {board.name}
                </p>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100"></div>
              </div>
            </div>
          </Link>
        ))}

        {/* Create new board */}
        <Link
          href="/dashboard/boards/new"
          className="flex aspect-square flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-gray-300 bg-transparent p-5 transition-all duration-200 hover:border-gray-400 hover:bg-gray-50"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-2xl text-gray-500">
            +
          </span>
          <span className="text-center">
            <p className="font-bold text-gray-900">Create New Board</p>
            <p className="mt-0.5 text-sm text-gray-500">
              Start from a template or scratch
            </p>
          </span>
        </Link>
      </div>
    </div>
  );
}
