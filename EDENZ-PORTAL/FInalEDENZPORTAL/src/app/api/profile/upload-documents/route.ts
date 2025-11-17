// src/app/api/profile/upload-documents/route.ts
export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { writeFile } from "fs/promises";
import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const user = session?.user as { id?: string | number; role?: string } | undefined;

    if (!user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const formData = await req.formData();
    const type = String(formData.get("type") || "");
    const file = formData.get("file") as File | null;
    const studentIdStr = String(formData.get("studentId") || "");

    if (!type || !file) {
      return NextResponse.json({ error: "Missing document type or file" }, { status: 400 });
    }

    let ownerUserId: number | null = null;
    if (user.role === "STAFF" || user.role === "ADMIN") {
      const sid = Number(studentIdStr);
      if (!sid) {
        return NextResponse.json({ error: "studentId is required for staff uploads" }, { status: 400 });
      }
      ownerUserId = sid;
    } else if (user.role === "STUDENT") {
      ownerUserId = Number(user.id);
    } else {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const safeName = file.name.replace(/[^\w.\-]+/g, "_");
    const fileName = `${type}_${randomUUID()}_${safeName}`;
    const filePath = path.join(uploadDir, fileName);
    await writeFile(filePath, buffer);

    const publicUrl = `/uploads/${fileName}`;

    const document = await prisma.document.create({
      data: {
        userId: ownerUserId,
        type,
        url: publicUrl, // make the uploaded file viewable
      },
      select: { id: true, type: true, url: true, uploadedAt: true },
    });

    return NextResponse.json({ success: true, document });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const user = session?.user as { id?: string | number; role?: string } | undefined;

    if (!user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    let ownerUserId: number;
    if (user.role === "STUDENT") {
      ownerUserId = Number(user.id);
    } else if (user.role === "STAFF" || user.role === "ADMIN") {
      // Optional: allow staff/admin to read docs for a student via ?userId=#
      const query = new URL(req.url).searchParams;
      const sid = Number(query.get("userId") || 0);
      if (!sid) return NextResponse.json({ error: "userId is required" }, { status: 400 });
      ownerUserId = sid;
    } else {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const documents = await prisma.document.findMany({
      where: { userId: ownerUserId },
      select: { id: true, type: true, url: true, uploadedAt: true },
      orderBy: { uploadedAt: "desc" },
    });

    return NextResponse.json({ success: true, documents });
  } catch (error) {
    console.error("Fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch documents" }, { status: 500 });
  }
}
