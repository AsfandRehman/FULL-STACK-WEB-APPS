// app/api/auth/student/signup/route.ts (or your file path)
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { logEvent } from "@/lib/audit";
import { getActor } from "@/lib/auth-actor";
import { AuditAction, AuditTarget } from "@prisma/client";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, password } = body;

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const created = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        role: "STUDENT",
        profile: { create: {} },
      },
    });

    // who performed the action (staff/admin vs self)
    const { actorId, actorRole } = await getActor();
    const isStaff = actorRole === "STAFF" || actorRole === "ADMIN";

    await logEvent({
      action: isStaff ? AuditAction.STAFF_REGISTERED_STUDENT : AuditAction.STUDENT_REGISTERED,
      targetType: AuditTarget.USER,
      targetId: created.id,
      actorId: isStaff ? actorId : created.id,
      actorRole: isStaff ? actorRole : created.role,
      meta: { email: created.email, name: created.name },
      req,
    });

    return NextResponse.json({ message: "Student registered" }, { status: 201 });
  } catch (err) {
    console.error("[REGISTER_STUDENT_ERROR]", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
