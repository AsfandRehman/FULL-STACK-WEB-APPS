// src/lib/guards.ts
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function requireStudentSession() {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string | number; role?: string } | undefined;

  if (!user?.id) return { ok: false as const, error: { status: 401, message: "Unauthorized" } };
  if (user.role !== "STUDENT") return { ok: false as const, error: { status: 403, message: "Forbidden" } };

  return { ok: true as const, userId: Number(user.id) };
}

export async function requireCompletedStudentProfile() {
  const auth = await requireStudentSession();
  if (!auth.ok) return auth;

  const profile = await prisma.studentProfile.findUnique({
    where: { userId: auth.userId },
    select: { status: true },
  });

  if (!profile || profile.status !== "PROFILE_COMPLETED") {
    return { ok: false as const, error: { status: 403, message: "PROFILE_INCOMPLETE" } };
  }

  return { ok: true as const, userId: auth.userId };
}
