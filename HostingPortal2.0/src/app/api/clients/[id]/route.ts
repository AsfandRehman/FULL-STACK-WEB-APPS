// app/api/clients/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { withPermission } from "@/lib/withPermission";
import { z } from "zod";

// ---- Helpers ----
const toDecimal = (v: number | string) => new Prisma.Decimal(v.toString());

// ---- Schemas ----
const ClientStatusEnum = z.enum(["ACTIVE", "INACTIVE", "REFUNDED"]);

const PackageStatusEnum = z.enum([
  "NOT_STARTED",
  "IN_PROGRESS",
  "UNDER_REVIEW",
  "SENT_TO_CLIENT",
  "COMPLETED",
]);

const PackageItemSchema = z.object({
  categoryId: z.number().int(),
  packageId: z.number().int().optional(),              // optional for categories where selection is optional
  customPrice: z.string().optional(),                  // raw string from UI (we'll coerce to number if valid)
  expectedAmount: z.number().nonnegative().default(0), // fallback from UI-computed estimate
  status: PackageStatusEnum.optional().default("IN_PROGRESS"), // NEW
});

const ClientEditSchema = z.object({
  status: ClientStatusEnum.optional(),
  welcomeMsg: z.boolean().optional(),
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional().nullable(),
  packages: z.array(PackageItemSchema).optional(),     // ⬅️ editable incl. status
});

type Params = { params: { id: string } };

/* ---------------------------- GET (preload) ---------------------------- */
// GET /api/clients/:id
async function getClient(_req: NextRequest, { params }: Params) {
  const id = Number(params.id);
  if (!Number.isFinite(id)) return NextResponse.json({ error: "Invalid client id" }, { status: 400 });

  const client = await prisma.client.findUnique({
    where: { id },
    select: {
      id: true,
      status: true,
      welcomeMsg: true,
      user: { select: { id: true, name: true, email: true, phone: true } },
      packages: {
        select: {
          id: true,
          packageId: true,
          expectedAmount: true,
          amountPaid: true,
          status: true, // enum from DB
          package: {
            select: {
              id: true,
              name: true,
              categoryId: true,
              category: { select: { id: true, name: true } },
              expectedAmount: true,
            },
          },
        },
        orderBy: { id: "asc" },
      },
    },
  });

  if (!client) return NextResponse.json({ error: "Client not found" }, { status: 404 });

  // Shape for edit page rows
  const shaped = {
    id: client.id,
    name: client.user.name,
    email: client.user.email,
    phone: client.user.phone,
    status: client.status,
    welcomeMsg: client.welcomeMsg,
    packages: client.packages.map((a) => ({
      categoryId: a.package.categoryId,
      packageId: a.packageId,
      expectedAmount: Number(a.expectedAmount), // Decimal -> number
      customPrice: "", // UI may override, placeholder shows package.expectedAmount
      status: a.status, // NEW
    })),
  };

  return NextResponse.json({ client: shaped });
}
export const GET = withPermission("clients", "view", getClient);

/* ---------------------------- PATCH (editable packages) ---------------------------- */
// PATCH /api/clients/:id
async function updateClient(req: NextRequest, { params }: Params) {
  const id = Number(params.id);
  if (!Number.isFinite(id)) return NextResponse.json({ error: "Invalid client id" }, { status: 400 });

  const body = await req.json();
  const parsed = ClientEditSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const data = parsed.data;

  try {
    // Need userId for user updates
    const current = await prisma.client.findUnique({
      where: { id },
      select: { id: true, userId: true },
    });
    if (!current) return NextResponse.json({ error: "Client not found" }, { status: 404 });

    await prisma.$transaction(async (tx) => {
      // 1) Update client fields
      const clientUpdate: Record<string, any> = {};
      if (data.status !== undefined) clientUpdate.status = data.status;
      if (data.welcomeMsg !== undefined) clientUpdate.welcomeMsg = data.welcomeMsg;
      if (Object.keys(clientUpdate).length) {
        await tx.client.update({ where: { id }, data: clientUpdate, select: { id: true } });
      }

      // 2) Update user fields
      const userUpdate: Record<string, any> = {};
      if (data.name !== undefined) userUpdate.name = data.name.trim();
      if (data.email !== undefined) userUpdate.email = data.email.toLowerCase();
      if (data.phone !== undefined) userUpdate.phone = data.phone ?? null;
      if (Object.keys(userUpdate).length) {
        await tx.user.update({ where: { id: current.userId }, data: userUpdate, select: { id: true } });
      }

      // 3) Replace package assignments if `packages` provided
      if (data.packages) {
        // Simple "replace-all" strategy (clean + recreate)
        await tx.clientPackageAssignment.deleteMany({ where: { clientId: id } });

        for (const p of data.packages) {
          // Skip optional rows that have no packageId
          if (!p.packageId) continue;

          // Validate package exists and matches category
          const pkg = await tx.clientPackage.findUnique({
            where: { id: p.packageId },
            select: { id: true, expectedAmount: true, categoryId: true },
          });
          if (!pkg) throw Object.assign(new Error("Package not found"), { status: 400 });
          if (pkg.categoryId !== p.categoryId) {
            throw Object.assign(new Error("Package does not belong to the selected category"), { status: 400 });
          }

          // Compute expected amount
          const custom = (p.customPrice ?? "").trim();
          const customNum = custom ? Number(custom) : NaN;
          const chosen =
            Number.isFinite(customNum) && customNum >= 0
              ? customNum
              : Number.isFinite(p.expectedAmount)
              ? p.expectedAmount
              : Number(pkg.expectedAmount); // Decimal -> number

          await tx.clientPackageAssignment.create({
            data: {
              clientId: id,
              packageId: pkg.id,
              expectedAmount: toDecimal(chosen),
              amountPaid: toDecimal(0), // reset to 0 on replace; change if you want to preserve
              status: p.status ?? "IN_PROGRESS", // NEW: honor provided status
            },
            select: { id: true },
          });
        }
      }
    });

    // Return refreshed row for table shape
    const refreshed = await prisma.client.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        welcomeMsg: true,
        _count: { select: { packages: true } },
        user: { select: { id: true, name: true, email: true, phone: true, createdAt: true } },
      },
    });
    if (!refreshed) return NextResponse.json({ error: "Client not found after update" }, { status: 404 });

    return NextResponse.json({
      id: refreshed.id,
      status: refreshed.status,
      welcomeMsg: refreshed.welcomeMsg,
      packagesCount: refreshed._count.packages,
      user: refreshed.user,
    });
  } catch (err: any) {
    if (err?.code === "P2002") {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 });
    }
    const status = err?.status ?? 500;
    console.error("PATCH /api/clients/[id] error:", err);
    return NextResponse.json({ error: err?.message ?? "Server error" }, { status });
  }
}

export const PATCH = withPermission("clients", "update", updateClient);
