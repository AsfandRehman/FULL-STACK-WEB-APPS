"use client";
import Link from "next/link";

/* ---------------------------------------------
   Normalizers
----------------------------------------------*/

/** Normalize any permission value to a comparable lowercased key. */
function toKey(p: any): string | null {
  if (!p) return null;
  if (typeof p === "string") return p.trim().toLowerCase();
  if (typeof p === "object" && p.key) return String(p.key).trim().toLowerCase();
  // legacy shapes (resource/action) → "resource.action" -> also accept but convert to underscore
  if (p.resource && p.action) {
    return `${String(p.resource)}_${String(p.action)}`.toLowerCase();
  }
  if (p.code) {
    // If some places still store "clients.read", convert to "clients_view"
    const code = String(p.code).toLowerCase();
    if (code.includes(".")) {
      const [res, act] = code.split(".");
      return `${res}_${dotActionToUnderscore(act)}`;
    }
    return code;
  }
  return null;
}

/** Map common dot actions to underscore equivalents for safety. */
function dotActionToUnderscore(action: string) {
  switch (action) {
    case "read":
    case "view":
    case "list":
    case "index":
    case "show":
      return "view";
    case "create":
    case "add":
      return "create";
    case "update":
    case "edit":
      return "update";
    case "delete":
    case "remove":
      return "delete";
    default:
      return action.replaceAll(".", "_");
  }
}

/* ---------------------------------------------
   Permission checks (aligned to your seed)
----------------------------------------------*/

/** Treat these as global admin wildcards. */
function hasAllAccess(userKeys: Set<string>) {
  // seed grants ADMIN → RolePermission with Permission.key = "all_access"
  return (
    userKeys.has("all_access") ||
    userKeys.has("admin.*") ||   // optional legacy tolerance
    userKeys.has("*")            // optional legacy tolerance
  );
}

/** For a given resource, do we have any "view" capability? */
function canViewResource(userKeys: Set<string>, resource: string) {
  if (hasAllAccess(userKeys)) return true;

  const r = resource.toLowerCase();

  // Canonical underscore keys from your seed
  const viewish = new Set<string>([
    `${r}_view`,   // e.g., clients_view, users_view, roles_view, permissions_view, form_view
  ]);

  // Accept a few synonyms (if some roles still carry old patterns)
  // e.g., "clients.read" → "clients_view", "clients.view" → "clients_view"
  for (const candidate of [
    `${r}.read`,
    `${r}.view`,
    `${r}.list`,
    `${r}.index`,
    `${r}.show`,
  ]) {
    const normalized = toKey({ code: candidate }); // becomes `${r}_view`
    if (normalized) viewish.add(normalized);
  }

  // Also accept resource wildcards if you ever add them later (e.g., "clients_*")
  // and dot wildcards (legacy), converted to underscore form
  for (const key of userKeys) {
    if (viewish.has(key)) return true;
    if (key === `${r}_*` || key === `${r}. *`.replace(" ", "")) return true;
    if (key === `${r}.view` || key === `${r}.read`) return true; // raw legacy
  }

  return false;
}

/* ---------------------------------------------
   Nav registry
   NOTE: resource ids must match your permission key prefixes
   (roles_view, permissions_view, users_view, clients_view, form_view)
----------------------------------------------*/

const NAV_RESOURCES: Array<{ resource: string; href: string; label: string }> = [
  { resource: "home",          href: "/",                    label: "Home" },            // show always (or gate if you want)
  { resource: "roles",         href: "/settings/roles",      label: "Roles" },
  { resource: "permissions",   href: "/settings/permissions",label: "Permissions" },
  { resource: "users",         href: "/settings/users",      label: "Users" },
  { resource: "clients",       href: "/settings/clients",    label: "Clients" },
  { resource: "form",          href: "/settings/forms",      label: "Form" },           // seed uses "form_view"
  // add more here (e.g., "teams", "packages", "tasks") and it will just work with *_view
];

/* ---------------------------------------------
   Component
----------------------------------------------*/

export default function AppSidebar({ me }: { me: any }) {
  // Build a normalized set of permission keys the user has.
  // Accept strings, objects with { key }, or legacy shapes.
  const userKeys = new Set(
    (me?.permissions ?? [])
      .map(toKey)
      .filter(Boolean) as string[]
  );

  // If admin has only "all_access", this shows EVERY tab.
  const items = NAV_RESOURCES.filter(
    (item) => item.resource === "home" || canViewResource(userKeys, item.resource)
  );

  return (
    <aside className="w-64 border-r bg-white hidden md:block">
      <div className="p-4 text-lg font-semibold">Hosting Portal</div>
      <nav className="p-2 space-y-1">
        {items.map((it) => (
          <Link
            key={it.href}
            href={it.href}
            className="block px-3 py-2 rounded hover:bg-gray-100 text-sm font-medium"
          >
            {it.label}
          </Link>
        ))}
      </nav>

      {/* DEBUG: uncomment temporarily to inspect what the component sees
      <pre className="m-2 p-2 text-[11px] bg-slate-50 border rounded overflow-auto max-h-56">
        {JSON.stringify({ userKeys: [...userKeys] }, null, 2)}
      </pre>
      */}
    </aside>
  );
}
