// src/app/api/profile/education/route.ts
export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

type IncomingEdu = {
  degree: string;
  institution: string;
  grade: string;
  passingYear: string | number;
};

function validateEducationList(list: IncomingEdu[]) {
  const currentYear = new Date().getFullYear();
  if (!Array.isArray(list) || list.length === 0) {
    return "Education array is required.";
  }
  for (const e of list) {
    if (!e.degree || !e.institution || !e.grade || e.passingYear === undefined) {
      return "Every education entry must include degree, institution, grade, and passingYear.";
    }
    const y = Number(e.passingYear);
    if (!Number.isInteger(y) || y < 1900 || y > currentYear) {
      return `Passing year "${e.passingYear}" is invalid.`;
    }
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const user = session?.user as { id?: string | number; role?: string } | undefined;

    if (!user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "STUDENT") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { education } = (await req.json()) as { education: IncomingEdu[] };

    const validationError = validateEducationList(education);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const profile = await prisma.studentProfile.findUnique({
      where: { userId: Number(user.id) },
      select: { id: true },
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const data = education.map((e) => ({
      profileId: profile.id,
      degree: e.degree,
      institution: e.institution,
      grade: e.grade,
      passingYear: Number(e.passingYear),
    }));

    await prisma.$transaction([
      prisma.education.deleteMany({ where: { profileId: profile.id } }),
      prisma.education.createMany({ data }),
    ]);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Education save error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function GET(_req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const user = session?.user as { id?: string | number; role?: string } | undefined;

    if (!user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "STUDENT") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const profile = await prisma.studentProfile.findUnique({
      where: { userId: Number(user.id) },
      select: { id: true },
    });

    if (!profile) {
      return NextResponse.json({ education: [] });
    }

    const education = await prisma.education.findMany({
      where: { profileId: profile.id },
      orderBy: { passingYear: "desc" },
    });

    return NextResponse.json({ education });
  } catch (err) {
    console.error("Education fetch error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
