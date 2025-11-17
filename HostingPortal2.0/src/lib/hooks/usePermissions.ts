// lib/hooks/usePermissions.ts
"use client";

import { useState, useEffect } from "react";
import { canonResource } from "@/lib/rbac-norm";

type PermissionCache = {
  permissions: string[];
  loading: boolean;
  error: string | null;
};

let globalCache: PermissionCache | null = null;
const listeners = new Set<(cache: PermissionCache) => void>();

function notifyListeners() {
  if (globalCache) {
    listeners.forEach((listener) => listener(globalCache!));
  }
}

async function fetchPermissions(): Promise<string[]> {
  const res = await fetch("/api/me/permissions", { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to load permissions (${res.status})`);
  const data = await res.json();
  return data.permissions ?? [];
}

function hasPerm(perms: string[], resource: string, action: string): boolean {
  if (perms.includes("all_access")) return true;
  const R = canonResource(resource).toLowerCase();
  const A = action.toLowerCase();
  return (
    perms.includes(`${R}_${A}`) ||
    perms.includes(`${A}_${R}`)
  );
}

function hasAnyPerm(perms: string[], resource: string): boolean {
  if (perms.includes("all_access")) return true;
  const actions = ["view", "create", "update", "delete"];
  return actions.some((a) => hasPerm(perms, resource, a));
}

export function usePermissions() {
  const [cache, setCache] = useState<PermissionCache>(
    globalCache || { permissions: [], loading: true, error: null }
  );

  useEffect(() => {
    // Subscribe to global cache updates
    listeners.add(setCache);

    // Initial fetch if not already loaded
    if (!globalCache) {
      globalCache = { permissions: [], loading: true, error: null };
      notifyListeners();

      fetchPermissions()
        .then((permissions) => {
          globalCache = { permissions, loading: false, error: null };
          notifyListeners();
        })
        .catch((e) => {
          globalCache = {
            permissions: [],
            loading: false,
            error: e?.message ?? "Failed to load permissions",
          };
          notifyListeners();
        });
    }

    return () => {
      listeners.delete(setCache);
    };
  }, []);

  return {
    permissions: cache.permissions,
    loading: cache.loading,
    error: cache.error,
    
    // Helper functions
    can: (resource: string, action: "view" | "create" | "update" | "delete") =>
      hasPerm(cache.permissions, resource, action),
    
    canAny: (resource: string) => hasAnyPerm(cache.permissions, resource),
    
    canCreate: (resource: string) => hasPerm(cache.permissions, resource, "create"),
    
    canView: (resource: string) => hasPerm(cache.permissions, resource, "view"),
    
    canUpdate: (resource: string) => hasPerm(cache.permissions, resource, "update"),
    
    canDelete: (resource: string) => hasPerm(cache.permissions, resource, "delete"),
    
    hasAllAccess: () => cache.permissions.includes("all_access"),
  };
}

// Example usage in components:
// const { can, loading } = usePermissions();
// if (loading) return <LoadingSpinner />;
// if (!can("users", "create")) return null; // Hide button
// <Link href="/users/add">Add User</Link>