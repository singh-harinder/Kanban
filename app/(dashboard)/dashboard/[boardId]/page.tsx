import prisma from "@/lib/prisma";
import SingleBoard from "../../_components/SingleBoard";
import { getBoardAction } from "@/app/actions/board";

interface Props {
  params: Promise<{ boardId: string }>;
}

export default async function SingleBoardPage({ params }: Props) {
  const boardId = await params;

  const [board, users] = await Promise.all([
    getBoardAction(boardId.boardId),
    prisma.user.findMany(),
  ]);

  return (
    <div>
      <SingleBoard
        initialBoard={board}
        users={users}
        boardId={boardId.boardId}
      />
    </div>
  );
}
