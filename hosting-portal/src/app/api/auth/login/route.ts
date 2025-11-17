// src/app/api/auth/login/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { attachSessionCookieToResponse } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    const user = await prisma.user.findUnique({
      where: { email: String(email).toLowerCase() },
      select: { id: true, password: true },
    });

    if (!user) {
      return NextResponse.json({ ok: false, error: "Invalid credentials" } as const, { status: 401 });
    }

    const ok = await bcrypt.compare(String(password), user.password);
    if (!ok) {
      return NextResponse.json({ ok: false, error: "Invalid credentials" } as const, { status: 401 });
    }

    let res: NextResponse = NextResponse.json({ ok: true } as const);
    res = await attachSessionCookieToResponse(res, user.id); // returns NextResponse<unknown>
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ ok: false, error: "Server error" } as const, { status: 500 });
  }
}
