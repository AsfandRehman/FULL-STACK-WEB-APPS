// app/api/users/[id]/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { gate } from "@/lib/gate";
import { UserUpdateSchema } from "@/lib/zod/user";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const g = await gate(req as any, "users_view");
  if (!g.ok) return NextResponse.json({ error: g.error }, { status: g.status });

  const u = await prisma.user.findUnique({
    where: { id: Number(params.id) },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      type: true,
      roles: { select: { role: { select: { id: true, name: true } } } },
    },
  });

  if (!u) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(u);
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const g = await gate(req as any, "users_update");
  if (!g.ok) return NextResponse.json({ error: g.error }, { status: g.status });

  const body = await req.json();
  const parsed = UserUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  // Only update fields that exist in your schema
  const { name, email, phone, type } = parsed.data as {
    name?: string;
    email?: string;
    phone?: string | null;
    type?: any; // keep as your zod infers (likely UserType)
  };

  const u = await prisma.user.update({
    where: { id: Number(params.id) },
    data: {
      ...(name !== undefined ? { name } : {}),
      ...(email !== undefined ? { email: String(email).toLowerCase() } : {}),
      ...(phone !== undefined ? { phone } : {}),
      ...(type !== undefined ? { type } : {}),
      // Note: no isActive in schema; not updating roles here either
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      type: true,
    },
  });

  return NextResponse.json(u);
}
