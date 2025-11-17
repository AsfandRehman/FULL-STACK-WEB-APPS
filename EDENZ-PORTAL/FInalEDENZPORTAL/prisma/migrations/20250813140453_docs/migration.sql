/*
  Warnings:

  - You are about to drop the column `createdAt` on the `Document` table. All the data in the column will be lost.
  - You are about to drop the column `lastUpdatedBy` on the `Document` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `Document` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `Document` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."Document" DROP COLUMN "createdAt",
DROP COLUMN "lastUpdatedBy",
DROP COLUMN "status",
DROP COLUMN "updatedAt",
ADD COLUMN     "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- DropEnum
DROP TYPE "public"."DocumentStatus";
