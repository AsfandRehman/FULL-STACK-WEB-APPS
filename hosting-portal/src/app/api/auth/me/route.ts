// src/app/api/auth/me/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

/**
 * Returns the authenticated user plus a fresh, DB-driven
 * permissions array derived from Role → RolePermission → Permission.
 *
 * Shape:
 * {
 *   id, email, name, type, ...any other fields from getSessionUser(),
 *   permissions: string[] // e.g. ["clients.read", "clients.details.update", "*.*"]
 * }
 */
export async function GET() {
  const user = await getSessionUser(); // your existing helper (reads JWT/cookie)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Defensive: we need a numeric user.id to resolve roles/permissions
  const userId = (user as any).id;
  if (!userId) {
    // If your getSessionUser doesn't include id, update it to include id from JWT
    // For now, return the base user (no perms)
    return NextResponse.json({ ...user, permissions: [] });
  }

  // Pull all permissions via roles -> rolePermissions -> permission (DB only)
  const roles = await prisma.userRole.findMany({
    where: { userId: Number(userId) },
    include: {
      role: {
        include: {
          permLinks: { include: { permission: true } },
        },
      },
    },
  });

  const perms = new Set<string>();
  for (const ur of roles) {
    for (const rp of ur.role.permLinks) {
      const r = rp.permission.resource.toLowerCase();
      const a = rp.permission.action.toLowerCase();
      // Normalize to "resource.action"
      perms.add(`${r}.${a}`);
    }
  }

  return NextResponse.json({
    ...user,                      // whatever your getSessionUser returns (id, email, name, type, etc.)
    permissions: Array.from(perms) // fresh, DB-flattened, lowercased
  });
}
