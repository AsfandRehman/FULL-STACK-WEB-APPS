// src/app/api/permissions/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// ---------- GET: definitions (+selected) ----------
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const roleId = searchParams.get("roleId");
  const userId = searchParams.get("userId");

  // 1) Load groups + permissions for the UI (no isActive in schema)
  const groups = await prisma.permissionGroup.findMany({
    orderBy: { id: "asc" },
    include: {
      permissions: {
        orderBy: { id: "asc" },
        select: { id: true, key: true, description: true },
      },
    },
  });

  const defs = groups.map((g) => ({
    key: g.key,
    title: g.title,
    permissions: g.permissions.map((p) => ({
      key: p.key,
      label: p.description ?? p.key,
    })),
  }));

  // 2) Selected keys
  let selectedKeys = new Set<string>();

  if (roleId) {
    const rid = Number(roleId);
    const rp = await prisma.rolePermission.findMany({
      where: { roleId: rid },
      include: { permission: { select: { key: true } } },
    });
    rp.forEach((x) => selectedKeys.add(x.permission.key));
  } else if (userId) {
    selectedKeys = await getEffectivePermissionKeys(Number(userId));
  }

  return NextResponse.json({
    groups: defs,
    selected: Array.from(selectedKeys),
  });
}

// ---------- POST: assign ----------
export async function POST(req: NextRequest) {
  const body = await req.json();

  // ROLE assignment (replace all permissions for the role)
  if (body?.mode === "ROLE") {
    const roleId = Number(body.roleId);
    const keys: string[] = body.keys ?? [];

    const perms = await prisma.permission.findMany({
      where: { key: { in: keys } },
      select: { id: true },
    });

    await prisma.$transaction([
      prisma.rolePermission.deleteMany({ where: { roleId } }),
      ...perms.map((p) =>
        prisma.rolePermission.create({
          data: { roleId, permissionId: p.id },
        })
      ),
    ]);

    return NextResponse.json({ ok: true, assignedCount: perms.length } as const);
  }

  // Other modes are not supported with current schema
  return NextResponse.json(
    { ok: false, error: "Unsupported mode for current schema (only ROLE is available)" } as const,
    { status: 400 }
  );
}

/* ================================
 * Helpers
 * ================================ */
async function getEffectivePermissionKeys(userId: number): Promise<Set<string>> {
  // Load user with roles -> role -> permLinks -> permission
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      roles: {
        include: {
          role: {
            include: {
              permLinks: { include: { permission: true } },
            },
          },
        },
      },
    },
  });
  if (!user) return new Set();

  // ADMIN shortcut: all permissions (matches your enum UserType.ADMIN)
  if (user.type === "ADMIN") {
    const all = await prisma.permission.findMany({ select: { key: true } });
    return new Set(all.map((p) => p.key));
  }

  // Effective = union of role permissions
  const keys = new Set<string>();
  for (const ur of user.roles) {
    for (const rp of ur.role.permLinks) {
      keys.add(rp.permission.key);
    }
  }
  return keys;
}
