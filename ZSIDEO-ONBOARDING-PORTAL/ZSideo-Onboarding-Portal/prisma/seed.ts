// prisma/seed.ts
import { PrismaClient, Role } from "@prisma/client";
import { hash } from "bcryptjs";
const prisma = new PrismaClient();

async function main() {
  const email = "admin@zsideo.com";
  const password = await hash("admin123", 12); // must be HASHED

  await prisma.user.upsert({
    where: { email },
    update: { role: Role.admin, password },
    create: { email, password, role: Role.admin, name: "Portal Admin" },
  });
}
main().finally(() => prisma.$disconnect());
