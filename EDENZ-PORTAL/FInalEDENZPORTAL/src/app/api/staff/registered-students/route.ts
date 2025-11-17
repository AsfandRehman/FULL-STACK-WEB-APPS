import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const students = await prisma.user.findMany({
      where: { role: "STUDENT" },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    return NextResponse.json({ students });
  } catch (error) {
    console.error("[GET_STUDENTS_ERROR]", error);
    return NextResponse.json({ error: "Failed to fetch students" }, { status: 500 });
  }
}
