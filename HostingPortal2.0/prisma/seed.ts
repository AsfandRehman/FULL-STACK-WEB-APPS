// prisma/seed.ts
import { PrismaClient, UserType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  /* ---------------------------------------------------------
   * 1) Proficiencies
   * --------------------------------------------------------- */
  const PROFICIENCIES = [
    { name: "Beginner", level: 1 },
    { name: "Intermediate", level: 2 },
    { name: "Proficient", level: 3 },
    { name: "Advanced", level: 4 },
    { name: "Expert", level: 5 },
  ];

  for (const p of PROFICIENCIES) {
    await prisma.proficiency.upsert({
      where: { name: p.name },
      update: { level: p.level },
      create: { name: p.name, level: p.level },
    });
  }
  console.log("✅ Proficiencies seeded");

  /* ---------------------------------------------------------
   * 2) Role: ADMIN
   * --------------------------------------------------------- */
  const adminRole = await prisma.role.upsert({
    where: { name: "ADMIN" },
    update: {},
    create: { name: "ADMIN" },
  });
  console.log("✅ Role ADMIN seeded");

  /* ---------------------------------------------------------
   * 3) Permissions (catalog) — keep ADMIN wildcard as-is
   *    We upsert a catalog of fine-grained permissions too,
   *    so they exist and can be assigned to other roles later.
   * --------------------------------------------------------- */

  // Helper for concise upserts
  async function upsertPerm(roleId: number, resource: string, action: string) {
    await prisma.permission.upsert({
      where: { roleId_resource_action: { roleId, resource, action } },
      update: {},
      create: { roleId, resource, action },
    });
  }

  // ✅ Keep your existing ADMIN "super" permissions exactly as-is
  await upsertPerm(adminRole.id, "all", "access");
  console.log("✅ Permissions seeded (ADMIN wildcard all/access and */*)");

  // Full catalog of granular permissions (from your previous commit + ranks)
  // Key → { resource, action }
  const PERMISSION_CATALOG: { resource: string; action: string }[] = [
    // RBAC / roles & permissions
    { resource: "roles", action: "view" },
    { resource: "roles", action: "create" },
    { resource: "roles", action: "update" },
    { resource: "roles", action: "delete" },
    { resource: "rolePermissions", action: "update" },
    { resource: "permissions", action: "view" },

    // Users & identity
    { resource: "users", action: "view" },
    { resource: "users", action: "create" },
    { resource: "users", action: "update" },
    { resource: "users", action: "delete" },

    // Employees
    { resource: "employees", action: "view" },
    { resource: "employees", action: "create" },
    { resource: "employees", action: "update" },
    { resource: "employees", action: "delete" },

    // Clients
    { resource: "clients", action: "view" },
    { resource: "clients", action: "create" },
    { resource: "clients", action: "update" },
    { resource: "clients", action: "delete" },

    // Forms / templates
    { resource: "form", action: "view" },
    { resource: "form", action: "create" },
    { resource: "form", action: "update" },
    { resource: "form", action: "delete" },

    // Client fill/review flows
    { resource: "form_responses", action: "view" },
    { resource: "form_responses", action: "create" },
    { resource: "form_responses", action: "update" },
    { resource: "form_responses", action: "delete" },

    // Packages
    { resource: "packages", action: "view" },
    { resource: "packages", action: "create" },
    { resource: "packages", action: "delete" },
    { resource: "packages", action: "update" },

    // Categories
    { resource: "categories", action: "view" },
    { resource: "categories", action: "create" },
    { resource: "categories", action: "delete" },
    { resource: "categories", action: "update" },

    // Addons
    { resource: "addons", action: "view" },
    { resource: "addons", action: "create" },
    { resource: "addons", action: "delete" },
    { resource: "addons", action: "update" },

    // Tasks
    { resource: "tasks", action: "create" },
    { resource: "tasks", action: "delete" },
    { resource: "tasks", action: "view" },
    { resource: "tasks", action: "update" },

    // Team
    { resource: "teams", action: "create" },
    { resource: "teams", action: "delete" },
    { resource: "teams", action: "view" },
    { resource: "teams", action: "update" },
    { resource: "team_members", action: "assign" },
    { resource: "team_members", action: "request" },
    { resource: "teamlead", action: "assign" },

    // User info
    { resource: "user_salary", action: "edit" },
    { resource: "user_salary", action: "view" },
    { resource: "user_info", action: "view" },
    { resource: "user_info", action: "edit" },

    // NEW: Ranks (so your /api/ranks works with RBAC like others)
    { resource: "ranks", action: "view" },
    { resource: "ranks", action: "create" },
  ];

  // Upsert the catalog for ADMIN too (harmless with wildcard; makes them exist to reassign later)
  for (const p of PERMISSION_CATALOG) {
    await upsertPerm(adminRole.id, p.resource, p.action);
  }
  console.log(
    `✅ Seeded ${PERMISSION_CATALOG.length} granular permissions for ADMIN`
  );

  /* ---------------------------------------------------------
   * 4) Admin User (and link it to ADMIN role via Employee)
   * --------------------------------------------------------- */
  const adminEmail = "admin@gmail.com";
  const password = "admin123";

  const hashed = await bcrypt.hash(password, 10);
  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail.toLowerCase() },
    update: { type: UserType.ADMIN },
    create: {
      name: "Raham",
      email: adminEmail.toLowerCase(),
      phone: "03360123456",
      password: hashed,
      type: UserType.ADMIN,
    },
  });

  const existingEmployee = await prisma.employee.findUnique({
    where: { userId: adminUser.id },
  });

  if (!existingEmployee) {
    await prisma.employee.create({
      data: { userId: adminUser.id, roleId: adminRole.id },
    });
    console.log("✅ Admin user linked to ADMIN role via Employee");
  } else if (existingEmployee.roleId !== adminRole.id) {
    await prisma.employee.update({
      where: { userId: adminUser.id },
      data: { roleId: adminRole.id },
    });
    console.log("ℹ️ Admin employee role updated to ADMIN");
  }

  /* ---------------------------------------------------------
   * 5) Payroll Types
   * --------------------------------------------------------- */
  const PAYROLL_TYPES = [
    { type: "Monthly", description: "Base monthly salary" },
    { type: "Bonus", description: "Performance or annual bonus" },
    { type: "Overtime", description: "Overtime payment" },
  ];

  for (const pt of PAYROLL_TYPES) {
    await prisma.payRollType.upsert({
      where: { type: pt.type },
      update: { description: pt.description },
      create: pt,
    });
  }
  console.log("✅ Payroll types seeded");

  /* ---------------------------------------------------------
   * 6) Client Types
   * --------------------------------------------------------- */
  let parentType = await prisma.clientType.findFirst({
    where: { name: "Business", parentId: null },
  });

  if (!parentType) {
    parentType = await prisma.clientType.create({ data: { name: "Business" } });
    console.log("✅ Parent ClientType 'Business' created");
  }

  for (const child of ["E-Commerce", "Portfolio"]) {
    await prisma.clientType.upsert({
      where: { parentId_name: { parentId: parentType.id, name: child } },
      update: {},
      create: { name: child, parentId: parentType.id },
    });
  }
  console.log("✅ Client types seeded");

  /* ---------------------------------------------------------
   * 7) Skills
   * --------------------------------------------------------- */
  const SKILLS = ["React", "Next.js", "Node.js", "UI/UX Design", "SEO"];

  for (const skill of SKILLS) {
    await prisma.skill.upsert({
      where: { name: skill },
      update: {},
      create: { name: skill },
    });
  }
  console.log("✅ Skills seeded");

  /* ---------------------------------------------------------
   * 8) Ranks (39..100)
   * --------------------------------------------------------- */
  for (let level = 39; level <= 100; level++) {
    const name = `Rank ${level}`;
    await prisma.rank.upsert({
      where: { name }, // name is unique in your schema
      update: { level }, // update level if it already exists
      create: { name, level }, // create if missing
    });
  }
  console.log("✅ Ranks 39–100 seeded");

  /* ---------------------------------------------------------
   * 9) Packages (Categories + Packages)
   * --------------------------------------------------------- */
  const packagesToSeed = [
    {
      name: "Landing Pages",
      packages: [
        { name: "Sales Page", expectedAmount: 250 },
        { name: "Portfolio Page", expectedAmount: 500 },
      ],
    },
    {
      name: "Business Websites",
      packages: [
        { name: "Simple Business Website", expectedAmount: 800 },
        { name: "Premium Website", expectedAmount: 1500 },
      ],
    },
    {
      name: "E-Commerce Packages",
      packages: [
        { name: "Starter Store", expectedAmount: 400 },
        { name: "Promo Funnel Page", expectedAmount: 650 },
        { name: "Full E-Commerce Store", expectedAmount: 1200 },
      ],
    },
    { name: "Custom WebApps", packages: [] },
    {
      name: "Hosting Services Plans",
      packages: [
        { name: "Simple Website Hosting", expectedAmount: 120 },
        { name: "Web App Hosting", expectedAmount: 500 },
      ],
    },
    {
      name: "Management Plans",
      packages: [
        { name: "Basic Plan", expectedAmount: 250 },
        { name: "Business Starter", expectedAmount: 500 },
        { name: "Pro Growth Plan", expectedAmount: 1000 },
      ],
    },
  ];

  for (const category of packagesToSeed) {
    const existingCategory = await prisma.clientPackageCategory.findUnique({
      where: { name: category.name },
    });

    if (!existingCategory) {
      await prisma.clientPackageCategory.create({
        data: {
          name: category.name,
          packages: {
            create: category.packages.map((pkg) => ({
              name: pkg.name,
              expectedAmount: pkg.expectedAmount,
            })),
          },
        },
      });
      console.log(`✅ Category '${category.name}' seeded`);
    } else {
      console.log(`ℹ️ Category '${category.name}' exists`);
    }
  }

  /* ---------------------------------------------------------
   * 10) Add-ons
   * --------------------------------------------------------- */
  const addOns = [
    { name: "Marketing Funnel Setup", price: 300 },
    { name: "SEO Optimization Package", price: 200 },
    { name: "Email Automation", price: 150 },
    { name: "Google Tracking Setup", price: 100 },
  ];

  for (const addon of addOns) {
    const exists = await prisma.addOn.findUnique({
      where: { name: addon.name },
    });
    if (!exists) {
      await prisma.addOn.create({ data: addon });
      console.log(`✅ Add-on '${addon.name}' seeded`);
    } else {
      console.log(`ℹ️ Add-on '${addon.name}' exists`);
    }
  }

  console.log("🎉 Seed complete. Login:", adminEmail, "/", password);
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
