/*
  Warnings:

  - You are about to drop the column `userId` on the `column` table. All the data in the column will be lost.
  - Made the column `columnId` on table `card` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "column" DROP CONSTRAINT "column_userId_fkey";

-- AlterTable
ALTER TABLE "card" ALTER COLUMN "columnId" SET NOT NULL;

-- AlterTable
ALTER TABLE "column" DROP COLUMN "userId";
