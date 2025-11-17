import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { StudentProfileStatus } from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    const students = await prisma.user.findMany({
      where: {
        role: 'STUDENT',
        profile: {
          status: {
            in: [
              StudentProfileStatus.PROFILE_IN_PROGRESS,
              StudentProfileStatus.PROFILE_COMPLETED,
            ],
          },
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        profile: {
          select: {
            status: true,
          },
        },
        applications: {
          select: {
            id: true,
            country: true,
            university: true,
            program: true,
            status: true,
            createdAt: true,
          },
        },
        visaRequests: true,
      },
    });

    const formatted = students.map((s) => ({
      id: s.id,
      name: s.name,
      email: s.email,
      profile: {
        status: s.profile?.status || 'PROFILE_IN_PROGRESS',
      },
      applications: s.applications || [],
      visaRequests: s.visaRequests || [],
    }));

    return NextResponse.json({ students: formatted });
  } catch (err) {
    console.error("[GET_STUDENT_LIST_ERROR]", err);
    return NextResponse.json({ error: "Failed to load students" }, { status: 500 });
  }
}
