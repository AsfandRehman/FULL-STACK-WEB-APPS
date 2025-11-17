/*
  Warnings:

  - Added the required column `updatedAt` to the `ClientAnswer` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."ClientAnswer" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "public"."Form" ADD COLUMN     "isGlobal" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "public"."FormAssignment" (
    "id" SERIAL NOT NULL,
    "formId" INTEGER NOT NULL,
    "clientId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FormAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "FormAssignment_clientId_idx" ON "public"."FormAssignment"("clientId");

-- CreateIndex
CREATE INDEX "FormAssignment_formId_idx" ON "public"."FormAssignment"("formId");

-- CreateIndex
CREATE UNIQUE INDEX "FormAssignment_formId_clientId_key" ON "public"."FormAssignment"("formId", "clientId");

-- AddForeignKey
ALTER TABLE "public"."FormAssignment" ADD CONSTRAINT "FormAssignment_formId_fkey" FOREIGN KEY ("formId") REFERENCES "public"."Form"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."FormAssignment" ADD CONSTRAINT "FormAssignment_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "public"."Client"("id") ON DELETE CASCADE ON UPDATE CASCADE;
