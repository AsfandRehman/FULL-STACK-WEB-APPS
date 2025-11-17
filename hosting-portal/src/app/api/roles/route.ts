// app/api/roles/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { gate } from "@/lib/gate";
import { RoleCreateSchema } from "@/lib/zod/role";

export async function GET(req: Request) {
  // Match your seed permission key
  const g = await gate(req as any, "roles_view");
  if (!g.ok) return NextResponse.json({ error: g.error }, { status: g.status });

  const roles = await prisma.role.findMany({
    select: { id: true, name: true, description: true },
    orderBy: { id: "asc" },
  });

  return NextResponse.json(roles);
}

export async function POST(req: Request) {
  // Match your seed permission key
  const g = await gate(req as any, "roles_create");
  if (!g.ok) return NextResponse.json({ error: g.error }, { status: g.status });

  const body = await req.json();
  const parsed = RoleCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { name, description } = parsed.data;

  try {
    const role = await prisma.role.create({
      data: {
        name,
        description: description ?? null,
      },
      select: { id: true, name: true, description: true },
    });

    return NextResponse.json(role, { status: 201 });
  } catch (err: any) {
    // Unique constraint (name)
    if (err?.code === "P2002") {
      return NextResponse.json(
        { error: "Role with this name already exists" },
        { status: 409 }
      );
    }
    console.error("POST /api/roles error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
