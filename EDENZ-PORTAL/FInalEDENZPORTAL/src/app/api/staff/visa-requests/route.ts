import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    // Get all visa requests with user and their applications
    const visas = await prisma.visaApplication.findMany({
      where: {
        user: {
          role: "STUDENT",
        },
      },
      select: {
        id: true,
        country: true,
        status: true,
        createdAt: true,
        user: {
          select: {
            id: true, // ✅ Include student ID
            name: true,
            applications: {
              where: {
                status: "APPROVED",
              },
              select: {
                country: true,
              },
            },
          },
        },
      },
    });

    // Filter visas where at least one approved study application matches the visa country
    const filtered = visas.filter((visa) =>
      visa.user.applications.some((app) => app.country === visa.country)
    );

    // Format response
    const formatted = filtered.map((visa) => ({
      id: visa.id,
      studentId: visa.user.id, // ✅ Include student ID in response
      student: visa.user.name,
      country: visa.country,
      status: visa.status,
      date: visa.createdAt,
    }));

    return NextResponse.json({ visas: formatted });
  } catch (err) {
    console.error("[GET_VISA_REQUESTS_ERROR]", err);
    return NextResponse.json({ error: "Failed to fetch visa requests" }, { status: 500 });
  }
}
