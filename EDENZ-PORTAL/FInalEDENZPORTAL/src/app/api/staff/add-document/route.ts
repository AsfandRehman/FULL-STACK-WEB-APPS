// app/api/staff/add-document/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logEvent } from "@/lib/audit";
import { getActor } from "@/lib/auth-actor";
import { AuditAction, AuditTarget } from "@prisma/client";

export async function POST(req: NextRequest) {
  try {
    const { userId, type, url } = await req.json();
    if (!userId || !type) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const doc = await prisma.document.create({
      data: { userId, type, url: (url ?? "").trim() || null },
    });

    const { actorId, actorRole } = await getActor();
    await logEvent({
      action: AuditAction.DOCUMENT_ADDED,
      targetType: AuditTarget.DOCUMENT,
      targetId: doc.id,
      actorId,
      actorRole,
      meta: { forUserId: userId, type: doc.type, url: doc.url },
      req,
    });

    return NextResponse.json(doc);
  } catch (error) {
    console.error("Add document error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
