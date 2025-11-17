import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withPermission } from "@/lib/withPermission";
import { z } from "zod";

export const dynamic = "force-dynamic";

// Validate and coerce the path id
const Id = z.coerce.number().int().positive();

// Partial update schema; require at least one key
const PatchSchema = z
  .object({
    name: z.string().min(2).max(120).optional(),
    expectedAmount: z.union([z.number(), z.string()]).transform((v) => (v === undefined ? undefined : Number(v))).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field (name, expectedAmount) must be provided",
  });

async function PATCH_(req: NextRequest, { params }: { params: { id: string } }) {
  const id = Id.parse(params.id);
  const payload = PatchSchema.parse(await req.json());

  const updated = await prisma.clientPackage.update({
    where: { id },
    data: payload,
  });

  return NextResponse.json({ ok: true, data: updated });
}

async function DELETE_(_req: NextRequest, { params }: { params: { id: string } }) {
  const id = Id.parse(params.id);

  // If there are FKs referencing this package elsewhere, this will throw.
  const deleted = await prisma.clientPackage.delete({
    where: { id },
  });

  return NextResponse.json({ ok: true, data: deleted });
}

export const PATCH = withPermission("packages", "update", PATCH_);
export const DELETE = withPermission("packages", "delete", DELETE_);
