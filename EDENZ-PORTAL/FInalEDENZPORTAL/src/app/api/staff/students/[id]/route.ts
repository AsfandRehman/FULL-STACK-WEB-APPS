import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // or wherever your Prisma client is

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const numericId = Number(id);

  try {
    const user = await prisma.user.findUnique({
      where: { id: numericId },
      include: {
        profile: {
          include: {
            education: true,
            testScores: true,
          },
        },
        applications: true,
        visaRequests: true,
        documents: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    return NextResponse.json({ student: user });
  } catch (err) {
    console.error("Error fetching student:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
