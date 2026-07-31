import prisma from "@/lib/prisma";
import SingleBoard from "../../_components/SingleBoard";

interface Props {
  params: Promise<{ boardId: string }>;
}

export default async function SingleBoardPage({ params }: Props) {
  const boardId = await params;

  const board = await prisma.board.findUnique({
    where: {
      id: boardId.boardId,
    },
    include: {
      columns: {
        include: {
          cards: {
            include: {
              assignedTo: {
                include: {
                  user: true,
                },
              },
            },
          },
        },
      },
    },
  });

  return (
    <div>
      <SingleBoard board={board} />
    </div>
  );
}
