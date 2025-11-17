import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";


async function main() {
  const studentPassword = await bcrypt.hash("student123", 10);
  const adminPassword = await bcrypt.hash("admin123", 10);
  const staffPassword = await bcrypt.hash("staff123", 10);
   const partnerPassword = await bcrypt.hash("partner123", 10);

  await prisma.user.createMany({
    data: [
      {
        name: "Student User",
        email: "student@edenz.com",
        password: studentPassword,
        role: "STUDENT",
      },
      {
        name: "Admin User",
        email: "admin@edenz.com",
        password: adminPassword,
        role: "ADMIN",
      },
      {
        name: "Staff User",
        email: "staff@edenz.com",
        password: staffPassword,
        role: "STAFF",
      },
       {
        name: "Partner User",
        email: "partner@edenz.com",
        password: partnerPassword,
        role: "PARTNER",
      },
    ],
    skipDuplicates: true,
  });

  console.log("✅ Seeded student, admin, and staff users");
}

main()
  .catch((err) => {
    console.error("❌ Seed error:", err);
    process.exit(1);
  })
  .finally(() => process.exit());
