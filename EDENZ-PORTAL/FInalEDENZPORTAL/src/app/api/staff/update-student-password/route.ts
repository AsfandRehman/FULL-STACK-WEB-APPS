// app/api/staff/update-password/route.ts (your file path)
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { logEvent } from "@/lib/audit";
import { getActor } from "@/lib/auth-actor";
import { AuditAction, AuditTarget } from "@prisma/client";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, newPassword } = body;

    if (!id || !newPassword) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const userId = Number(id);
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const result = await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
      select: { id: true, email: true, role: true },
    });

    const { actorId, actorRole } = await getActor();
    await logEvent({
      action: AuditAction.PROFILE_UPDATED, // reuse existing action
      targetType: AuditTarget.USER,
      targetId: result.id,
      actorId,
      actorRole,
      meta: { field: "password", targetEmail: result.email },
      req,
    });

    return NextResponse.json({ message: "Password updated" }, { status: 200 });
  } catch (err) {
    console.error("[UPDATE_PASSWORD_ERROR]", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
