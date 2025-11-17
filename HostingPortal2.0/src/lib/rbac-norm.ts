// lib/rbac-norm.ts

/** Lowercase + trim */
export function norm(x: string) {
  return (x || "").trim().toLowerCase();
}

/** snake: lowercase + replace ANY non-alphanumeric with "_" + collapse underscores */
export function snake(x: string) {
  return norm(x)
    .replace(/[^a-z0-9]+/g, "_") // everything not a-z0-9 -> "_"
    .replace(/^_+|_+$/g, "") // trim leading/trailing "_"
    .replace(/_{2,}/g, "_"); // collapse multiple "_"
}

/**
 * One place to fix singular/plural/legacy names.
 * Add more aliases if your DB uses variants.
 */
const RESOURCE_ALIASES: Record<string, string> = {
  // canonical plural forms (top-level)
  users: "users",
  roles: "roles",
  permissions: "permissions",
  employees: "employees",
  clients: "clients",
  packages: "packages",
  teams: "teams",
  tasks: "tasks",
  forms: "forms",
  skills: "skills",
  proficiencies: "proficiencies",
  dashboard: "dashboard",
  ranks: "ranks",
  categories: "categories",
  addons: "addons",

  // singular -> plural
  user: "users",
  role: "roles",
  permission: "permissions",
  employee: "employees",
  client: "clients",
  package: "packages",
  task: "tasks",
  form: "forms",
  skill: "skills",
  proficiency: "proficiencies",
  rank: "ranks",
  category: "categories",
  addon: "addons",

  // 👇 NEW — normalize all “form response” variants to ONE canonical key
  formresponses: "form_responses",   // no underscore variant
  formresponse: "form_responses",    // singular
  form_response: "form_responses",   // seed variant
  forms_response: "form_responses",  // older variant
  form_responses: "form_responses",  // ✅ canonical
};

export function canonResource(resource: string) {
  const r = snake(resource);
  return RESOURCE_ALIASES[r] || r;
}

/** Primary permission key: "<resource>_<action>" e.g. "roles_create" */
export function actionKey(resource: string, action: string) {
  const R = canonResource(resource);
  const A = norm(action);
  return `${R}_${A}`;
}

/** Alternate accepted key: "<action>_<resource>" e.g. "create_roles" */
export function altActionKey(resource: string, action: string) {
  const R = canonResource(resource);
  const A = norm(action);
  return `${A}_${R}`;
}

/** The only resources we treat as top-level protected sections */
export const TOP_LEVEL_RESOURCES = [
  "users",
  "roles",
  "permissions",
  "employees",
  "clients",
  "packages",
  "tasks",
  "teams",
  "forms",
  "form_responses",   // ✅ add the canonical here
  "dashboard",
  "skills",
  "proficiencies",
  "ranks",
  "categories",
  "addons",
] as const;

/** Helper for middleware: is this a known, guardable resource? */
export function isKnownResource(resource: string): boolean {
  const R = canonResource(resource);
  return (TOP_LEVEL_RESOURCES as readonly string[]).includes(R);
}
