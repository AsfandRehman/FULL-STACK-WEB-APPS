// app/api/staff/update-application-status/route.ts (your file path)
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { logEvent } from "@/lib/audit";
import { getActor } from "@/lib/auth-actor";
import { AuditAction, AuditTarget } from "@prisma/client";

const STUDY_STATUSES = ["REQUESTED", "IN_PROGRESS", "APPROVED", "REJECTED"] as const;
type StudyStatus = typeof STUDY_STATUSES[number];

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const applicationId = Number(body?.applicationId);
    const status = String(body?.status) as StudyStatus;

    if (!applicationId || Number.isNaN(applicationId)) {
      return NextResponse.json({ error: "Invalid or missing applicationId" }, { status: 400 });
    }
    if (!STUDY_STATUSES.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const current = await prisma.studyApplication.findUnique({
      where: { id: applicationId },
      select: { id: true, status: true, userId: true, country: true },
    });
    if (!current) return NextResponse.json({ error: "Study application not found" }, { status: 404 });

    if (current.status === "APPROVED" && status !== "APPROVED") {
      return NextResponse.json({ error: "Approved applications are locked" }, { status: 409 });
    }

    const updated = await prisma.studyApplication.update({
      where: { id: applicationId },
      data: { status },
      include: { user: true },
    });

    const { actorId, actorRole } = await getActor();
    await logEvent({
      action: AuditAction.STUDY_APP_STATUS_CHANGED,
      targetType: AuditTarget.STUDY_APPLICATION,
      targetId: updated.id,
      actorId,
      actorRole,
      meta: { from: current.status, to: updated.status, userId: current.userId },
      req,
    });

    if (status === "APPROVED" && current.status !== "APPROVED") {
      const existingVisa = await prisma.visaApplication.findFirst({
        where: { userId: current.userId, country: current.country },
        select: { id: true },
      });

      if (!existingVisa) {
        const visa = await prisma.visaApplication.create({
          data: { userId: current.userId, country: current.country, status: "REQUESTED" },
        });

        await logEvent({
          action: AuditAction.VISA_REQUESTED,
          targetType: AuditTarget.VISA_APPLICATION,
          targetId: visa.id,
          actorId,
          actorRole,
          meta: { userId: current.userId, country: current.country, via: "auto_on_approval" },
          req,
        });
      }
    }

    return NextResponse.json({ success: true, updated });
  } catch (err) {
    console.error("Failed to update study application status:", err);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}
