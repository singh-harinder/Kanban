import prisma from "@/lib/prisma";
import SingleBoard from "../../_components/SingleBoard";

interface Props {
  params: Promise<{ boardId: string }>;
}

export default async function SingleBoardPage({ params }: Props) {
  const boardId = await params;

  const [board, users] = await Promise.all([
    prisma.board.findUnique({
      where: { id: boardId.boardId },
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
    }),
    prisma.user.findMany(),
  ]);

  return (
    <div>
      <SingleBoard board={board} users={users} />
    </div>
  );
}
