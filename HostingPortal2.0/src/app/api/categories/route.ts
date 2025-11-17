import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { withPermission } from "@/lib/withPermission";
import { z } from "zod";

export const dynamic = "force-dynamic";

async function listCategories() {
  const categories = await prisma.clientPackageCategory.findMany({
    orderBy: { name: "asc" },
    include: { packages: { orderBy: { name: "asc" } } },
  });
  return NextResponse.json({ ok: true, data: categories });
}

const CreateCategorySchema = z.object({
  name: z.string().min(2).max(100),
});

async function createCategory(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const parsed = CreateCategorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { name } = parsed.data;

  const exists = await prisma.clientPackageCategory.findUnique({ where: { name } });
  if (exists) {
    return NextResponse.json(
      { ok: false, error: "Category already exists" },
      { status: 409 }
    );
  }

  const created = await prisma.clientPackageCategory.create({ data: { name } });
  return NextResponse.json({ ok: true, data: created }, { status: 201 });
}

export const GET = withPermission("packages", "view", listCategories);
export const POST = withPermission("packages", "create", createCategory);