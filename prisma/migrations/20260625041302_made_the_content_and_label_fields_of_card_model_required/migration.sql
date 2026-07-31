/*
  Warnings:

  - Made the column `content` on table `card` required. This step will fail if there are existing NULL values in that column.
  - Made the column `label` on table `card` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "card" ALTER COLUMN "content" SET NOT NULL,
ALTER COLUMN "label" SET NOT NULL;
