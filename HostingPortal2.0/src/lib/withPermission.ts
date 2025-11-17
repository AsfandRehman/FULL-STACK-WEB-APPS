// lib/withPermission.ts
import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

// 🔑 Use the SAME normalizers/builders you used while writing token.perms
import { canonResource, actionKey, altActionKey } from "@/lib/rbac-norm";

/** Accepts both main + alt key shapes and simple wildcards */
function has(perms: string[], resource: string, action: string) {
  if (!Array.isArray(perms) || perms.length === 0) return false;

  // super access flag emitted by your JWT builder
  if (perms.includes("all_access")) return true;

  const R = canonResource(resource);               // <- SAME normalization
  const a = (action || "").trim().toLowerCase();

  // exact
  if (perms.includes(actionKey(R, a))) return true;     // e.g. ranks_view
  if (perms.includes(altActionKey(R, a))) return true;  // e.g. view_ranks

  // lightweight wildcard support (optional but handy)
  if (perms.includes(actionKey(R, "*"))) return true;       // ranks_*
  if (perms.includes(altActionKey("*", R))) return true;     // *_ranks
  if (perms.includes("*_*")) return true;                    // global

  return false;
}

export function withPermission<
  A extends "view" | "create" | "update" | "delete" | string
>(resource: string, action: A,
  handler: (req: NextRequest, ctx: any) => Promise<Response> | Response
) {
  return async (req: NextRequest, ctx: any) => {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }

    const perms: string[] = ((token as any)?.perms as string[]) || [];

    if (!has(perms, resource, String(action))) {
      // Optional: uncomment to debug mismatches quickly
      // console.warn("[RBAC] Forbidden", { need: { resource, action }, perms });
      return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
    }

    return handler(req, ctx);
  };
}
