// src/app/api/client/summary/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { StudyApplicationStatus, VisaApplicationStatus } from "@prisma/client";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string | number; role?: string } | undefined;

  if (!user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role !== "STUDENT") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const userId = Number(user.id);

  // Profile completion (reuse same rule as your completion API)
  const profile = await prisma.studentProfile.findUnique({
    where: { userId },
    include: { education: true, testScores: true },
  });

  const hasCore = Boolean(profile?.firstName && profile?.dob && profile?.citizenship);
  const hasEducation = (profile?.education?.length ?? 0) > 0;
  const hasTestScores = (profile?.testScores?.length ?? 0) > 0;
  const profileCompleted = hasCore && hasEducation && hasTestScores;

  const documentsCount = await prisma.document.count({ where: { userId } });

  const apps = await prisma.studyApplication.findMany({
    where: { userId },
    select: { status: true },
  });

  const visas = await prisma.visaApplication.findMany({
    where: { userId },
    select: { status: true },
  });

  const countBy = <T extends string>(arr: { status: T }[], s: T) =>
    arr.filter(a => a.status === s).length;

  // roll up counts
  const applications = {
    REQUESTED: countBy<StudyApplicationStatus>(apps as any, "REQUESTED"),
    IN_PROGRESS: countBy<StudyApplicationStatus>(apps as any, "IN_PROGRESS"),
    APPROVED: countBy<StudyApplicationStatus>(apps as any, "APPROVED"),
    REJECTED: countBy<StudyApplicationStatus>(apps as any, "REJECTED"),
    total: apps.length,
  };

  const visa = {
    REQUESTED: countBy<VisaApplicationStatus>(visas as any, "REQUESTED"),
    IN_PROGRESS: countBy<VisaApplicationStatus>(visas as any, "IN_PROGRESS"),
    APPROVED: countBy<VisaApplicationStatus>(visas as any, "APPROVED"),
    REJECTED: countBy<VisaApplicationStatus>(visas as any, "REJECTED"),
    total: visas.length,
  };

  // --- Map to your 6 steps ---
  // 1 Profile, 2 Documents, 3 Programs, 4 Applications, 5 Visa Submission, 6 Enrollment
  let step = 1;
  if (!profileCompleted) {
    // If they uploaded docs first, let them see step 2
    step = documentsCount > 0 ? 2 : 1;
  } else {
    // Profile complete unlocks Programs step
    step = Math.max(step, 3);

    // Any study app activity => step 4
    if (applications.total > 0) {
      step = Math.max(step, 4);
    }

    // Visa in requested/in_progress => step 5
    if (visa.REQUESTED > 0 || visa.IN_PROGRESS > 0) {
      step = Math.max(step, 5);
    }

    // Visa approved => step 6 (Enrollment)
    if (visa.APPROVED > 0) {
      step = Math.max(step, 6);
    }
  }

  const stepsTotal = 6;
  const percent = Math.round(((step - 1) / (stepsTotal - 1)) * 100);

  return NextResponse.json({
    profileCompleted,
    documentsCount,
    applications,
    visa,
    step,
    percent,
  });
}
