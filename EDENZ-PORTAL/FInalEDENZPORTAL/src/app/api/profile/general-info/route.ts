// src/app/api/profile/general-info/route.ts
export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { StudentProfileStatus } from "@prisma/client";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const user = session?.user as unknown as { id?: string | number; role?: string } | undefined;

    if (!user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "STUDENT") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();

    const commonData = {
      firstName: body.firstName || "",
      lastName: body.lastName || "",
      citizenship: body.citizenship || "",
      passport: body.passport || "",
      marital: body.marital || "",
      gender: body.gender || "",
      address: body.address || "",
      city: body.city || "",
      zip: body.zip || "",
      country: body.country || "",
      province: body.province || "",
      phone: body.phone || "",
    };

    const dob = body.dob ? new Date(body.dob) : null;
    const userId = Number(user.id);

    const exists = await prisma.studentProfile.findUnique({
      where: { userId },
      select: { userId: true },
    });

    const data = {
      ...commonData,
      ...(dob ? { dob } : {}),
      status: StudentProfileStatus.PROFILE_COMPLETED, // keep your existing behavior
      statusUpdatedAt: new Date(),
    };

    const profile = exists
      ? await prisma.studentProfile.update({ where: { userId }, data })
      : await prisma.studentProfile.create({ data: { userId, ...data } });

    return NextResponse.json({ success: true, profile });
  } catch (err) {
    console.error("Profile save error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function GET(_req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const user = session?.user as unknown as { id?: string | number; role?: string } | undefined;

    if (!user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "STUDENT") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const profile = await prisma.studentProfile.findUnique({
      where: { userId: Number(user.id) },
      select: {
        firstName: true,
        lastName: true,
        dob: true,
        citizenship: true,
        passport: true,
        marital: true,
        gender: true,
        address: true,
        city: true,
        zip: true,
        country: true,
        province: true,
        phone: true,
        status: true,
      },
    });

    return NextResponse.json({ profile });
  } catch (err) {
    console.error("Profile get error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
