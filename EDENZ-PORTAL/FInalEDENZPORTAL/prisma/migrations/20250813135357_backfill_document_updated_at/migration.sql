/*
  Warnings:

  - You are about to drop the column `uploadedAt` on the `Document` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "public"."DocumentStatus" AS ENUM ('REQUIRED', 'PROVIDED', 'VERIFIED');

-- AlterTable
ALTER TABLE "public"."Document" DROP COLUMN "uploadedAt",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "lastUpdatedBy" "public"."Role",
ADD COLUMN     "status" "public"."DocumentStatus" NOT NULL DEFAULT 'REQUIRED',
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
