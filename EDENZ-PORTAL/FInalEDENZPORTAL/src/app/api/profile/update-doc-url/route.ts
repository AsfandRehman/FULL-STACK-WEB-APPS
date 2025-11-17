// src/app/api/profile/update-doc-url/route.ts
export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

function isHttpUrl(s: string) {
  try {
    const u = new URL(s);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const user = session?.user as { id?: string | number; role?: string } | undefined;

    if (!user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (user.role !== "STUDENT") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { documentId, url } = await req.json();

    if (!documentId || typeof documentId !== "number") {
      return NextResponse.json({ error: "documentId required" }, { status: 400 });
    }
    if (!url || !isHttpUrl(url)) {
      return NextResponse.json({ error: "Valid http(s) URL required" }, { status: 400 });
    }

    const doc = await prisma.document.findUnique({ where: { id: documentId } });
    if (!doc || doc.userId !== Number(user.id)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.document.update({ where: { id: documentId }, data: { url } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Update URL error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
