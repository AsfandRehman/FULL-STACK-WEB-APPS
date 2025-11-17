// app/api/users/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { gate } from "@/lib/gate";
import { UserCreateSchema } from "@/lib/zod/user";
import { hashPassword } from "@/lib/hash";
import { UserType } from "@prisma/client";

export async function GET(req: Request) {
  const g = await gate(req as any, "users_view");
  if (!g.ok) return NextResponse.json({ error: g.error }, { status: g.status });

  const users = await prisma.user.findMany({
    where: { type: { in: [UserType.EMPLOYEE, UserType.ADMIN] } }, // exclude CLIENT
    orderBy: { id: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
      type: true,
      roles: { select: { role: { select: { name: true } } } },
    },
  });

  return NextResponse.json(users);
}

export async function POST(req: Request) {
  const g = await gate(req as any, "users_create");
  if (!g.ok) return NextResponse.json({ error: g.error }, { status: g.status });

  const body = await req.json();
  const parsed = UserCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { name, email, password, type, roleIds } = parsed.data;

  try {
    const user = await prisma.user.create({
      data: {
        name,
        email: String(email).toLowerCase(),
        password: await hashPassword(password),
        type, // UserType.EMPLOYEE or UserType.ADMIN
        roles: roleIds?.length
          ? { create: roleIds.map((rid: number) => ({ roleId: rid })) }
          : undefined,
      },
      select: { id: true, name: true, email: true, type: true },
    });

    return NextResponse.json({ ok: true, user } as const, { status: 201 });
  } catch (err: any) {
    if (err?.code === "P2002") {
      // unique constraint (email)
      return NextResponse.json({ error: "Email already exists" }, { status: 409 });
    }
    console.error("POST /api/users error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
