"use server";

import prisma from "@/lib/prisma";

export async function getBoardAction(boardId: string) {
  const board = await prisma.board.findUnique({
    where: { id: boardId },
    include: {
      columns: {
        include: {
          cards: {
            include: {
              assignedTo: {
                include: { user: true },
              },
            },
          },
        },
      },
    },
  });

  return board;
}
