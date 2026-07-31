/*
  Warnings:

  - You are about to drop the column `assignedToId` on the `card` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "card" DROP CONSTRAINT "card_assignedToId_fkey";

-- AlterTable
ALTER TABLE "card" DROP COLUMN "assignedToId";

-- CreateTable
CREATE TABLE "_CardToUser" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_CardToUser_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_CardToUser_B_index" ON "_CardToUser"("B");

-- AddForeignKey
ALTER TABLE "_CardToUser" ADD CONSTRAINT "_CardToUser_A_fkey" FOREIGN KEY ("A") REFERENCES "card"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CardToUser" ADD CONSTRAINT "_CardToUser_B_fkey" FOREIGN KEY ("B") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
