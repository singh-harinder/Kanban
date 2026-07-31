import { Prisma } from "@/generated/prisma";

export type BoardWithCards = Prisma.BoardGetPayload<{
  include: {
    columns: {
      include: {
        cards: {
          include: {
            assignedTo: {
              include: {
                user: true;
              };
            };
          };
        };
      };
    };
  };
}>;

export type BoardColumn = BoardWithCards["columns"][number];
export type CardWithAssignee = BoardColumn["cards"][number];
export type CardAssignee = CardWithAssignee["assignedTo"][number];
export type BoardUser = CardAssignee["user"];
