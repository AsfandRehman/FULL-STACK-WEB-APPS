import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { gate } from "@/lib/gate";
import { RoleUpdateSchema } from "@/lib/zod/role";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const g = await gate(req as any, "roles.update");
  if (!g.ok) return NextResponse.json({ error: g.error }, { status: g.status });
  const body = await req.json();
  const parsed = RoleUpdateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const role = await prisma.role.update({
    where: { id: Number(params.id) },
    data: parsed.data,
  });
  return NextResponse.json(role);
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const g = await gate(req as any, "roles.delete");
  if (!g.ok) return NextResponse.json({ error: g.error }, { status: g.status });
  await prisma.role.delete({ where: { id: Number(params.id) } });
  return NextResponse.json({ ok: true });
}
