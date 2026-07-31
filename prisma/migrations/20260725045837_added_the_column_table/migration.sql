/*
  Warnings:

  - You are about to drop the column `boardId` on the `card` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "card" DROP CONSTRAINT "card_boardId_fkey";

-- DropIndex
DROP INDEX "card_boardId_idx";

-- AlterTable
ALTER TABLE "card" DROP COLUMN "boardId",
ADD COLUMN     "columnId" UUID;

-- CreateTable
CREATE TABLE "column" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "boardId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" UUID,
    "lastUpdated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "column_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "column_boardId_idx" ON "column"("boardId");

-- CreateIndex
CREATE INDEX "card_columnId_idx" ON "card"("columnId");

-- AddForeignKey
ALTER TABLE "column" ADD CONSTRAINT "column_boardId_fkey" FOREIGN KEY ("boardId") REFERENCES "board"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "column" ADD CONSTRAINT "column_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "card" ADD CONSTRAINT "card_columnId_fkey" FOREIGN KEY ("columnId") REFERENCES "column"("id") ON DELETE CASCADE ON UPDATE CASCADE;
