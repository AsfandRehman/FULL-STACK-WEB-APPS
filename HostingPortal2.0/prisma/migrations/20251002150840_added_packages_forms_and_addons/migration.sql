-- CreateEnum
CREATE TYPE "public"."PackageStatus" AS ENUM ('IN_PROGRESS', 'COMPLETED');

-- CreateEnum
CREATE TYPE "public"."ResponseType" AS ENUM ('TEXT', 'OPTION', 'MULTI_COLOR');

-- CreateEnum
CREATE TYPE "public"."OptionType" AS ENUM ('TEXT', 'URL');

-- CreateTable
CREATE TABLE "public"."ClientPackageCategory" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "ClientPackageCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ClientPackage" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "categoryId" INTEGER NOT NULL,
    "expectedAmount" DECIMAL(12,2) NOT NULL,

    CONSTRAINT "ClientPackage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ClientPackageAssignment" (
    "id" SERIAL NOT NULL,
    "clientId" INTEGER NOT NULL,
    "packageId" INTEGER NOT NULL,
    "amountPaid" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "expectedAmount" DECIMAL(12,2) NOT NULL,
    "status" "public"."PackageStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "hosting" BOOLEAN NOT NULL DEFAULT false,
    "domain" TEXT,
    "hostingStart" TIMESTAMP(3),
    "hostingEnd" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClientPackageAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."AddOn" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "price" DECIMAL(12,2) NOT NULL,

    CONSTRAINT "AddOn_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."AddOnAssignment" (
    "id" SERIAL NOT NULL,
    "addonId" INTEGER NOT NULL,
    "packageAssignmentId" INTEGER NOT NULL,
    "amountPaid" DECIMAL(12,2) NOT NULL DEFAULT 0,

    CONSTRAINT "AddOnAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Form" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Form_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."QuestionType" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "formId" INTEGER NOT NULL,

    CONSTRAINT "QuestionType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Question" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "allowMultipleOptions" BOOLEAN NOT NULL DEFAULT false,
    "responseType" "public"."ResponseType" NOT NULL DEFAULT 'TEXT',
    "questionTypeId" INTEGER NOT NULL,

    CONSTRAINT "Question_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Option" (
    "id" SERIAL NOT NULL,
    "text" TEXT NOT NULL,
    "optionType" "public"."OptionType" NOT NULL DEFAULT 'TEXT',
    "questionId" INTEGER NOT NULL,

    CONSTRAINT "Option_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ClientAnswer" (
    "id" SERIAL NOT NULL,
    "clientId" INTEGER NOT NULL,
    "questionId" INTEGER NOT NULL,
    "text" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "meta" JSONB,

    CONSTRAINT "ClientAnswer_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ClientPackageCategory_name_key" ON "public"."ClientPackageCategory"("name");

-- CreateIndex
CREATE INDEX "ClientPackageAssignment_clientId_idx" ON "public"."ClientPackageAssignment"("clientId");

-- CreateIndex
CREATE INDEX "ClientPackageAssignment_packageId_idx" ON "public"."ClientPackageAssignment"("packageId");

-- CreateIndex
CREATE INDEX "ClientPackageAssignment_status_idx" ON "public"."ClientPackageAssignment"("status");

-- CreateIndex
CREATE UNIQUE INDEX "AddOn_name_key" ON "public"."AddOn"("name");

-- CreateIndex
CREATE INDEX "AddOnAssignment_addonId_idx" ON "public"."AddOnAssignment"("addonId");

-- CreateIndex
CREATE INDEX "AddOnAssignment_packageAssignmentId_idx" ON "public"."AddOnAssignment"("packageAssignmentId");

-- CreateIndex
CREATE UNIQUE INDEX "Form_name_key" ON "public"."Form"("name");

-- CreateIndex
CREATE INDEX "QuestionType_formId_idx" ON "public"."QuestionType"("formId");

-- CreateIndex
CREATE INDEX "Question_questionTypeId_idx" ON "public"."Question"("questionTypeId");

-- CreateIndex
CREATE INDEX "Option_questionId_idx" ON "public"."Option"("questionId");

-- CreateIndex
CREATE INDEX "ClientAnswer_clientId_idx" ON "public"."ClientAnswer"("clientId");

-- CreateIndex
CREATE INDEX "ClientAnswer_questionId_idx" ON "public"."ClientAnswer"("questionId");

-- CreateIndex
CREATE UNIQUE INDEX "ClientAnswer_clientId_questionId_key" ON "public"."ClientAnswer"("clientId", "questionId");

-- AddForeignKey
ALTER TABLE "public"."ClientPackage" ADD CONSTRAINT "ClientPackage_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "public"."ClientPackageCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ClientPackageAssignment" ADD CONSTRAINT "ClientPackageAssignment_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "public"."Client"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ClientPackageAssignment" ADD CONSTRAINT "ClientPackageAssignment_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "public"."ClientPackage"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."AddOnAssignment" ADD CONSTRAINT "AddOnAssignment_addonId_fkey" FOREIGN KEY ("addonId") REFERENCES "public"."AddOn"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."AddOnAssignment" ADD CONSTRAINT "AddOnAssignment_packageAssignmentId_fkey" FOREIGN KEY ("packageAssignmentId") REFERENCES "public"."ClientPackageAssignment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."QuestionType" ADD CONSTRAINT "QuestionType_formId_fkey" FOREIGN KEY ("formId") REFERENCES "public"."Form"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Question" ADD CONSTRAINT "Question_questionTypeId_fkey" FOREIGN KEY ("questionTypeId") REFERENCES "public"."QuestionType"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Option" ADD CONSTRAINT "Option_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "public"."Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ClientAnswer" ADD CONSTRAINT "ClientAnswer_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "public"."Client"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ClientAnswer" ADD CONSTRAINT "ClientAnswer_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "public"."Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;
