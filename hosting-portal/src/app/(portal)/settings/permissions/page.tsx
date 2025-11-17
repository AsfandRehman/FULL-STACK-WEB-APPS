"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronDownIcon, ChevronRightIcon, RefreshCw } from "lucide-react";

interface Permission {
  id: string;          // equals `key` from API
  label: string;
  description?: string;
}

interface PermissionSection {
  title: string;       // equals group.title from API
  permissions: Permission[];
  isExpanded: boolean;
}

type ApiGroup = {
  key: string;
  title: string;
  permissions: { key: string; label: string }[];
};

type ApiGetResponse = {
  groups: ApiGroup[];
  selected: string[]; // not used here, but kept for compatibility
};

const PermissionsPage: React.FC = () => {
  const searchParams = useSearchParams();
  const roleId = searchParams.get("roleId");
  const userType = searchParams.get("userType"); // ADMIN | EMPLOYEE | CLIENT
  const userId = searchParams.get("userId");

  const [sections, setSections] = useState<PermissionSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState(""); // simple client-side filter
  const [allExpanded, setAllExpanded] = useState(true);

  // Fetch definitions from API
  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (roleId) qs.set("roleId", roleId);
      else if (userType) qs.set("userType", userType);
      else if (userId) qs.set("userId", userId);

      const res = await fetch(`/api/permissions${qs.toString() ? "?" + qs.toString() : ""}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`Failed to load permissions (${res.status})`);
      const data: ApiGetResponse = await res.json();

      // Build UI sections from API groups
      const built: PermissionSection[] = data.groups.map((g) => ({
        title: g.title,
        isExpanded: true,
        permissions: g.permissions
          .map((p) => ({
            id: p.key,
            label: p.label ?? p.key,
          }))
          .sort((a, b) =>
            (a.label || a.id).localeCompare(b.label || b.id, undefined, { sensitivity: "base" })
          ),
      }));

      // Optional: sort sections by title
      built.sort((a, b) =>
        (a.title || "").localeCompare(b.title || "", undefined, { sensitivity: "base" })
      );

      setSections(built);
      setAllExpanded(true);
    } catch (e: any) {
      setError(e?.message ?? "Something went wrong loading permissions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleId, userType, userId]);

  const totalPermissions = useMemo(
    () => sections.reduce((acc, s) => acc + s.permissions.length, 0),
    [sections]
  );

  const filteredSections = useMemo(() => {
    if (!query.trim()) return sections;
    const q = query.trim().toLowerCase();
    return sections
      .map((s) => ({
        ...s,
        permissions: s.permissions.filter(
          (p) =>
            p.label.toLowerCase().includes(q) ||
            p.id.toLowerCase().includes(q) ||
            (p.description?.toLowerCase().includes(q) ?? false)
        ),
      }))
      .filter((s) => s.permissions.length > 0);
  }, [sections, query]);

  const toggleSectionExpand = (index: number) => {
    setSections((prev) =>
      prev.map((section, i) =>
        i === index ? { ...section, isExpanded: !section.isExpanded } : section
      )
    );
  };

  const setAll = (expanded: boolean) => {
    setSections((prev) => prev.map((s) => ({ ...s, isExpanded: expanded })));
    setAllExpanded(expanded);
  };

  return (
    <div className="w-full">
      {/* Header / Hero */}
      <div className="w-full border-b border-gray-200 bg-white">
        <div className="mx-auto w-full px-6 lg:px-10 py-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-gray-900">
                Permissions Catalog
              </h1>
              <p className="text-gray-600 mt-1">
                Read-only view of permission groups and items.
              </p>
              {(roleId || userType || userId) && (
                <p className="text-xs text-gray-500 mt-1">
                  Target:&nbsp;
                  {roleId
                    ? `Role #${roleId}`
                    : userType
                    ? `UserType: ${userType}`
                    : `User #${userId}`}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="text-sm text-gray-700 bg-gray-100 px-3 py-1.5 rounded-md">
                Total Groups:{" "}
                <span className="font-medium">{sections.length}</span>
              </div>
              <div className="text-sm text-gray-700 bg-gray-100 px-3 py-1.5 rounded-md">
                Total Permissions:{" "}
                <span className="font-medium">{totalPermissions}</span>
              </div>
              <button
                onClick={() => load()}
                className="inline-flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-md border border-gray-300 hover:bg-gray-50 transition"
                disabled={loading}
                title="Reload from server"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </button>
            </div>
          </div>

          {/* Search */}
          <div className="mt-5 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search permissions by label, key, or description…"
              className="w-full sm:max-w-xl rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setAll(true)}
                className={`px-3 py-2 text-sm rounded-md border ${
                  allExpanded
                    ? "bg-gray-100 text-gray-600 border-gray-300"
                    : "hover:bg-gray-50 border-gray-300"
                }`}
              >
                Expand All
              </button>
              <button
                onClick={() => setAll(false)}
                className={`px-3 py-2 text-sm rounded-md border ${
                  !allExpanded
                    ? "bg-gray-100 text-gray-600 border-gray-300"
                    : "hover:bg-gray-50 border-gray-300"
                }`}
              >
                Collapse All
              </button>
            </div>
          </div>

          {/* Status */}
          <div className="mt-3 h-6">
            {loading && <p className="text-sm text-gray-500">Loading permissions…</p>}
            {error && <p className="text-sm text-red-600">{error}</p>}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto w-full px-6 lg:px-10 py-8">
        {filteredSections.length === 0 && !loading ? (
          <div className="text-sm text-gray-500">No permissions match your search.</div>
        ) : (
          <div className="space-y-5">
            {filteredSections.map((section, index) => {
              const count = section.permissions.length;

              return (
                <div key={section.title} className="rounded-xl border border-gray-200 overflow-hidden bg-white shadow-sm">
                  {/* Section Header */}
                  <div className="flex items-center justify-between p-4 sm:p-5 bg-gray-50">
                    <button
                      type="button"
                      className="flex items-center gap-3 cursor-pointer"
                      onClick={() => toggleSectionExpand(index)}
                    >
                      {section.isExpanded ? (
                        <ChevronDownIcon className="h-5 w-5 text-gray-500" />
                      ) : (
                        <ChevronRightIcon className="h-5 w-5 text-gray-500" />
                      )}
                      <div className="text-left">
                        <h2 className="text-base sm:text-lg font-semibold text-gray-900 leading-tight">
                          {section.title}
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {count} permission{count === 1 ? "" : "s"}
                        </p>
                      </div>
                    </button>

                    <div className="hidden sm:block text-xs text-gray-500">
                      Click to {section.isExpanded ? "collapse" : "expand"}
                    </div>
                  </div>

                  {/* Section Content */}
                  {section.isExpanded && (
                    <div className="p-4 sm:p-5 border-t border-gray-200">
                      {/* Tag grid for permissions */}
                      <div className="flex flex-wrap gap-2">
                        {section.permissions.map((p) => (
                          <span
                            key={p.id}
                            className="inline-flex items-center gap-2 rounded-full border border-gray-300 px-3 py-1.5 text-xs sm:text-sm text-gray-700 bg-white hover:bg-gray-50"
                            title={p.id}
                          >
                            <span className="font-medium">{p.label}</span>
                            <span className="hidden sm:inline text-[11px] text-gray-500">
                              ({p.id})
                            </span>
                          </span>
                        ))}
                      </div>

                      {/* Optional descriptions list (renders only if any exist) */}
                      {section.permissions.some((p) => p.description) && (
                        <div className="mt-5">
                          <h3 className="text-xs uppercase tracking-wide text-gray-500 mb-2">
                            Descriptions
                          </h3>
                          <ul className="space-y-2">
                            {section.permissions
                              .filter((p) => p.description)
                              .map((p) => (
                                <li key={`${p.id}-desc`} className="text-sm text-gray-700">
                                  <span className="font-medium">{p.label}:</span>{" "}
                                  <span className="text-gray-600">{p.description}</span>
                                </li>
                              ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default PermissionsPage;
