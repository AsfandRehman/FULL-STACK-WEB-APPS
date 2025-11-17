export type Action = string; // e.g. "read", "read.own", "create", "update", "delete", "*"

function split(perm: string) {
  const sep = perm.includes(":") ? ":" : ".";
  const [resource, ...rest] = perm.split(sep);
  const action = rest.join(".") || "read";
  return { resource: resource.toLowerCase(), action: action.toLowerCase() };
}

function matchAction(granted: string, needed: string) {
  if (granted === "*") return true;
  if (needed === "*") return granted === "*";
  // exact match OR wildcard suffix like "read.*"
  if (granted === needed) return true;
  if (granted.endsWith(".*")) {
    const base = granted.slice(0, -2);
    return needed === base || needed.startsWith(base + ".");
  }
  return false;
}

export function hasPermission(userPerms: string[], required: string) {
  const need = split(required);
  for (const p of userPerms) {
    const g = split(p);
    const resourceOk = g.resource === "*" || g.resource === need.resource || need.resource.startsWith(g.resource + ".");
    const actionOk = matchAction(g.action, need.action);
    if (resourceOk && actionOk) return true;
  }
  return false;
}

export function hasAny(userPerms: string[], anyOf: string[]) {
  return anyOf.some((req) => hasPermission(userPerms, req));
}
