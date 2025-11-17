import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // Adjust if your prisma client is elsewhere

export async function GET(req: NextRequest) {
  try {
    // ✅ Get all users with STUDENT role and their profiles
    const users = await prisma.user.findMany({
      where: { role: "STUDENT" },
      include: {
        profile: {
          select: {
            firstName: true,
            dob: true,
            status: true,
          },
        },
      },
    });

    // ✅ Map to frontend format
    const students = users.map((user) => {
      const profile = user.profile;
      const profileCompleted = !!(profile?.firstName && profile?.dob);

      return {
        id: user.id.toString(),
        name: user.name,
        email: user.email,
        profileCompleted,
      };
    });

    return NextResponse.json({ students });
  } catch (err) {
    console.error("Failed to fetch students:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
