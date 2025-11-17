// app/api/staff/approve-request/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logEvent } from "@/lib/audit";
import { getActor } from "@/lib/auth-actor";
import { AuditAction, AuditTarget } from "@prisma/client";

export async function POST(req: NextRequest) {
  try {
    const { requestId } = await req.json();
    if (!requestId) return NextResponse.json({ error: "Missing requestId" }, { status: 400 });

    const existing = await prisma.studyApplication.findUnique({
      where: { id: Number(requestId) },
      select: { id: true, status: true, userId: true },
    });
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const updated = await prisma.studyApplication.update({
      where: { id: existing.id },
      data: { status: "IN_PROGRESS" },
    });

    const { actorId, actorRole } = await getActor();
    await logEvent({
      action: AuditAction.STUDY_APP_STATUS_CHANGED,
      targetType: AuditTarget.STUDY_APPLICATION,
      targetId: updated.id,
      actorId,
      actorRole,
      meta: { from: existing.status, to: updated.status, userId: existing.userId },
      req,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Failed to approve request:", err);
    return NextResponse.json({ error: "Failed to approve" }, { status: 500 });
  }
}
