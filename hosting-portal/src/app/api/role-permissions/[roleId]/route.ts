// src/app/api/role-permissions/[roleId]/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { gate } from "@/lib/gate";
import { RolePermsSetSchema } from "@/lib/zod/permission";

export async function GET(req: Request, { params }: { params: { roleId: string } }) {
  const g = await gate(req as any, "rolePermissions.read");
  if (!g.ok) return NextResponse.json({ error: g.error }, { status: g.status });

  const roleId = Number(params.roleId);
  const rows = await prisma.rolePermission.findMany({
    where: { roleId },
    select: { permissionId: true },
  });
  return NextResponse.json({ permissionIds: rows.map(r => r.permissionId) });
}

export async function PUT(req: Request, { params }: { params: { roleId: string } }) {
  const g = await gate(req as any, "rolePermissions.update");
  if (!g.ok) return NextResponse.json({ error: g.error }, { status: g.status });

  const roleId = Number(params.roleId);
  const { permissionIds } = RolePermsSetSchema.parse(await req.json());

  await prisma.$transaction([
    prisma.rolePermission.deleteMany({ where: { roleId } }),
    ...(permissionIds.length
      ? [prisma.rolePermission.createMany({
          data: permissionIds.map(pid => ({ roleId, permissionId: pid })),
          skipDuplicates: true,
        })]
      : []),
  ]);

  return NextResponse.json({ ok: true });
}
