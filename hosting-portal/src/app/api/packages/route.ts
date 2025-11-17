// src/app/api/packages/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/** GET: list categories + packages */
export async function GET() {
  try {
    const categories = await prisma.clientPackageCategory.findMany({
      orderBy: { id: "asc" },
      include: {
        packages: {
          orderBy: { id: "asc" },
          select: { id: true, name: true, expectedAmount: true, categoryId: true },
        },
      },
    });
    return NextResponse.json({ categories });
  } catch (err) {
    console.error("GET /api/packages error", err);
    return NextResponse.json({ error: "Failed to fetch packages" }, { status: 500 });
  }
}

/**
 * POST:
 *  - entity: "category" -> { name }
 *  - entity: "package" -> { name, expectedAmount, categoryId? | categoryName? }
 *  - if entity omitted, expectedAmount presence implies "package"; otherwise "category"
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();

    const entity: string | undefined = body?.entity;
    const nameRaw = (body?.name ?? "").toString().trim();
    const expectedAmountRaw = body?.expectedAmount;
    const hasAmount = expectedAmountRaw !== undefined && expectedAmountRaw !== null;
    const intent = entity ?? (hasAmount ? "package" : "category");

    if (!nameRaw) return NextResponse.json({ error: "name is required" }, { status: 400 });

    if (intent === "category") {
      const existing = await prisma.clientPackageCategory.findUnique({ where: { name: nameRaw } });
      if (existing) return NextResponse.json({ error: "Category already exists" }, { status: 409 });

      const cat = await prisma.clientPackageCategory.create({
        data: { name: nameRaw },
        select: { id: true, name: true },
      });
      return NextResponse.json({ category: cat }, { status: 201 });
    }

    if (intent === "package") {
      const amount = Number(expectedAmountRaw);
      if (!Number.isFinite(amount) || amount < 0) {
        return NextResponse.json({ error: "expectedAmount must be non-negative" }, { status: 400 });
      }

      let categoryId: number | null = null;
      if (typeof body?.categoryId === "number") {
        const cat = await prisma.clientPackageCategory.findUnique({ where: { id: body.categoryId } });
        if (!cat) return NextResponse.json({ error: "categoryId not found" }, { status: 404 });
        categoryId = cat.id;
      } else if (body?.categoryName) {
        const categoryName = (body.categoryName as string).trim();
        if (!categoryName) return NextResponse.json({ error: "categoryName cannot be empty" }, { status: 400 });
        const cat = await prisma.clientPackageCategory.upsert({
          where: { name: categoryName },
          update: {},
          create: { name: categoryName },
        });
        categoryId = cat.id;
      } else {
        return NextResponse.json({ error: "Provide either categoryId or categoryName" }, { status: 400 });
      }

      const pkg = await prisma.clientPackage.create({
        data: { name: nameRaw, expectedAmount: amount, categoryId: categoryId! },
        select: { id: true, name: true, expectedAmount: true, categoryId: true },
      });

      return NextResponse.json({ package: pkg }, { status: 201 });
    }

    return NextResponse.json({ error: "Invalid entity" }, { status: 400 });
  } catch (err: any) {
    if (err?.code === "P2002") return NextResponse.json({ error: "Duplicate record" }, { status: 409 });
    console.error("POST /api/packages error", err);
    return NextResponse.json({ error: "Failed to process request" }, { status: 500 });
  }
}

/**
 * PATCH: update a package
 * body: {
 *   entity: "package",
 *   id: number,                // required
 *   name?: string,
 *   expectedAmount?: number,
 *   categoryId?: number,       // OR categoryName?: string
 *   categoryName?: string
 * }
 */
export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    if (body?.entity !== "package") {
      return NextResponse.json({ error: "Only package updates supported via PATCH" }, { status: 400 });
    }

    const id = Number(body?.id);
    if (!Number.isFinite(id)) return NextResponse.json({ error: "Valid package id is required" }, { status: 400 });

    const data: any = {};
    if (typeof body?.name === "string") data.name = body.name.trim();
    if (body?.expectedAmount !== undefined) {
      const amt = Number(body.expectedAmount);
      if (!Number.isFinite(amt) || amt < 0) {
        return NextResponse.json({ error: "expectedAmount must be non-negative" }, { status: 400 });
      }
      data.expectedAmount = amt;
    }

    if (typeof body?.categoryId === "number") {
      const cat = await prisma.clientPackageCategory.findUnique({ where: { id: body.categoryId } });
      if (!cat) return NextResponse.json({ error: "categoryId not found" }, { status: 404 });
      data.categoryId = cat.id;
    } else if (typeof body?.categoryName === "string") {
      const categoryName = body.categoryName.trim();
      if (!categoryName) return NextResponse.json({ error: "categoryName cannot be empty" }, { status: 400 });
      const cat = await prisma.clientPackageCategory.upsert({
        where: { name: categoryName },
        update: {},
        create: { name: categoryName },
      });
      data.categoryId = cat.id;
    }

    const updated = await prisma.clientPackage.update({
      where: { id },
      data,
      select: { id: true, name: true, expectedAmount: true, categoryId: true },
    });

    return NextResponse.json({ package: updated });
  } catch (err) {
    console.error("PATCH /api/packages error", err);
    return NextResponse.json({ error: "Failed to update package" }, { status: 500 });
  }
}
