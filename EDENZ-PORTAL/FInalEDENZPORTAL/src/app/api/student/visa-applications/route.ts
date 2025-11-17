// src/app/api/student/visa-applications/route.ts
export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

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

    const userId = Number(user.id);

    const visas = await prisma.visaApplication.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        country: true,
        status: true,
        createdAt: true,
      },
    });

    const formatted = visas.map((visa) => ({
      id: visa.id,
      country: visa.country,
      status: visa.status,
      date: visa.createdAt, // serialized to ISO by NextResponse.json
    }));

    return NextResponse.json({ visas: formatted });
  } catch (err) {
    console.error("[GET_STUDENT_VISA_APPLICATIONS_ERROR]", err);
    return NextResponse.json(
      { error: "Failed to fetch visa applications" },
      { status: 500 }
    );
  }
}
