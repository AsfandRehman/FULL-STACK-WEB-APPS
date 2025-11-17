-- CreateEnum
CREATE TYPE "public"."UserType" AS ENUM ('ADMIN', 'EMPLOYEE', 'CLIENT');

-- CreateEnum
CREATE TYPE "public"."ClientStatus" AS ENUM ('NOT_ONBOARDED', 'ONBOARDED', 'ACTIVE', 'INACTIVE', 'COMPLETED', 'REFUNDED');

-- CreateEnum
CREATE TYPE "public"."PackageStatus" AS ENUM ('IN_PROGRESS', 'COMPLETED');

-- CreateEnum
CREATE TYPE "public"."ResponseType" AS ENUM ('TEXT', 'OPTION', 'MULTI_COLOR');

-- CreateEnum
CREATE TYPE "public"."OptionType" AS ENUM ('TEXT', 'URL');

-- CreateEnum
CREATE TYPE "public"."Proficiency" AS ENUM ('NEWBIE', 'BEGINNER', 'INTERMEDIATE', 'PROFICIENT', 'ADVANCED', 'EXPERT');

-- CreateEnum
CREATE TYPE "public"."PayrollStatus" AS ENUM ('PENDING', 'DUE', 'PROCESSING', 'PARTIAL', 'PAID', 'FAILED', 'CANCELED');

-- CreateEnum
CREATE TYPE "public"."AdjustmentType" AS ENUM ('ALLOWANCE', 'DEDUCTION');

