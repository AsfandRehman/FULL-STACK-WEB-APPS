// app/api/clients/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { withPermission } from "@/lib/withPermission";
import { z } from "zod";
import { hashPassword } from "@/lib/hash";

// ---- Schemas (align with DB) ----
const PackageStatusEnum = z.enum([
  "NOT_STARTED",
  "IN_PROGRESS",
  "UNDER_REVIEW",
  "SENT_TO_CLIENT",
  "COMPLETED",
]);

const PackageItemSchema = z.object({
  categoryId: z.number().int(),
  packageId: z.number().int().optional(), // may be omitted for optional categories
  customPrice: z.string().optional(),
  expectedAmount: z.number().nonnegative().default(0),
  status: PackageStatusEnum.optional().default("IN_PROGRESS"), // NEW
});

const ClientCreateSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6).optional(),
  phone: z.string().optional().nullable(),
  packages: z.array(PackageItemSchema).optional().default([]),
});

// Helpers
const toDecimal = (v: number | string) => new Prisma.Decimal(v.toString());
const genPassword = (length = 12) => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$&!";
  let out = "";
  for (let i = 0; i < length; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
  return out;
};

/* ---------------------------- GET ---------------------------- */
async function listClients() {
  const clients = await prisma.client.findMany({
    orderBy: { id: "asc" },
    select: {
      id: true,
      status: true,
      welcomeMsg: true,
      _count: { select: { packages: true } },
      user: { select: { id: true, name: true, email: true, phone: true, createdAt: true } },
    },
  });

  const shaped = clients.map((c) => ({
    id: c.id,
    status: c.status,
    welcomeMsg: c.welcomeMsg,
    packagesCount: c._count.packages,
    user: c.user,
  }));

  return NextResponse.json(shaped);
}

export const GET = withPermission("clients", "view", listClients);

/* ---------------------------- POST ---------------------------- */
async function createClient(req: NextRequest) {
  const body = await req.json();
  const parsed = ClientCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { name, email, password, phone, packages } = parsed.data;

  try {
    const result = await prisma.$transaction(async (tx) => {
      // 1) Create User (type CLIENT)
      const user = await tx.user.create({
        data: {
          name: name.trim(),
          email: email.toLowerCase(),
          phone: phone ?? null,
          password: await hashPassword(password ?? genPassword()),
          type: "CLIENT",
        },
        select: { id: true, name: true, email: true },
      });

      // 2) Create Client
      const client = await tx.client.create({
        data: { userId: user.id },
        select: { id: true, status: true, welcomeMsg: true },
      });

      // 3) Package assignments (only if packageId present)
      for (const p of packages ?? []) {
        if (!p.packageId) continue;

        // Verify package exists and belongs to category
        const pkg = await tx.clientPackage.findUnique({
          where: { id: p.packageId },
          select: { id: true, expectedAmount: true, categoryId: true },
        });
        if (!pkg) {
          throw Object.assign(new Error("Package not found"), { status: 400 });
        }
        if (pkg.categoryId !== p.categoryId) {
          throw Object.assign(new Error("Package does not belong to the selected category"), {
            status: 400,
          });
        }

        // Compute expectedAmount (Decimal)
        const custom = (p.customPrice ?? "").trim();
        const customNum = custom ? Number(custom) : NaN;
        const chosen =
          Number.isFinite(customNum) && customNum >= 0
            ? customNum
            : Number.isFinite(p.expectedAmount)
            ? p.expectedAmount
            : Number(pkg.expectedAmount);

        await tx.clientPackageAssignment.create({
          data: {
            clientId: client.id,
            packageId: pkg.id,
            expectedAmount: toDecimal(chosen),
            amountPaid: toDecimal(0),
            status: p.status ?? "IN_PROGRESS", // NEW: honor provided status
          },
          select: { id: true },
        });
      }

      return { user, client };
    });

    return NextResponse.json({ ok: true, ...result }, { status: 201 });
  } catch (err: any) {
    if (err?.code === "P2002") {
      return NextResponse.json({ error: "Client email already exists" }, { status: 409 });
    }
    const status = err?.status ?? 500;
    const msg = err?.message ?? "Server error";
    console.error("POST /api/clients error:", err);
    return NextResponse.json({ error: msg }, { status });
  }
}

export const POST = withPermission("clients", "create", createClient);
