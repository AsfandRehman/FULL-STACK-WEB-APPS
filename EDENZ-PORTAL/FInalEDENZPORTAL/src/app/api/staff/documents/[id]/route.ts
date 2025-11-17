// app/api/staff/documents/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logEvent } from "@/lib/audit";
import { getActor } from "@/lib/auth-actor";
import { AuditAction, AuditTarget } from "@prisma/client";

type Params = { params: { id: string } };

export async function PUT(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id: idParam } = await ctx.params;        // <-- await the params
    const id = Number(idParam);
    if (!id || Number.isNaN(id)) {
      return NextResponse.json({ error: "Invalid document id" }, { status: 400 });
    }

    const { type, url } = await req.json();
    if (!type || typeof type !== "string") {
      return NextResponse.json({ error: "Field 'type' is required" }, { status: 400 });
    }

    const updated = await prisma.document.update({
      where: { id },
      data: { type, url: (url ?? "").trim() ? String(url).trim() : null },
    });

    const { actorId, actorRole } = await getActor();
    await logEvent({
      action: AuditAction.DOCUMENT_UPDATED,
      targetType: AuditTarget.DOCUMENT,
      targetId: updated.id,
      actorId,
      actorRole,
      meta: { forUserId: updated.userId, type: updated.type, url: updated.url },
      req,
    });

    return NextResponse.json(updated, { status: 200 });
  } catch (err: any) {
    if (err?.code === "P2025") {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }
    console.error("[UPDATE_DOCUMENT]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export const PATCH = PUT;
