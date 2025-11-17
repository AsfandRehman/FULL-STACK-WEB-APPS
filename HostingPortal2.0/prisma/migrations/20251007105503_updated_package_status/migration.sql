/*
  Warnings:

  - The values [NOT_COMPLETED] on the enum `PackageStatus` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "public"."PackageStatus_new" AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'UNDER_REVIEW', 'SENT_TO_CLIENT', 'COMPLETED');
ALTER TABLE "public"."ClientPackageAssignment" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "public"."ClientPackageAssignment" ALTER COLUMN "status" TYPE "public"."PackageStatus_new" USING ("status"::text::"public"."PackageStatus_new");
ALTER TYPE "public"."PackageStatus" RENAME TO "PackageStatus_old";
ALTER TYPE "public"."PackageStatus_new" RENAME TO "PackageStatus";
DROP TYPE "public"."PackageStatus_old";
ALTER TABLE "public"."ClientPackageAssignment" ALTER COLUMN "status" SET DEFAULT 'IN_PROGRESS';
COMMIT;
