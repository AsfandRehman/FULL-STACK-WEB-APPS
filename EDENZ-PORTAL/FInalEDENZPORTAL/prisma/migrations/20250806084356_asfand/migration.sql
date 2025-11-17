/*
  Warnings:

  - You are about to drop the column `studentId` on the `Education` table. All the data in the column will be lost.
  - The `status` column on the `StudentProfile` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the column `studentId` on the `TestScore` table. All the data in the column will be lost.
  - You are about to drop the `Application` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ApplicationRequest` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Country` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `DocumentUpload` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Program` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `University` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `profileId` to the `Education` table without a default value. This is not possible if the table is not empty.
  - Added the required column `profileId` to the `TestScore` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "public"."StudentProfileStatus" AS ENUM ('ONBOARDED', 'PROFILE_IN_PROGRESS', 'PROFILE_COMPLETED');

-- CreateEnum
CREATE TYPE "public"."StudyApplicationStatus" AS ENUM ('REQUESTED', 'IN_PROGRESS', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "public"."VisaApplicationStatus" AS ENUM ('REQUESTED', 'IN_PROGRESS', 'APPROVED', 'REJECTED');

-- DropForeignKey
ALTER TABLE "public"."Application" DROP CONSTRAINT "Application_userId_fkey";

-- DropForeignKey
ALTER TABLE "public"."ApplicationRequest" DROP CONSTRAINT "ApplicationRequest_userId_fkey";

-- DropForeignKey
ALTER TABLE "public"."DocumentUpload" DROP CONSTRAINT "DocumentUpload_userId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Education" DROP CONSTRAINT "Education_studentId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Program" DROP CONSTRAINT "Program_universityId_fkey";

-- DropForeignKey
ALTER TABLE "public"."TestScore" DROP CONSTRAINT "TestScore_studentId_fkey";

-- DropForeignKey
ALTER TABLE "public"."University" DROP CONSTRAINT "University_countryId_fkey";

-- AlterTable
ALTER TABLE "public"."Education" DROP COLUMN "studentId",
ADD COLUMN     "profileId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "public"."StudentProfile" DROP COLUMN "status",
ADD COLUMN     "status" "public"."StudentProfileStatus" NOT NULL DEFAULT 'ONBOARDED';

-- AlterTable
ALTER TABLE "public"."TestScore" DROP COLUMN "studentId",
ADD COLUMN     "profileId" INTEGER NOT NULL;

-- DropTable
DROP TABLE "public"."Application";

-- DropTable
DROP TABLE "public"."ApplicationRequest";

-- DropTable
DROP TABLE "public"."Country";

-- DropTable
DROP TABLE "public"."DocumentUpload";

-- DropTable
DROP TABLE "public"."Program";

-- DropTable
DROP TABLE "public"."University";

-- DropEnum
DROP TYPE "public"."ApplicationRequestStatus";

-- DropEnum
DROP TYPE "public"."StudentApplicationStatus";

-- DropEnum
DROP TYPE "public"."StudentStatus";

-- DropEnum
DROP TYPE "public"."VisaStatus";

-- CreateTable
CREATE TABLE "public"."StudyApplication" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "country" TEXT NOT NULL,
    "university" TEXT NOT NULL,
    "program" TEXT NOT NULL,
    "intake" TEXT NOT NULL,
    "sop" TEXT,
    "status" "public"."StudyApplicationStatus" NOT NULL DEFAULT 'REQUESTED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StudyApplication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."VisaApplication" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "passportId" TEXT,
    "country" TEXT NOT NULL,
    "reason" TEXT,
    "status" "public"."VisaApplicationStatus" NOT NULL DEFAULT 'REQUESTED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VisaApplication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Document" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "filename" TEXT NOT NULL,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Document_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."StudyApplication" ADD CONSTRAINT "StudyApplication_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."VisaApplication" ADD CONSTRAINT "VisaApplication_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Document" ADD CONSTRAINT "Document_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Education" ADD CONSTRAINT "Education_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "public"."StudentProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."TestScore" ADD CONSTRAINT "TestScore_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "public"."StudentProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
