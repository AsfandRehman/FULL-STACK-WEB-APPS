// src/lib/auth.ts
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "./prisma";

const COOKIE_NAME = "auth_token";
const JWT_SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET || "dev-secret-change-me"
);
const JWT_ISSUER = "hosting-portal";
const JWT_AUDIENCE = "hosting-portal";

type SessionPayload = { uid: number };

/* -------------------------------------------
 * COOKIE HELPERS (use in /api/auth/login|logout)
 * ------------------------------------------- */

export async function attachSessionCookieToResponse(
  res: NextResponse,
  userId: number
) {
  const token = await new SignJWT({ uid: userId } as SessionPayload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(JWT_SECRET);

  res.cookies.set({
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return res;
}

export function destroySessionCookieOnResponse(res: NextResponse) {
  res.cookies.set({
    name: COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}

/* -------------------------------------------
 * Optional server action variant
 * ------------------------------------------- */
export async function destroySession() {
  const jar = await cookies();
  jar.set(COOKIE_NAME, "", { httpOnly: true, path: "/", maxAge: 0 });
}

/* -------------------------------------------
 * TOKEN READING
 * ------------------------------------------- */
async function readTokenFromRequest(req?: NextRequest) {
  if (req) {
    return req.cookies.get(COOKIE_NAME)?.value ?? null;
  }
  const jar = await cookies();
  return jar.get(COOKIE_NAME)?.value ?? null;
}

/* -------------------------------------------
 * getSessionUser (schema-aligned)
 * ------------------------------------------- */
export async function getSessionUser(req?: NextRequest) {
  try {
    const token = await readTokenFromRequest(req);
    if (!token) return null;

    const { payload } = await jwtVerify(token, JWT_SECRET, {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });

    const uid = (payload as any).uid as number | undefined;
    if (!uid) return null;

    const user = await prisma.user.findUnique({
      where: { id: uid },
      select: {
        id: true,
        name: true,
        email: true,
        type: true, // enum UserType
        roles: {
          select: {
            role: {
              select: {
                id: true,
                name: true,
                permLinks: {
                  select: {
                    permission: { select: { key: true } }, // <-- Permission.key
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user) return null;

    // Flatten distinct permission keys
    const keys = new Set<string>();
    for (const ur of user.roles ?? []) {
      for (const rp of ur.role.permLinks ?? []) {
        const k = rp.permission?.key?.trim().toLowerCase();
        if (k) keys.add(k);
      }
    }

    // Minimal superuser flag
    const perms = [...keys];
    const isSuperuser = perms.includes("all_access");

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      type: user.type,
      permissions: perms,        // e.g. ["all_access"] for Admin
      isSuperuser,               // convenience flag
    };
  } catch {
    return null;
  }
}

// Default export alias
export default getSessionUser;
