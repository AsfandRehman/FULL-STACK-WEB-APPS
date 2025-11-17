// lib/gate.ts
import type { NextRequest } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { hasPermission } from "./permissions";

type GateResult =
  | { ok: true; user: any }
  | { ok: false; status: 401 | 403; error: string };

// Optional aliases if you still call dot-style codes in some places
const ALIAS: Record<string, string> = {
  "roles.read": "roles_view",
  "roles.create": "roles_create",
  "roles.update": "roles_update",
  "roles.delete": "roles_delete",
  // add more as needed
};

function normalizeCode(code: string) {
  // prefer explicit alias; otherwise convert dots → underscores
  return ALIAS[code] ?? code.replaceAll(".", "_");
}

function normalizePerms(perms: string[] = []): Set<string> {
  const set = new Set<string>();
  for (const p of perms) {
    set.add(p);
    // also add a normalized variant (dot→underscore) so either style works
    set.add(p.replaceAll(".", "_"));
  }
  return set;
}

export async function gate(
  req: NextRequest | Request,
  code: string
): Promise<GateResult> {
  // get the logged-in user from your session util
  const me =
    "cookies" in req
      ? await getSessionUser(req as NextRequest)
      : await getSessionUser();

  if (!me) return { ok: false, status: 401, error: "Unauthorized" };

  // 1) ADMIN short-circuit (your schema uses enum UserType with ADMIN)
  if (me.type === "ADMIN") return { ok: true, user: me };

  // 2) Wildcard short-circuit
  const permsSet = normalizePerms(me.permissions ?? []);
  if (permsSet.has("all_access")) return { ok: true, user: me };

  // 3) Exact match (supports dot or underscore styles)
  const want = normalizeCode(code);
  if (permsSet.has(want)) return { ok: true, user: me };

  // 4) Fallback to your existing helper (kept for compatibility)
  //    Try both raw and normalized keys.
  const allowed =
    hasPermission(Array.from(permsSet), code) ||
    hasPermission(Array.from(permsSet), want);

  if (!allowed) return { ok: false, status: 403, error: "Forbidden" };
  return { ok: true, user: me };
}

export async function requirePerm(req: NextRequest | Request, code: string) {
  const g = await gate(req, code);
  if (!g.ok) {
    const err = new Error(g.error) as any;
    err.status = g.status;
    throw err;
  }
  return g.user;
}
