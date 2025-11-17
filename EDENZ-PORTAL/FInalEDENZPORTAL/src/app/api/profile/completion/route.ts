// app/api/profile/completion/route.ts
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(_req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const user = session?.user as { id?: string | number; role?: string } | undefined;

    if (!user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (user.role !== "STUDENT") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const userId = Number(user.id);

    const profile = await prisma.studentProfile.findUnique({
      where: { userId },
      include: { education: true, testScores: true },
    });

    // ---- Define "real-world" completion rules ----
    // Require: basic personal info + at least 1 education + at least 1 test score
    const hasCore = Boolean(profile?.firstName && profile?.dob && profile?.citizenship);
    const hasEducation = (profile?.education?.length ?? 0) > 0;
    const hasTestScores = (profile?.testScores?.length ?? 0) > 0;

    const completed = hasCore && hasEducation && hasTestScores;
    const status = completed ? "PROFILE_COMPLETED" : "PROFILE_IN_PROGRESS";

    const completedSteps =
      (hasCore ? 1 : 0) + (hasEducation ? 1 : 0) + (hasTestScores ? 1 : 0);

    // Keep DB status in sync (nice source of truth for server checks)
    if (profile && profile.status !== status) {
      await prisma.studentProfile.update({
        where: { userId },
        data: { status, statusUpdatedAt: new Date() },
      });
    }

    return NextResponse.json({
      completed,
      status,
      completedSteps,
      missing: {
        core: !hasCore,
        education: !hasEducation,
        testScores: !hasTestScores,
      },
    });
  } catch (err) {
    console.error("🔥 Completion check error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
