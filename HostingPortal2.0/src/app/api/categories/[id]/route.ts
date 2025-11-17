// /app/api/categories/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withPermission } from "@/lib/withPermission";
import { z } from "zod";

const Id = z.coerce.number().int().positive();
const Patch = z.object({ name: z.string().min(2).max(100) });

async function PATCH_(req: NextRequest, { params }: { params: { id: string }}) {
  const id = Id.parse(params.id);
  const data = Patch.parse(await req.json());
  const updated = await prisma.clientPackageCategory.update({ where: { id }, data });
  return NextResponse.json({ ok: true, data: updated });
}
async function DELETE_(_req: NextRequest, { params }: { params: { id: string }}) {
  const id = Id.parse(params.id);
  const deleted = await prisma.clientPackageCategory.delete({ where: { id }});
  return NextResponse.json({ ok: true, data: deleted });
}
export const PATCH = withPermission("packages", "update", PATCH_);
export const DELETE = withPermission("packages", "delete", DELETE_);
