"use server";

import { Card } from "@/generated/prisma";
import prisma from "@/lib/prisma";

// Server action to update the card
interface UpdateCardInput extends Pick<Card, "title" | "content"> {
  cardId: string;
  assignedUserIds: string[];
}

export async function updateCardAction({
  cardId,
  title,
  content,
  assignedUserIds,
}: UpdateCardInput) {
  const card = await prisma.card.update({
    where: { id: cardId },
    data: {
      title,
      content,
      assignedTo: {
        deleteMany: {},
        create: assignedUserIds.map((userId) => ({ userId })),
      },
    },
    include: {
      assignedTo: {
        include: { user: true },
      },
    },
  });

  return card;
}

// Server action to update the card column

interface UpdateCardColumnInput {
  cardId: string;
  newColumnId: string;
}

export async function updateCardColumnAction({
  cardId,
  newColumnId,
}: UpdateCardColumnInput) {
  const card = await prisma.card.update({
    where: { id: cardId },
    data: {
      columnId: newColumnId,
    },
  });

  return card;
}

// Server action to create a card
interface CreateCardInput {
  title: string;
  columnId: string;
}

export async function createCardAction({ title, columnId }: CreateCardInput) {
  const card = await prisma.card.create({
    data: {
      title: title,
      columnId: columnId,
    },
  });
  return card;
}

// Server action to delete a card
interface DeleteCardInput {
  cardId: string;
}

export async function deleteCardAction({ cardId }: DeleteCardInput) {
  const card = await prisma.card.delete({
    where: { id: cardId },
  });
  return card;
}
