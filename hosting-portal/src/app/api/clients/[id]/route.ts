// app/api/clients/[id]/route.ts (PATCH handler snippet)
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { gate } from "@/lib/gate";

const ClientStatusEnum = z.enum([
  "NOT_ONBOARDED",
  "ONBOARDED",
  "ACTIVE",
  "INACTIVE",
  "COMPLETED",
  "REFUNDED",
]);

const ClientEditSchema = z.object({
  status: ClientStatusEnum.optional(),
  greetedOnce: z.boolean().optional(),
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional().nullable(),
});

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const g = await gate(req as any, "clients.update");
  if (!g.ok) return NextResponse.json({ error: g.error }, { status: g.status });

  const id = Number(params.id);
  if (!Number.isFinite(id)) return NextResponse.json({ error: "Invalid client id" }, { status: 400 });

  const body = await req.json();
  const parsed = ClientEditSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const data = parsed.data;

  try {
    // Load once to get userId
    const current = await prisma.client.findUnique({
      where: { id },
      select: { id: true, userId: true },
    });
    if (!current) return NextResponse.json({ error: "Client not found" }, { status: 404 });

    // Use the callback style transaction
    await prisma.$transaction(async (tx) => {
      const clientUpdate: any = {};
      if (data.status !== undefined) clientUpdate.status = data.status;
      if (data.greetedOnce !== undefined) clientUpdate.greetedOnce = data.greetedOnce;
      if (Object.keys(clientUpdate).length) {
        await tx.client.update({ where: { id }, data: clientUpdate, select: { id: true } });
      }

      const userUpdate: any = {};
      if (data.name !== undefined) userUpdate.name = data.name.trim();
      if (data.email !== undefined) userUpdate.email = data.email.toLowerCase();
      if (data.phone !== undefined) userUpdate.phone = data.phone ?? null;
      if (Object.keys(userUpdate).length) {
        await tx.user.update({ where: { id: current.userId }, data: userUpdate, select: { id: true } });
      }
    });

    // Return refreshed row (with packagesCount) in table shape
    const refreshed = await prisma.client.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        greetedOnce: true,
        _count: { select: { packages: true } },
        user: { select: { id: true, name: true, email: true, phone: true, createdAt: true } },
      },
    });
    if (!refreshed) return NextResponse.json({ error: "Client not found after update" }, { status: 404 });

    return NextResponse.json({
      id: refreshed.id,
      status: refreshed.status,
      greetedOnce: refreshed.greetedOnce,
      packagesCount: refreshed._count.packages,
      user: refreshed.user,
    });
  } catch (err: any) {
    if (err?.code === "P2002") {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 });
    }
    console.error("PATCH /api/clients/[id] error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
