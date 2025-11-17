-- CreateEnum
CREATE TYPE "public"."AuditAction" AS ENUM ('STAFF_LOGIN', 'STUDENT_REGISTERED', 'STAFF_REGISTERED_STUDENT', 'PROFILE_UPDATED', 'PROFILE_STATUS_CHANGED', 'STUDY_APP_REQUESTED', 'STUDY_APP_STATUS_CHANGED', 'VISA_REQUESTED', 'VISA_STATUS_CHANGED', 'DOCUMENT_ADDED', 'DOCUMENT_UPDATED', 'DOCUMENT_DELETED');

-- CreateEnum
CREATE TYPE "public"."AuditTarget" AS ENUM ('AUTH', 'USER', 'PROFILE', 'STUDY_APPLICATION', 'VISA_APPLICATION', 'DOCUMENT');

-- CreateTable
CREATE TABLE "public"."AuditLog" (
    "id" SERIAL NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "action" "public"."AuditAction" NOT NULL,
    "targetType" "public"."AuditTarget" NOT NULL,
    "targetId" INTEGER,
    "actorId" INTEGER,
    "actorRole" "public"."Role",
    "ip" TEXT,
    "userAgent" TEXT,
    "meta" JSONB,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AuditLog_createdAt_idx" ON "public"."AuditLog"("createdAt");

-- CreateIndex
CREATE INDEX "AuditLog_action_createdAt_idx" ON "public"."AuditLog"("action", "createdAt");

-- CreateIndex
CREATE INDEX "AuditLog_actorId_createdAt_idx" ON "public"."AuditLog"("actorId", "createdAt");

-- CreateIndex
CREATE INDEX "AuditLog_targetType_targetId_createdAt_idx" ON "public"."AuditLog"("targetType", "targetId", "createdAt");

-- AddForeignKey
ALTER TABLE "public"."AuditLog" ADD CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
