/*
  Warnings:

  - A unique constraint covering the columns `[userId,university,program]` on the table `StudyApplication` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "StudyApplication_userId_university_program_key" ON "public"."StudyApplication"("userId", "university", "program");