-- CreateTable
CREATE TABLE "public"."User" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "password" TEXT NOT NULL,
    "type" "public"."UserType" NOT NULL DEFAULT 'EMPLOYEE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Role" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Role_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PermissionGroup" (
    "id" SERIAL NOT NULL,
    "key" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PermissionGroup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Permission" (
    "id" SERIAL NOT NULL,
    "key" TEXT NOT NULL,
    "description" TEXT,
    "groupId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Permission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."RolePermission" (
    "id" SERIAL NOT NULL,
    "roleId" INTEGER NOT NULL,
    "permissionId" INTEGER NOT NULL,

    CONSTRAINT "RolePermission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."UserRole" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "roleId" INTEGER NOT NULL,

    CONSTRAINT "UserRole_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Client" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "status" "public"."ClientStatus" NOT NULL DEFAULT 'NOT_ONBOARDED',
    "greetedOnce" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Client_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ClientSubmission" (
    "id" SERIAL NOT NULL,
    "clientId" INTEGER NOT NULL,
    "organizationName" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "aboutYou" TEXT NOT NULL,
    "assets" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClientSubmission_pkey" PRIMARY KEY ("id")
);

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
    "expectedAmount" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "ClientPackage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ClientPackageAssignment" (
    "id" SERIAL NOT NULL,
    "clientId" INTEGER NOT NULL,
    "packageId" INTEGER NOT NULL,
    "amountPaid" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "expectedAmount" DOUBLE PRECISION NOT NULL,
    "status" "public"."PackageStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "hosting" BOOLEAN NOT NULL DEFAULT false,
    "domain" TEXT,
    "hostingStart" TIMESTAMP(3),
    "hostingEnd" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClientPackageAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."AddOnAssignment" (
    "id" SERIAL NOT NULL,
    "addonId" INTEGER NOT NULL,
    "packageAssignmentId" INTEGER NOT NULL,
    "amountPaid" DOUBLE PRECISION NOT NULL DEFAULT 0,

    CONSTRAINT "AddOnAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."AddOn" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "AddOn_pkey" PRIMARY KEY ("id")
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

-- CreateTable
CREATE TABLE "public"."Employee" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "primaryRoleId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Employee_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Skills" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Skills_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."EmployeeSkill" (
    "id" SERIAL NOT NULL,
    "skillId" INTEGER NOT NULL,
    "employeeId" INTEGER NOT NULL,
    "proficiency" "public"."Proficiency" NOT NULL,

    CONSTRAINT "EmployeeSkill_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Rank" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "baseSalary" DECIMAL(12,2) NOT NULL,
    "description" TEXT,

    CONSTRAINT "Rank_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."EmployeeRank" (
    "id" SERIAL NOT NULL,
    "employeeId" INTEGER NOT NULL,
    "rankId" INTEGER NOT NULL,
    "effectiveFrom" TIMESTAMP(3) NOT NULL,
    "effectiveTo" TIMESTAMP(3),

    CONSTRAINT "EmployeeRank_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PayRollType" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,

    CONSTRAINT "PayRollType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PayRoll" (
    "id" SERIAL NOT NULL,
    "employeeId" INTEGER NOT NULL,
    "payrollTypeId" INTEGER NOT NULL,
    "periodStart" TIMESTAMP(3) NOT NULL,
    "periodEnd" TIMESTAMP(3) NOT NULL,
    "grossAmount" DECIMAL(12,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'PKR',
    "status" "public"."PayrollStatus" NOT NULL DEFAULT 'PENDING',
    "dueDate" TIMESTAMP(3),
    "paidAt" TIMESTAMP(3),
    "reference" TEXT,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PayRoll_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PayrollAdjustment" (
    "id" SERIAL NOT NULL,
    "payrollId" INTEGER NOT NULL,
    "label" TEXT NOT NULL,
    "type" "public"."AdjustmentType" NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,

    CONSTRAINT "PayrollAdjustment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "public"."User"("email");

-- CreateIndex
CREATE INDEX "User_type_idx" ON "public"."User"("type");

-- CreateIndex
CREATE UNIQUE INDEX "Role_name_key" ON "public"."Role"("name");

-- CreateIndex
CREATE UNIQUE INDEX "PermissionGroup_key_key" ON "public"."PermissionGroup"("key");

-- CreateIndex
CREATE UNIQUE INDEX "Permission_key_key" ON "public"."Permission"("key");

-- CreateIndex
CREATE INDEX "RolePermission_roleId_idx" ON "public"."RolePermission"("roleId");

-- CreateIndex
CREATE INDEX "RolePermission_permissionId_idx" ON "public"."RolePermission"("permissionId");

-- CreateIndex
CREATE UNIQUE INDEX "RolePermission_roleId_permissionId_key" ON "public"."RolePermission"("roleId", "permissionId");

-- CreateIndex
CREATE INDEX "UserRole_userId_idx" ON "public"."UserRole"("userId");

-- CreateIndex
CREATE INDEX "UserRole_roleId_idx" ON "public"."UserRole"("roleId");

-- CreateIndex
CREATE UNIQUE INDEX "UserRole_userId_roleId_key" ON "public"."UserRole"("userId", "roleId");

-- CreateIndex
CREATE UNIQUE INDEX "Client_userId_key" ON "public"."Client"("userId");

-- CreateIndex
CREATE INDEX "Client_status_idx" ON "public"."Client"("status");

-- CreateIndex
CREATE UNIQUE INDEX "ClientSubmission_clientId_key" ON "public"."ClientSubmission"("clientId");

-- CreateIndex
CREATE UNIQUE INDEX "ClientPackageCategory_name_key" ON "public"."ClientPackageCategory"("name");

-- CreateIndex
CREATE INDEX "ClientPackageAssignment_clientId_idx" ON "public"."ClientPackageAssignment"("clientId");

-- CreateIndex
CREATE INDEX "ClientPackageAssignment_packageId_idx" ON "public"."ClientPackageAssignment"("packageId");

-- CreateIndex
CREATE INDEX "ClientPackageAssignment_status_idx" ON "public"."ClientPackageAssignment"("status");

-- CreateIndex
CREATE INDEX "AddOnAssignment_addonId_idx" ON "public"."AddOnAssignment"("addonId");

-- CreateIndex
CREATE INDEX "AddOnAssignment_packageAssignmentId_idx" ON "public"."AddOnAssignment"("packageAssignmentId");

-- CreateIndex
CREATE UNIQUE INDEX "AddOn_name_key" ON "public"."AddOn"("name");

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
CREATE UNIQUE INDEX "ClientAnswer_clientId_questionId_text_key" ON "public"."ClientAnswer"("clientId", "questionId", "text");

-- CreateIndex
CREATE UNIQUE INDEX "Employee_userId_key" ON "public"."Employee"("userId");

-- CreateIndex
CREATE INDEX "Employee_primaryRoleId_idx" ON "public"."Employee"("primaryRoleId");

-- CreateIndex
CREATE UNIQUE INDEX "Skills_name_key" ON "public"."Skills"("name");

-- CreateIndex
CREATE INDEX "EmployeeSkill_skillId_idx" ON "public"."EmployeeSkill"("skillId");

-- CreateIndex
CREATE INDEX "EmployeeSkill_employeeId_idx" ON "public"."EmployeeSkill"("employeeId");

-- CreateIndex
CREATE UNIQUE INDEX "EmployeeSkill_employeeId_skillId_key" ON "public"."EmployeeSkill"("employeeId", "skillId");

-- CreateIndex
CREATE UNIQUE INDEX "Rank_name_key" ON "public"."Rank"("name");

-- CreateIndex
CREATE INDEX "EmployeeRank_employeeId_idx" ON "public"."EmployeeRank"("employeeId");

-- CreateIndex
CREATE INDEX "EmployeeRank_rankId_idx" ON "public"."EmployeeRank"("rankId");

-- CreateIndex
CREATE UNIQUE INDEX "PayRollType_name_key" ON "public"."PayRollType"("name");

-- CreateIndex
CREATE INDEX "PayRoll_employeeId_idx" ON "public"."PayRoll"("employeeId");

-- CreateIndex
CREATE INDEX "PayRoll_status_idx" ON "public"."PayRoll"("status");

-- CreateIndex
CREATE INDEX "PayRoll_periodStart_periodEnd_idx" ON "public"."PayRoll"("periodStart", "periodEnd");

-- CreateIndex
CREATE INDEX "PayRoll_dueDate_idx" ON "public"."PayRoll"("dueDate");

-- CreateIndex
CREATE INDEX "PayrollAdjustment_payrollId_idx" ON "public"."PayrollAdjustment"("payrollId");

-- AddForeignKey
ALTER TABLE "public"."Permission" ADD CONSTRAINT "Permission_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "public"."PermissionGroup"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."RolePermission" ADD CONSTRAINT "RolePermission_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "public"."Role"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."RolePermission" ADD CONSTRAINT "RolePermission_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES "public"."Permission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."UserRole" ADD CONSTRAINT "UserRole_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."UserRole" ADD CONSTRAINT "UserRole_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "public"."Role"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Client" ADD CONSTRAINT "Client_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ClientSubmission" ADD CONSTRAINT "ClientSubmission_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "public"."Client"("id") ON DELETE CASCADE ON UPDATE CASCADE;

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

-- AddForeignKey
ALTER TABLE "public"."Employee" ADD CONSTRAINT "Employee_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Employee" ADD CONSTRAINT "Employee_primaryRoleId_fkey" FOREIGN KEY ("primaryRoleId") REFERENCES "public"."Role"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."EmployeeSkill" ADD CONSTRAINT "EmployeeSkill_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "public"."Skills"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."EmployeeSkill" ADD CONSTRAINT "EmployeeSkill_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "public"."Employee"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."EmployeeRank" ADD CONSTRAINT "EmployeeRank_rankId_fkey" FOREIGN KEY ("rankId") REFERENCES "public"."Rank"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."EmployeeRank" ADD CONSTRAINT "EmployeeRank_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "public"."Employee"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PayRoll" ADD CONSTRAINT "PayRoll_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "public"."Employee"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PayRoll" ADD CONSTRAINT "PayRoll_payrollTypeId_fkey" FOREIGN KEY ("payrollTypeId") REFERENCES "public"."PayRollType"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PayrollAdjustment" ADD CONSTRAINT "PayrollAdjustment_payrollId_fkey" FOREIGN KEY ("payrollId") REFERENCES "public"."PayRoll"("id") ON DELETE CASCADE ON UPDATE CASCADE;
