// app/api/me/permissions/route.ts
import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { canonResource, actionKey, altActionKey, norm } from "@/lib/rbac-norm";

type Pair = { resource: string; action: string };

async function fetchPairsFromDB(userId?: string | number, email?: string | null): Promise<Pair[]> {
  const user = await prisma.user.findFirst({
    where: userId != null ? { id: userId as any } : email ? { email: email.toLowerCase() } : undefined,
    select: {
      id: true,
      type: true,
      employee: {
        select: {
          role: { select: { permission: { select: { resource: true, action: true } } } },
        },
      },
    },
  });

  let pairs: Pair[] =
    user?.employee?.role?.permission?.map((p) => ({ resource: p.resource, action: p.action })) ?? [];

  if (pairs.length === 0 && user?.type === "ADMIN") {
    // platform admin fallback
    pairs = [{ resource: "all", action: "access" }];
  }
  return pairs;
}

/** Accepts both styles (users_view / view_users), returns normalized flat list */
function normalizeFlat(permsIn: string[]): string[] {
  const out = new Set<string>();
  for (const p of permsIn) {
    if (!p) continue;
    if (p === "all_access") { out.add("all_access"); continue; }
    if (!p.includes("_")) continue;

    // try <res>_<act>
    let m = p.match(/^(.+?)_(view|create|update|delete|assign|request|access)$/i);
    if (m) {
      const R = canonResource(m[1]);
      const A = norm(m[2]);
      if (A === "access" && R === "all") { out.add("all_access"); continue; }
      out.add(actionKey(R, A));
      out.add(altActionKey(R, A));
      continue;
    }

    // try <act>_<res>
    m = p.match(/^(view|create|update|delete|assign|request|access)_(.+)$/i);
    if (m) {
      const A = norm(m[1]);
      const R = canonResource(m[2]);
      if (A === "access" && R === "all") { out.add("all_access"); continue; }
      out.add(actionKey(R, A));
      out.add(altActionKey(R, A));
      continue;
    }
  }
  return Array.from(out);
}

export async function GET(req: Request) {
  const token = await getToken({ req: req as any, secret: process.env.NEXTAUTH_SECRET });
  const tokenPerms: string[] = (token as any)?.perms ?? [];
  const tokenUserId = (token as any)?.id;
  const tokenEmail = (token as any)?.email ?? null;
  const tokenType = (token as any)?.type as "ADMIN" | "EMPLOYEE" | "CLIENT" | undefined;

  let flat: string[] = [];

  if (tokenPerms?.length) {
    flat = normalizeFlat(tokenPerms);
  } else {
    const session = await getServerSession(authOptions);
    const sessUserId =
      (session as any)?.user?.id ?? (session as any)?.user?.userId ?? tokenUserId;
    const sessEmail = (session as any)?.user?.email ?? tokenEmail;

    const pairs = await fetchPairsFromDB(sessUserId, sessEmail);
    if (pairs.some(p => norm(p.resource) === "all" && norm(p.action) === "access")) {
      flat = ["all_access"];
    } else {
      for (const p of pairs) {
        const R = canonResource(p.resource);
        const A = norm(p.action);
        if (!R || !A) continue;
        flat.push(actionKey(R, A), altActionKey(R, A));
      }
      flat = normalizeFlat(flat);
    }
  }

  if (!flat.length && tokenType === "ADMIN") flat = ["all_access"];

  return NextResponse.json({ permissions: flat }, { status: 200 });
}
