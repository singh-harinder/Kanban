/*
  Warnings:

  - You are about to drop the column `status` on the `card` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "card" DROP COLUMN "status";

-- DropEnum
DROP TYPE "Status";
