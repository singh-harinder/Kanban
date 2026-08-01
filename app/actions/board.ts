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

// Action to create a new column in the board

interface CreateColumnInput {
  boardId: string;
  name: string;
}

export async function createColumnAction({ boardId, name }: CreateColumnInput) {
  const column = await prisma.column.create({
    data: {
      name: name,
      boardId: boardId,
    },
  });
  return column;
}
