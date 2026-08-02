"use server";

import prisma from "@/lib/prisma";

// Server action to delete a column
interface DeleteColumnInput {
  columnId: string;
}

export async function deleteColumnAction({ columnId }: DeleteColumnInput) {
  const column = await prisma.column.delete({
    where: {
      id: columnId,
    },
  });
  return column;
}

// Server action to update a column
interface UpdateColumnInput {
  columnId: string;
  name: string;
}

export async function updateColumnAction({
  columnId,
  name,
}: UpdateColumnInput) {
  const column = await prisma.column.update({
    where: {
      id: columnId,
    },
    data: {
      name: name,
    },
  });

  return column;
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
