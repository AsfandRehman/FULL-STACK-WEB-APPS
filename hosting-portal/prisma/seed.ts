// prisma/seed.ts
import { PrismaClient, UserType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  /* ---------------------------------------------------------
   * Helpers
   * --------------------------------------------------------- */
  const upsertGroup = (key: string, title: string, description?: string) =>
    prisma.permissionGroup.upsert({
      where: { key },
      update: { title, description },
      create: { key, title, description },
    });

  // Only uses: key, description, group
  const upsertPerm = async (p: {
    key: string;
    description?: string;
    groupKey?: string;
  }) => {
    // ensure group exists when provided
    const groupConnect = p.groupKey
      ? { connect: { key: p.groupKey } }
      : undefined;

    if (p.groupKey) {
      await prisma.permissionGroup.upsert({
        where: { key: p.groupKey },
        update: {},
        create: { key: p.groupKey, title: p.groupKey },
      });
    }

    return prisma.permission.upsert({
      where: { key: p.key },
      update: {
        description: p.description,
        group: groupConnect, // matches: Permission.group (optional)
      },
      create: {
        key: p.key,
        description: p.description,
        group: groupConnect,
      },
    });
  };

  /* ---------------------------------------------------------
   * 1) Groups (sections)
   * --------------------------------------------------------- */
  await upsertGroup("rbac", "RBAC Management");
  await upsertGroup("user_tasks", "Users, Employees & Clients");
  await upsertGroup("forms_packages", "Forms & Client Workflows");
  await upsertGroup("teams", "Teams");
  await upsertGroup("user_details", "User Details");

  /* ---------------------------------------------------------
   * 2) Canonical permissions (key + optional description/group)
   *    (resource/action removed to match your schema)
   * --------------------------------------------------------- */
  const PERMISSIONS: Array<{
    key: string;
    description?: string;
    groupKey?: string;
  }> = [
    // Superuser wildcard
    { key: "all_access", description: "Superuser wildcard", groupKey: "rbac" },

    // RBAC management
    { key: "roles_view", description: "View roles", groupKey: "rbac" },
    { key: "roles_create", description: "Create roles", groupKey: "rbac" },
    { key: "roles_update", description: "Update roles", groupKey: "rbac" },
    { key: "roles_delete", description: "Delete roles", groupKey: "rbac" },
    {
      key: "rolePermissions_update",
      description: "Update role permissions",
      groupKey: "rbac",
    },
    {
      key: "permissions_view",
      description: "View permissions",
      groupKey: "rbac",
    },

    // Users & identity
    { key: "users_view", description: "View users", groupKey: "user_tasks" },
    { key: "users_create", description: "Create users", groupKey: "user_tasks" },
    { key: "users_update", description: "Update users", groupKey: "user_tasks" },
    { key: "users_delete", description: "Delete users", groupKey: "user_tasks" },

    // Employees
    {
      key: "employees_view",
      description: "View employees",
      groupKey: "user_tasks",
    },
    {
      key: "employees_create",
      description: "Register employee",
      groupKey: "user_tasks",
    },
    {
      key: "employees_update",
      description: "Update employees",
      groupKey: "user_tasks",
    },
    {
      key: "employees_delete",
      description: "Delete employees",
      groupKey: "user_tasks",
    },

    // Clients
    { key: "clients_view", description: "View clients", groupKey: "user_tasks" },
    {
      key: "clients_create",
      description: "Register client",
      groupKey: "user_tasks",
    },
    {
      key: "clients_update",
      description: "Update clients",
      groupKey: "user_tasks",
    },
    {
      key: "clients_delete",
      description: "Delete clients",
      groupKey: "user_tasks",
    },

    // Form templates (staff side)
    { key: "form_view", description: "View form", groupKey: "forms_packages" },
    {
      key: "form_create",
      description: "Create form",
      groupKey: "forms_packages",
    },
    {
      key: "form_update",
      description: "Update form",
      groupKey: "forms_packages",
    },
    {
      key: "form_delete",
      description: "Delete form",
      groupKey: "forms_packages",
    },

    // Client fill/review flows
    {
      key: "edit_form_answers",
      description: "Edit Form Answers",
      groupKey: "forms_packages",
    },
    {
      key: "del_form_answers",
      description: "Delete Form Answers",
      groupKey: "forms_packages",
    },

    // Packages
    {
      key: "view_packages",
      description: "View Packages",
      groupKey: "forms_packages",
    },
    {
      key: "add_packages",
      description: "Create Packages",
      groupKey: "forms_packages",
    },
    {
      key: "del_packages",
      description: "Delete Packages",
      groupKey: "forms_packages",
    },
    {
      key: "edit_packages",
      description: "Edit Packages",
      groupKey: "forms_packages",
    },

    // Tasks
    { key: "create_tasks", description: "Create tasks", groupKey: "user_tasks" },
    { key: "delete_tasks", description: "Delete tasks", groupKey: "user_tasks" },
    { key: "view_tasks", description: "View tasks", groupKey: "user_tasks" },
    { key: "edit_tasks", description: "Edit tasks", groupKey: "user_tasks" },

    // Team & user info
    {
      key: "assign_team_members",
      description: "Assign team members",
      groupKey: "user_tasks",
    },
    {
      key: "request_team_members",
      description: "Request team members",
      groupKey: "user_tasks",
    },
    {
      key: "assign_teamlead",
      description: "Assign Teamlead",
      groupKey: "user_tasks",
    },
    {
      key: "edit_user_salary",
      description: "Edit User Salary",
      groupKey: "user_details",
    },
    {
      key: "view_user_salary",
      description: "View User Salary",
      groupKey: "user_details",
    },
    {
      key: "view_user_info",
      description: "View User Info",
      groupKey: "user_details",
    },
    {
      key: "edit_user_info",
      description: "Edit User Info",
      groupKey: "user_details",
    },
  ];

  for (const p of PERMISSIONS) {
    await upsertPerm(p);
  }

  /* ---------------------------------------------------------
   * 3) ADMIN role, link wildcard permission
   * --------------------------------------------------------- */
  const adminRole = await prisma.role.upsert({
    where: { name: "ADMIN" },
    update: { description: "Superuser" },
    create: { name: "ADMIN", description: "Superuser" },
  });

  const wildcard = await prisma.permission.findUniqueOrThrow({
    where: { key: "all_access" },
    select: { id: true },
  });

  await prisma.rolePermission.upsert({
    where: {
      roleId_permissionId: { roleId: adminRole.id, permissionId: wildcard.id },
    },
    update: {},
    create: { roleId: adminRole.id, permissionId: wildcard.id },
  });

  /* ---------------------------------------------------------
   * 4) First admin user (+ ADMIN role link)
   * --------------------------------------------------------- */
  const adminEmail = "admin@gmail.com";
  const exists = await prisma.user.findUnique({
    where: { email: adminEmail.toLowerCase() },
    select: { id: true },
  });

  let adminUserId: number;
  if (!exists) {
    const hashed = await bcrypt.hash("admin123", 10);
    const created = await prisma.user.create({
      data: {
        name: "Zohaib Jamal",
        email: adminEmail.toLowerCase(),
        password: hashed,
        phone: "03360123456",
        type: UserType.ADMIN, // matches your enum
      },
      select: { id: true },
    });
    adminUserId = created.id;
    console.log("✅ Admin created");
  } else {
    // ensure enum type is ADMIN
    const updated = await prisma.user.update({
      where: { email: adminEmail.toLowerCase() },
      data: { type: UserType.ADMIN },
      select: { id: true },
    });
    adminUserId = updated.id;
    console.log("ℹ️ Admin exists (ensured type)");
  }

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: adminUserId, roleId: adminRole.id } },
    update: {},
    create: { userId: adminUserId, roleId: adminRole.id },
  });

  /* ---------------------------------------------------------
   * 5) Packages (Categories + Packages)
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
   * 6) Add-ons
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

  console.log("✅ Seed completed (schema-aligned, no extra fields)");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
