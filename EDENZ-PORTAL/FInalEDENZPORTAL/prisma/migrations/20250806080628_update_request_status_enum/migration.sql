/*
  Warnings:

  - The `status` column on the `ApplicationRequest` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "public"."ApplicationRequestStatus" AS ENUM ('PENDING', 'STARTED', 'APPROVED');

-- AlterTable
ALTER TABLE "public"."ApplicationRequest" DROP COLUMN "status",
ADD COLUMN     "status" "public"."ApplicationRequestStatus" NOT NULL DEFAULT 'PENDING';
