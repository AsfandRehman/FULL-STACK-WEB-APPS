export const ACTIONS = [
  "read",
  "create",
  "update",
  "delete",
  "manage",
] as const;

export const RESOURCES: Record<string, string[]> = {
  // Admin/staff areas
  roles: [],
  rolePermissions: [],
  permissions: [],
  users: [],
  employees: [],
  clients: ["details", "packages"],

  formTemplates: [],
  formAssignments: [],
  formAnswers: [],
};

export function listResources(): string[] {
  return Object.keys(RESOURCES);
}
export function listSubresources(parent: string): string[] {
  return RESOURCES[parent] ?? [];
}
export function allowedActions(_resource: string): string[] {
  return [...ACTIONS];
}
