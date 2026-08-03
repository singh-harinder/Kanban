import { Prisma } from "@/generated/prisma";
import prisma from "@/lib/prisma";

// Server action to return the cards or boards searched by the user.
interface SearchNavbarActionProps {
  searchTerm: string;
  userId: string;
}

export async function searchNavbarAction({
  searchTerm,
  userId,
}: SearchNavbarActionProps) {
  // if user hasn't typed anything, return empty arrays for boards and cards
  if (!searchTerm.trim()) {
    return { boards: [], cards: [] };
  }

  // Boards the user has access to or has cards assigned to them
  const searchResult = await prisma.board.findMany({
    where: {
      OR: [
        {
          createdById: userId,
        },
        {
          columns: {
            some: {
              cards: {
                some: {
                  assignedTo: {
                    some: {
                      userId: userId,
                    },
                  },
                },
              },
            },
          },
        },
      ],
    },
    select: {
      id: true,
    },
  });

  const boardIds = searchResult.map((b) => b.id);

  const [boards, cards] = await Promise.all([
    prisma.board.findMany({
      where: {
        id: {
          in: boardIds,
        },
        name: {
          contains: searchTerm,
          mode: "insensitive",
        },
      },
      select: {
        id: true,
        name: true,
      },
      take: 5,
    }),
    prisma.card.findMany({
      where: {
        column: {
          boardId: {
            in: boardIds,
          },
        },
        title: {
          contains: searchTerm,
          mode: "insensitive",
        },
      },
      select: {
        id: true,
        title: true,
        column: {
          select: {
            boardId: true,
            board: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      take: 5,
    }),
  ]);

  return { boards, cards };
}
