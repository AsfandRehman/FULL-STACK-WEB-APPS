// lib/perm-client.ts
export function canSeeTabAny(perms: string[], resource: string) {
  const R = resource.toLowerCase();
  if (perms.includes("all_access")) return true;
  const keys = [
    `${R}_view`, `${R}_create`, `${R}_update`, `${R}_delete`,
    `view_${R}`, `create_${R}`, `update_${R}`, `delete_${R}`,
  ];
  return perms.some((p) => keys.includes(p));
}

export function canCreate(perms: string[], resource: string) {
  const R = resource.toLowerCase();
  return (
    perms.includes("all_access") ||
    perms.includes(`${R}_create`) ||
    perms.includes(`create_${R}`)
  );
}
