// src/app/api/staff/programs/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

type Body = {
  countryName: string;
  universityName: string;
  visaPolicy?: string | null;
  requirements?: string | null;
  workPermit?: string | null;
  programNames: string[];
};

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const user = session?.user as { id?: string | number; role?: string } | undefined;

    if (!user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (user.role !== "STAFF" && user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = (await req.json()) as Body;

    const countryName = body.countryName?.trim();
    const universityName = body.universityName?.trim();
    const programNames = Array.isArray(body.programNames)
      ? body.programNames.map((n) => String(n).trim()).filter(Boolean)
      : [];

    if (!countryName || !universityName || programNames.length === 0) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    // 1) Country (find or create by name)
    let country = await prisma.country.findUnique({ where: { name: countryName } });
    if (!country) {
      country = await prisma.country.create({ data: { name: countryName } });
    }

    // 2) University (find or create within country)
    let university = await prisma.university.findFirst({
      where: { name: universityName, countryId: country.id },
    });

    if (!university) {
      university = await prisma.university.create({
        data: {
          name: universityName,
          countryId: country.id,
          visaPolicy: body.visaPolicy ?? null,
          requirements: body.requirements ?? null,
          workPermit: body.workPermit ?? null,
        },
      });
    } else {
      // Optional: keep these fresh if provided
      university = await prisma.university.update({
        where: { id: university.id },
        data: {
          visaPolicy: body.visaPolicy ?? university.visaPolicy,
          requirements: body.requirements ?? university.requirements,
          workPermit: body.workPermit ?? university.workPermit,
        },
      });
    }

    // 3) Programs – only insert the ones that don't exist yet
    const existing = await prisma.program.findMany({
      where: { universityId: university.id },
      select: { name: true },
    });
    const existingNames = new Set(existing.map((p) => p.name));
    const toCreate = programNames
      .filter((n) => !existingNames.has(n))
      .map((name) => ({ name, universityId: university.id }));

    if (toCreate.length > 0) {
      await prisma.program.createMany({ data: toCreate });
    }

    return NextResponse.json({ success: true, message: "Programs added successfully." });
  } catch (error) {
    console.error("Add program error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function GET(_req: NextRequest) {
  try {
    // Public read is fine for students; if you want to restrict, add getServerSession here.
    const countries = await prisma.country.findMany({
      include: {
        universities: {
          include: { programs: true },
        },
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ success: true, countries });
  } catch (error) {
    console.error("Fetch programs error:", error);
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}
