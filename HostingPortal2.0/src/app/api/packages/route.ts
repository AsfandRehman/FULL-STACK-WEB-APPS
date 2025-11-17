import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { withPermission } from "@/lib/withPermission";
import { z } from "zod";

export const dynamic = "force-dynamic";

const CreatePackageSchema = z.object({
  categoryId: z.union([z.number(), z.string()]).transform((v) => Number(v)).pipe(z.number().int().positive()),
  name: z.string().min(2).max(120),
  expectedAmount: z.union([z.number(), z.string()]).transform((v) => Number(v)),
});

async function createPackage(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const parsed = CreatePackageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { categoryId, name, expectedAmount } = parsed.data;

  const category = await prisma.clientPackageCategory.findUnique({ where: { id: categoryId } });
  if (!category) {
    return NextResponse.json({ ok: false, error: "Category not found" }, { status: 404 });
  }

  const created = await prisma.clientPackage.create({
    data: { categoryId, name, expectedAmount },
  });

  return NextResponse.json({ ok: true, data: created }, { status: 201 });
}

async function listPackages() {
  const packs = await prisma.clientPackage.findMany({
    orderBy: [{ categoryId: "asc" }, { name: "asc" }],
  });
  return NextResponse.json({ ok: true, data: packs });
}

export const POST = withPermission("packages", "create", createPackage);
export const GET = withPermission("packages", "view", listPackages);