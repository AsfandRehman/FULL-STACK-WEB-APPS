/*
  Warnings:

  - The `status` column on the `Application` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "public"."StudentStatus" AS ENUM ('NOT_STARTED', 'PROFILE_COMPLETED', 'PROFILE_APPROVED', 'APPLICATION_APPROVED', 'VISA_APPROVED');

-- CreateEnum
CREATE TYPE "public"."StudentApplicationStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "public"."VisaStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- AlterTable
ALTER TABLE "public"."Application" ADD COLUMN     "visaStatus" "public"."VisaStatus" NOT NULL DEFAULT 'PENDING',
DROP COLUMN "status",
ADD COLUMN     "status" "public"."StudentApplicationStatus" NOT NULL DEFAULT 'DRAFT';

-- AlterTable
ALTER TABLE "public"."StudentProfile" ADD COLUMN     "status" "public"."StudentStatus" NOT NULL DEFAULT 'NOT_STARTED',
ADD COLUMN     "statusUpdatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
