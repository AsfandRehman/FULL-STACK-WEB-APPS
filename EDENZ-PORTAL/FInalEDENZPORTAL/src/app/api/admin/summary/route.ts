import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // Count students
    const studentCountPromise = prisma.user.count({
      where: { role: "STUDENT" },
    });

    // Count staff (excluding admin)
    const staffCountPromise = prisma.user.count({
      where: { role: "STAFF" },
    });

    // Count total study applications
    const applicationsCountPromise = prisma.studyApplication.count();

    const [students, staff, applications] = await Promise.all([
      studentCountPromise,
      staffCountPromise,
      applicationsCountPromise,
    ]);

    return NextResponse.json({
      students,
      staff,
      applications,
    });
  } catch (err) {
    console.error("[ADMIN_SUMMARY_ERROR]", err);
    return new NextResponse("Failed to fetch admin summary", { status: 500 });
  }
}
