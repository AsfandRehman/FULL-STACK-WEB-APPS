// app/api/staff/update-visa-status/route.ts (your file path)
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logEvent } from "@/lib/audit";
import { getActor } from "@/lib/auth-actor";
import { AuditAction, AuditTarget } from "@prisma/client";

const VISA_STATUSES = ["REQUESTED", "IN_PROGRESS", "APPROVED", "REJECTED"] as const;
type VisaStatus = typeof VISA_STATUSES[number];

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const visaId = Number(body?.visaId);
    const status = String(body?.status) as VisaStatus;

    if (!visaId || Number.isNaN(visaId)) {
      return NextResponse.json({ error: "Invalid or missing visaId" }, { status: 400 });
    }
    if (!VISA_STATUSES.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const current = await prisma.visaApplication.findUnique({
      where: { id: visaId },
      select: { id: true, status: true, userId: true, country: true },
    });
    if (!current) return NextResponse.json({ error: "Visa application not found" }, { status: 404 });

    if (current.status === "APPROVED" && status !== "APPROVED") {
      return NextResponse.json({ error: "Approved visa applications are locked" }, { status: 409 });
    }

    const updated = await prisma.visaApplication.update({
      where: { id: visaId },
      data: { status },
    });

    const { actorId, actorRole } = await getActor();
    await logEvent({
      action: AuditAction.VISA_STATUS_CHANGED,
      targetType: AuditTarget.VISA_APPLICATION,
      targetId: updated.id,
      actorId,
      actorRole,
      meta: { from: current.status, to: updated.status, userId: current.userId, country: current.country },
      req,
    });

    return NextResponse.json({ success: true, visa: updated });
  } catch (err) {
    console.error("Failed to update visa status:", err);
    return NextResponse.json({ error: "Failed to update status" }, { status: 500 });
  }
}
