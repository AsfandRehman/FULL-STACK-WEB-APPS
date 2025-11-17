// app/api/clients/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { gate } from "@/lib/gate";
import { z } from "zod";
import { hashPassword } from "@/lib/hash";

/* ------------ ADD: accept packages[] from the client form ------------ */

const PackageItemSchema = z.object({
  categoryId: z.number().int(),            // required
  packageId: z.number().int().optional(),  // optional for categories where package is optional
  customPrice: z.string().optional(),      // free text; may be ""
  expectedAmount: z.number().nonnegative().default(0),
});

const ClientCreateSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().optional().nullable(),
  packages: z.array(PackageItemSchema).optional().default([]), // <-- NEW
});

/* ---------------------------- GET (unchanged) ---------------------------- */
export async function GET(req: Request) {
  const g = await gate(req as any, "clients.read");
  if (!g.ok) return NextResponse.json({ error: g.error }, { status: g.status });

  const clients = await prisma.client.findMany({
    orderBy: { id: "asc" },
    select: {
      id: true,
      status: true,
      greetedOnce: true,
      _count: { select: { packages: true } }, // counts ClientPackageAssignment[]
      user: { select: { id: true, name: true, email: true, phone: true, createdAt: true } },
    },
  });

  const shaped = clients.map((c) => ({
    id: c.id,
    status: c.status,
    greetedOnce: c.greetedOnce,
    packagesCount: c._count.packages,
    user: c.user,
  }));

  return NextResponse.json(shaped);
}

/* ---------------------------- POST (updated) ---------------------------- */
export async function POST(req: Request) {
  const g = await gate(req as any, "clients.create");
  if (!g.ok) return NextResponse.json({ error: g.error }, { status: g.status });

  const body = await req.json();
  const parsed = ClientCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { name, email, password, phone, packages } = parsed.data;

  try {
    const result = await prisma.$transaction(async (tx) => {
      // 1) user
      const user = await tx.user.create({
        data: {
          name,
          email: email.toLowerCase(),
          phone: phone ?? null,
          password: await hashPassword(password),
          type: "CLIENT",
          isActive: true,
        },
        select: { id: true, name: true, email: true },
      });

      // 2) client
      const client = await tx.client.create({
        data: { userId: user.id }, // status defaults to NOT_ONBOARDED
        select: { id: true, status: true, greetedOnce: true },
      });

      // 3) package assignments (only when packageId present)
      for (const p of packages) {
        if (!p.packageId) continue; // e.g., "Custom Web Apps" with no package chosen

        // Verify package & category alignment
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

        // Decide expectedAmount:
        const custom = (p.customPrice ?? "").trim();
        const customNum = custom ? Number(custom) : NaN;
        const expected =
          Number.isFinite(customNum) && customNum >= 0
            ? customNum
            : Number.isFinite(p.expectedAmount)
            ? p.expectedAmount
            : pkg.expectedAmount;

        await tx.clientPackageAssignment.create({
          data: {
            clientId: client.id,
            packageId: pkg.id,
            expectedAmount: expected,
            amountPaid: 0,
            status: "IN_PROGRESS",
          },
          select: { id: true },
        });
      }

      return { user, client };
    });

    return NextResponse.json({ ok: true, ...result }, { status: 201 });
  } catch (err: any) {
    if (err?.code === "P2002") {
      // unique (likely user.email)
      return NextResponse.json({ error: "Client email already exists" }, { status: 409 });
    }
    const status = err?.status ?? 500;
    const msg = err?.message ?? "Server error";
    console.error("POST /api/clients error:", err);
    return NextResponse.json({ error: msg }, { status });
  }
}
