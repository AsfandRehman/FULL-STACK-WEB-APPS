import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const [
      totalStudents,
      studyRequested,
      studyInProgress,
      visaInProgress,
    ] = await Promise.all([
      prisma.user.count({
        where: { role: "STUDENT" },
      }),
      prisma.studyApplication.count({
        where: { status: "REQUESTED" },
      }),
      prisma.studyApplication.count({
        where: { status: "IN_PROGRESS" },
      }),
      prisma.visaApplication.count({
        where: { status: "IN_PROGRESS" },
      }),
    ]);

    return NextResponse.json({
      totalStudents,
      studyRequested,
      studyInProgress,
      visaInProgress,
    });
  } catch (error) {
    console.error("[DASHBOARD_STATS]", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
