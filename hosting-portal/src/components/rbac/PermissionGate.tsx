"use client";
import { ReactNode } from "react";
import { hasAny } from "../../lib/permissions";

export default function PermissionGate({
  me,
  anyOf,
  children,
  fallback = null,
}: {
  me: { permissions?: string[] } | null | undefined;
  anyOf: string[];                     // e.g. ["formTemplates.create"]
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const perms = (me?.permissions ?? []).map((p) => p.toLowerCase());
  const allowed = hasAny(perms, anyOf.map((p) => p.toLowerCase()));
  return allowed ? <>{children}</> : <>{fallback}</>;
}
