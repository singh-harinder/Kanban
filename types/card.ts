import { Prisma } from "@/generated/prisma";

export type CardWithAssignee = Prisma.CardGetPayload<{
  include: {
    assignedTo: {
      include: {
        user: true;
      };
    };
  };
}>;
