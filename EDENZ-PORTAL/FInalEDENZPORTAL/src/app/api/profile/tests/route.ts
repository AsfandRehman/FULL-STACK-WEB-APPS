// src/app/api/profile/tests/route.ts
export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

type IncomingTest = {
  type: string;
  score: string | number;
  testDate: string; // YYYY-MM-DD from <input type="date">
};

function validateTests(list: IncomingTest[]) {
  if (!Array.isArray(list)) return "Invalid payload.";
  for (const t of list) {
    if (!t.type || !t.score?.toString().trim() || !t.testDate) {
      return "Each test must include type, score, and testDate.";
    }
    const d = new Date(t.testDate);
    const now = new Date();
    if (Number.isNaN(d.getTime()) || d > now) {
      return `Invalid testDate "${t.testDate}".`;
    }
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const user = session?.user as { id?: string | number; role?: string } | undefined;

    if (!user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (user.role !== "STUDENT") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { tests } = (await req.json()) as { tests: IncomingTest[] };

    const err = validateTests(tests);
    if (err) return NextResponse.json({ error: err }, { status: 400 });

    const profile = await prisma.studentProfile.findUnique({
      where: { userId: Number(user.id) },
      select: { id: true },
    });
    if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

    const data = tests.map((t) => ({
      profileId: profile.id,
      type: t.type,
      score: t.score.toString(),
      testDate: new Date(t.testDate),
    }));

    await prisma.$transaction([
      prisma.testScore.deleteMany({ where: { profileId: profile.id } }),
      prisma.testScore.createMany({ data }),
    ]);

    return NextResponse.json({ success: true });
  } catch (e) {
    console.error("Test save error:", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function GET(_req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const user = session?.user as { id?: string | number; role?: string } | undefined;

    if (!user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (user.role !== "STUDENT") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const profile = await prisma.studentProfile.findUnique({
      where: { userId: Number(user.id) },
      select: { id: true },
    });
    if (!profile) return NextResponse.json({ tests: [] });

    const tests = await prisma.testScore.findMany({
      where: { profileId: profile.id },
      orderBy: { testDate: "desc" },
    });

    // Normalize date for <input type="date">
    const normalized = tests.map((t) => ({
      ...t,
      testDate: t.testDate ? new Date(t.testDate).toISOString().slice(0, 10) : "",
    }));

    return NextResponse.json({ tests: normalized });
  } catch (e) {
    console.error("Test fetch error:", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
