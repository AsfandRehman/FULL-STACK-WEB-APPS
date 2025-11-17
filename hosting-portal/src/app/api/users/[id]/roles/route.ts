import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { gate } from "@/lib/gate";

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const g = await gate(req as any, "users.update");
  if (!g.ok) return NextResponse.json({ error: g.error }, { status: g.status });

  const { roleIds } = await req.json();
  if (!Array.isArray(roleIds)) return NextResponse.json({ error: "roleIds must be number[]" }, { status: 400 });

  const userId = Number(params.id);
  await prisma.userRole.deleteMany({ where: { userId } });
  if (roleIds.length) {
    await prisma.userRole.createMany({
      data: roleIds.map((rid: number) => ({ userId, roleId: Number(rid) })),
      skipDuplicates: true,
    });
  }
  return NextResponse.json({ ok: true });
}
