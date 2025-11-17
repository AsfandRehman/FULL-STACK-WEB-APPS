// app/api/staff/delete-document/route.ts  (if this is the file; if not, keep your path)
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logEvent } from "@/lib/audit";
import { getActor } from "@/lib/auth-actor";
import { AuditAction, AuditTarget } from "@prisma/client";

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const idParam = searchParams.get("id");
    if (!idParam) return NextResponse.json({ error: "Missing document ID" }, { status: 400 });

    const id = Number(idParam);
    const deleted = await prisma.document.delete({ where: { id } });

    const { actorId, actorRole } = await getActor();
    await logEvent({
      action: AuditAction.DOCUMENT_DELETED,
      targetType: AuditTarget.DOCUMENT,
      targetId: id,
      actorId,
      actorRole,
      meta: { forUserId: deleted.userId, type: deleted.type, url: deleted.url },
      req,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[DELETE_DOCUMENT]", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
