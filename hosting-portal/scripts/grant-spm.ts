// scripts/grant-spm.ts
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

const ROLE_NAME = "SPM"; // <-- change if your role has a different name

const needed = [
  // For the sidebar + new forms API
  { resource: "formTemplates", action: "read" },
  // If this user should manage templates too, add:
  // { resource: "formTemplates", action: "create" },
  // { resource: "formTemplates", action: "update" },
  // { resource: "formTemplates", action: "delete" },

  // To show Clients menu (and usually needed in real life):
  { resource: "clients", action: "read" },

  // Optional: if they review client responses
  // { resource: "clientForms", action: "read.any" },
];

async function main() {
  const role = await prisma.role.findUnique({ where: { name: ROLE_NAME } });
  if (!role) throw new Error(`Role "${ROLE_NAME}" not found`);

  // Ensure permissions exist in catalog
  for (const p of needed) {
    await prisma.permission.upsert({
      where: { resource_action: { resource: p.resource, action: p.action } },
      update: {},
      create: { ...p, description: `auto-granted for ${ROLE_NAME}` },
    });
  }

  const perms = await prisma.permission.findMany({
    where: {
      OR: needed.map((p) => ({ resource: p.resource, action: p.action })),
    },
    select: { id: true },
  });

  for (const perm of perms) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: role.id, permissionId: perm.id } },
      update: {},
      create: { roleId: role.id, permissionId: perm.id },
    });
  }

  console.log(`✅ Granted ${needed.length} permission(s) to role "${ROLE_NAME}"`);
}

main().finally(() => prisma.$disconnect());
