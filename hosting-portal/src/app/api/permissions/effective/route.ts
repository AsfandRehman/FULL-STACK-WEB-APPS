import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userIdParam = searchParams.get("userId");
  if (!userIdParam) return NextResponse.json({ error: "userId is required" }, { status: 400 });

  const userId = Number(userIdParam);
  // (We can import from the other file, but duplicating minimal logic avoids cross-file imports.)
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      roles: { include: { role: { include: { permLinks: { include: { permission: true } } } } } },
    },
  });
  if (!user) return NextResponse.json({ keys: [] });

  if (user.type === "ADMIN") {
    const all = await prisma.permission.findMany({ where: { isActive: true }, select: { key: true } });
    return NextResponse.json({ keys: all.map((p) => p.key) });
  }

  const ut = await prisma.userTypePermission.findMany({
    where: { userType: user.type },
    include: { permission: { select: { key: true } } },
  });
  const roleKeys = user.roles.flatMap((ur) => ur.role.permLinks.map((rp) => rp.permission.key));
  const combined = new Set<string>([...ut.map((x) => x.permission.key), ...roleKeys]);

  const overrides = await prisma.userPermissionOverride.findMany({
    where: { userId },
    include: { permission: { select: { key: true } } },
  });
  for (const ov of overrides) {
    if (ov.allow) combined.add(ov.permission.key);
    else combined.delete(ov.permission.key);
  }

  return NextResponse.json({ keys: Array.from(combined) });
}
