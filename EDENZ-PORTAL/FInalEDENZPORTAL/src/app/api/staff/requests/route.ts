// /api/staff/requests/route.ts
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const requests = await prisma.studyApplication.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    const formatted = requests.map((r) => ({
      id: r.id,
      studentId: r.user.id,
      studentName: r.user.name,
      email: r.user.email,
      country: r.country,
      university: r.university,
      course: r.program,
      createdAt: r.createdAt.toISOString(),
      status: r.status,
    }));

    return NextResponse.json({ requests: formatted });
  } catch (err) {
    console.error("Error fetching staff requests:", err);
    return NextResponse.json({ error: "Failed to fetch requests" }, { status: 500 });
  }
}
