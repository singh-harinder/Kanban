/*
  Warnings:

  - You are about to drop the column `status` on the `board` table. All the data in the column will be lost.
  - You are about to drop the column `label` on the `card` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "board" DROP COLUMN "status";

-- AlterTable
ALTER TABLE "card" DROP COLUMN "label",
ADD COLUMN     "status" "Status" NOT NULL DEFAULT 'IN_PROGRESS';
