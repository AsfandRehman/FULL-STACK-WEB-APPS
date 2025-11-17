// src/app/api/auth/logout/route.ts
import { NextResponse } from "next/server";
import { destroySessionCookieOnResponse } from "@/lib/auth";

export async function POST() {
  let res = NextResponse.json({ ok: true });
  res = destroySessionCookieOnResponse(res);
  return res;
}
