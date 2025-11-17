// lib/audit.ts
import { prisma } from "@/lib/prisma";
import type { NextRequest } from "next/server";
import type { AuditAction, AuditTarget, Role } from "@prisma/client";

type LogParams = {
  action: AuditAction;
  targetType: AuditTarget;
  targetId?: number | null;
  actorId?: number | null;
  actorRole?: Role | null;
  meta?: Record<string, any>;
  req?: NextRequest | { headers?: Headers | Record<string, string | undefined> };
};

export async function logEvent({
  action,
  targetType,
  targetId = null,
  actorId = null,
  actorRole = null,
  meta = {},
  req,
}: LogParams) {
  try {
    const headers = (req as any)?.headers;
    const get = (k: string) =>
      typeof headers?.get === "function" ? headers.get(k) : headers?.[k];

    const ip =
      get?.("x-real-ip") ||
      get?.("x-forwarded-for")?.split(",")[0]?.trim() ||
      undefined;

    const userAgent = get?.("user-agent") || undefined;

    await prisma.auditLog.create({
      data: {
        action,
        targetType,
        targetId: targetId ?? undefined,
        actorId: actorId ?? undefined,
        actorRole: actorRole ?? undefined,
        ip,
        userAgent,
        meta,
      },
    });
  } catch (e) {
    // avoid breaking the main flow on log failure
    console.error("[AUDIT_LOG_FAILED]", e);
  }
}
