/*
  Warnings:

  - You are about to drop the `_CardToUser` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "_CardToUser" DROP CONSTRAINT "_CardToUser_A_fkey";

-- DropForeignKey
ALTER TABLE "_CardToUser" DROP CONSTRAINT "_CardToUser_B_fkey";

-- DropTable
DROP TABLE "_CardToUser";

-- CreateTable
CREATE TABLE "card_assignee" (
    "cardId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "card_assignee_pkey" PRIMARY KEY ("cardId","userId")
);

-- CreateIndex
CREATE INDEX "card_assignee_userId_idx" ON "card_assignee"("userId");

-- AddForeignKey
ALTER TABLE "card_assignee" ADD CONSTRAINT "card_assignee_cardId_fkey" FOREIGN KEY ("cardId") REFERENCES "card"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "card_assignee" ADD CONSTRAINT "card_assignee_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
