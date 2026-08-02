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

// Action to delete a board
interface DeleteBoardActionParams {
  boardId: string;
}

export async function deleteBoardAction({ boardId }: DeleteBoardActionParams) {
  const deletedBoard = await prisma.board.delete({
    where: { id: boardId },
  });

  return deletedBoard;
}

// Action to create a board
interface CreateBoardActionParams {
  name: string;
  createdById: string;
}

export async function createBoardAction({
  name,
  createdById,
}: CreateBoardActionParams) {
  const newBoard = await prisma.board.create({
    data: {
      name: name,
      createdById: createdById,
    },
  });
  return newBoard;
}

// Action to update a board
interface UpdateBoardActionParams {
  boardId: string;
  name: string;
}

export async function updateBoardAction({
  boardId,
  name,
}: UpdateBoardActionParams) {
  const updatedBoard = await prisma.board.update({
    where: { id: boardId },
    data: {
      name: name,
    },
  });
  return updatedBoard;
}
