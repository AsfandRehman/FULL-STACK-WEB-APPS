// app/middleware.ts
import { NextResponse, NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { canonResource, actionKey, altActionKey, TOP_LEVEL_RESOURCES } from "@/lib/rbac-norm";

type Action = "view" | "create" | "update" | "delete" | "any";

const METHOD_TO_ACTION = {
  GET: "view",
  POST: "create",
  PUT: "update",
  PATCH: "update",
  DELETE: "delete",
} as const;

const PUBLIC_API_PREFIXES = ["/api/auth", "/api/me/permissions", "/api/debug"];
const PUBLIC_PAGES = ["/", "/login", "/403", "/404"];
const ALWAYS_ACCESSIBLE = ["/dashboard"]; // Pages accessible to all authenticated users
const EMPLOYEE_ROUTE_PREFIX = "/employee/";

const KNOWN_RESOURCES = new Set<string>(TOP_LEVEL_RESOURCES);

function cleanPath(pathname: string) {
  const base = pathname.split("?")[0].split("#")[0];
  let p = base.replace(/\/{2,}/g, "/");
  if (p.length > 1) p = p.replace(/\/+$/, "");
  return p;
}

// Strip Next.js route groups like /(console)/
function stripRouteGroups(pathname: string) {
  return pathname
    .split("/")
    .filter((seg) => seg && !(seg.startsWith("(") && seg.endsWith(")")))
    .join("/")
    .replace(/^/, "/");
}

function hasPerm(perms: string[], resource: string, action: Exclude<Action, "any">) {
  if (perms.includes("all_access")) return true;
  const k1 = actionKey(resource, action); // e.g. roles_create
  const k2 = altActionKey(resource, action); // e.g. create_roles
  return perms.includes(k1) || perms.includes(k2);
}

function hasAnyPerm(perms: string[], resource: string) {
  if (perms.includes("all_access")) return true;
  return (["view", "create", "update", "delete"] as const).some((a) => hasPerm(perms, resource, a));
}

/**
 * /users/new      -> users:create
 * /users/add      -> users:create
 * /users/123/edit -> users:update
 * /users/123      -> users:view
 * /users          -> users:any
 */
function derivePageRule(pathname: string): { resource?: string; action?: Action } {
  const p = stripRouteGroups(cleanPath(pathname));
  const parts = p.split("/").filter(Boolean);
  if (parts.length === 0) return {};

  const [root, seg2, seg3] = parts;
  const resource = canonResource(root);

  if (seg2 === "new" || seg2 === "add") return { resource, action: "create" };
  if (seg3 === "edit") return { resource, action: "update" };
  if (seg2 && !seg3) return { resource, action: "view" };
  if (!seg2) return { resource, action: "any" };
  return { resource, action: "any" };
}

function firstPermittedPath(perms: string[], userType?: string, roleName?: string) {
  if (userType === "EMPLOYEE" && roleName) return `/employee/${roleName.toLowerCase()}`;
  if (userType === "CLIENT") return "/client";
  return "/dashboard";
}

export async function middleware(req: NextRequest) {
  const path = cleanPath(req.nextUrl.pathname);

  // ── API GUARDS (top-level type checks first) ──────────────────────────────
  if (path.startsWith("/api/")) {
    // public API passthrough
    if (PUBLIC_API_PREFIXES.some((p) => path.startsWith(p))) {
      return NextResponse.next();
    }

    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
    const userType = (token as any).type as "ADMIN" | "EMPLOYEE" | "CLIENT" | undefined;

    // 1) Client API routes — only CLIENTS allowed
    if (path.startsWith("/api/client/")) {
      if (userType === "CLIENT") return NextResponse.next();
      return NextResponse.json({ ok: false, error: "Forbidden - Clients only" }, { status: 403 });
    }

    // 2) Staff API routes — only ADMIN/EMPLOYEE allowed (and RBAC by resource)
    if (path.startsWith("/api/")) {
      if (userType !== "ADMIN" && userType !== "EMPLOYEE") {
        return NextResponse.json({ ok: false, error: "Forbidden - Staff only" }, { status: 403 });
      }

      // Existing RBAC-by-resource for staff APIs
      const seg = path.split("/")[2]; // /api/<seg>/...
      const resource = seg ? canonResource(seg) : undefined;

      // Unknown API resource → fail-closed
      if (!resource || !KNOWN_RESOURCES.has(resource)) {
        return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
      }

      const perms: string[] = (token as any).perms || [];
      const method = req.method.toUpperCase() as keyof typeof METHOD_TO_ACTION;
      const action = METHOD_TO_ACTION[method];
      if (!action) {
        return NextResponse.json({ ok: false, error: "Method Not Allowed" }, { status: 405 });
      }

      if (!hasPerm(perms, resource, action)) {
        return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
      }

      return NextResponse.next();
    }
  }

  // ── PAGE GUARDS ───────────────────────────────────────────────────────────
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  // Authenticated user visiting /login → send to appropriate dashboard
  if (token && path === "/login") {
    const userType = (token as any).type as string | undefined;
    const roleName = (token as any).roleName as string | undefined;
    const url = req.nextUrl.clone();
    url.pathname = firstPermittedPath([], userType, roleName);
    url.search = "";
    return NextResponse.redirect(url);
  }

  // public pages
  if (PUBLIC_PAGES.includes(path)) return NextResponse.next();

  // require auth for everything else
  if (!token) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  const userType = (token as any).type as "ADMIN" | "EMPLOYEE" | "CLIENT" | undefined;
  const roleName = (token as any).roleName as string | undefined;

  // allow employee pages for employees
  if (path.startsWith(EMPLOYEE_ROUTE_PREFIX) && userType === "EMPLOYEE") {
    return NextResponse.next();
  }

  // allow client pages for clients
  if (path.startsWith("/client") && userType === "CLIENT") {
    return NextResponse.next();
  }

  // allow certain pages for all authenticated users
  if (ALWAYS_ACCESSIBLE.includes(path)) {
    return NextResponse.next();
  }

  // RBAC for staff console pages
  const perms: string[] = (token as any).perms || [];
  const { resource, action } = derivePageRule(path);

  if (resource && action) {
    // Unknown resource → send user to a safe page
    if (!KNOWN_RESOURCES.has(resource)) {
      const url = req.nextUrl.clone();
      url.pathname = firstPermittedPath(perms, userType, roleName);
      url.search = "";
      return NextResponse.redirect(url);
    }

    // Special case: dashboard always accessible
    if (resource === "dashboard") {
      return NextResponse.next();
    }

    const allowed = action === "any" ? hasAnyPerm(perms, resource) : hasPerm(perms, resource, action);
    if (allowed) return NextResponse.next();

    // denied → redirect to first permitted page
    const url = req.nextUrl.clone();
    url.pathname = firstPermittedPath(perms, userType, roleName);
    url.search = "";
    return NextResponse.redirect(url);
  }

  // Non-resource pages → allow
  return NextResponse.next();
}

export const config = {
  // cover API, console route groups, client pages, and general app pages
  matcher: [
    "/api/:path*",
    "/(console)/:path*",
    "/client/:path*",
    "/((?!_next|static|.*\\..*|favicon.ico).*)",
  ],
};
