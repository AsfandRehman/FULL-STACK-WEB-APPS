import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Role, Prisma } from "@prisma/client";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const roleParam = (searchParams.get("role") || "").toUpperCase() as Role | "";
  const search = searchParams.get("search") || "";

  // Only allow filtering by these (exclude ADMIN)
  const allowedRoles: Role[] = [Role.STUDENT, Role.STAFF];

  // If role query is valid and allowed, filter by it; otherwise keep both
  const roleFilter: Prisma.EnumRoleFilter<"User"> | Role =
    roleParam && allowedRoles.includes(roleParam as Role)
      ? (roleParam as Role)
      : { in: allowedRoles };

  try {
    const users = await prisma.user.findMany({
      where: {
        role: roleFilter,
        OR: search
          ? [
            { name: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
          ]
          : undefined,
      },
      include: {
        profile: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(users);
  } catch (error) {
    console.error("[USERS_GET]", error);
    return new NextResponse("Failed to fetch users", { status: 500 });
  }
}
