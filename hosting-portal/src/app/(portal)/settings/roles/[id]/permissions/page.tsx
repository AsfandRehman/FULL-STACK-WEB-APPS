// src/app/(portal)/settings/roles/[id]/permissions/page.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

type ApiGroup = {
  key: string;
  title: string;
  permissions: { key: string; label: string }[];
};

type ApiGetResponse = {
  groups: ApiGroup[];
  selected: string[]; // permission keys already assigned to the role
};

export default function EditRolePermissionsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const roleId = Number(params.id);

  const [groups, setGroups] = useState<ApiGroup[]>([]);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [q, setQ] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/permissions?roleId=${roleId}`, { cache: "no-store", credentials: "include" });
        if (!res.ok) throw new Error("Failed to load permissions");
        const data: ApiGetResponse = await res.json();
        if (!mounted) return;

        setGroups(data.groups ?? []);
        setChecked(new Set<string>(data.selected ?? []));
      } catch (e: any) {
        setError(e?.message ?? "Could not load permissions.");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [roleId]);

  // search filter across label or key
  const filtered = useMemo(() => {
    if (!q.trim()) return groups;
    const term = q.toLowerCase();
    return groups
      .map((g) => ({
        ...g,
        permissions: g.permissions.filter(
          (p) =>
            p.label.toLowerCase().includes(term) ||
            p.key.toLowerCase().includes(term)
        ),
      }))
      .filter((g) => g.permissions.length > 0);
  }, [groups, q]);

  const toggleOne = (key: string) =>
    setChecked((s) => {
      const next = new Set(s);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const setGroup = (permKeys: string[], value: boolean) =>
    setChecked((s) => {
      const next = new Set(s);
      for (const k of permKeys) value ? next.add(k) : next.delete(k);
      return next;
    });

  const selectAll = () =>
    setChecked(new Set(groups.flatMap((g) => g.permissions.map((p) => p.key))));
  const clearAll = () => setChecked(new Set());

  async function save() {
    setSaving(true);
    setError(null);
    setToast(null);
    try {
      const res = await fetch(`/api/permissions`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "ROLE",
          roleId,
          keys: Array.from(checked),
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error ?? "Save failed");
      }
      setToast("Permissions updated");
      setTimeout(() => setToast(null), 2500);
      router.push("/settings/roles");
    } catch (e: any) {
      setError(e?.message ?? "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold">Edit Role Permissions</h1>
          <Link href="/settings/roles" className="text-sm underline">Back</Link>
        </div>
        <div className="text-sm text-gray-600">Loading…</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="mb-2 flex items-center justify-between">
        <h1 className="text-xl font-semibold">Edit Role Permissions</h1>
        <Link href="/settings/roles" className="text-sm underline">Back</Link>
      </div>

      {error && <div className="text-sm text-red-600">{error}</div>}
      {toast && <div className="text-sm text-green-600">{toast}</div>}

      <div className="flex items-center gap-3">
        <input
          className="border rounded px-3 py-2 w-full max-w-md"
          placeholder="Search permission…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button onClick={clearAll} className="px-3 py-2 border rounded">
          Clear all
        </button>
        <button onClick={selectAll} className="px-3 py-2 border rounded">
          Select all
        </button>
      </div>

      <div className="grid gap-4">
        {filtered.length === 0 ? (
          <div className="text-sm text-gray-500">No permissions match your search.</div>
        ) : (
          filtered.map((group) => {
            const keys = group.permissions.map((p) => p.key);
            const checkedCount = keys.filter((k) => checked.has(k)).length;
            const allChecked = checkedCount === keys.length && keys.length > 0;
            const someChecked = checkedCount > 0 && checkedCount < keys.length;

            return (
              <div key={group.key} className="border rounded-md">
                <div className="flex items-center justify-between px-4 py-2 bg-gray-50 border-b">
                  <div className="font-medium">{group.title}</div>
                  <div className="flex items-center gap-2">
                    <button
                      className="text-xs px-2 py-1 border rounded"
                      onClick={() => setGroup(keys, true)}
                    >
                      Select group
                    </button>
                    <button
                      className="text-xs px-2 py-1 border rounded"
                      onClick={() => setGroup(keys, false)}
                    >
                      Clear group
                    </button>
                  </div>
                </div>

                <div className="p-3 flex flex-wrap gap-3">
                  {group.permissions.map((p) => (
                    <label key={p.key} className="inline-flex items-center gap-2 px-2 py-1 border rounded">
                      <input
                        type="checkbox"
                        checked={checked.has(p.key)}
                        onChange={() => toggleOne(p.key)}
                        disabled={saving}
                      />
                      <span className="text-sm">
                        <span className="font-mono">{p.label}</span>
                      </span>
                    </label>
                  ))}
                </div>

                <div className="px-4 pb-3 text-xs text-gray-500">
                  {allChecked ? "All selected" : someChecked ? "Partially selected" : "None selected"}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="flex justify-end gap-2">
        <Link href="/settings/roles" className="px-4 py-2 border rounded">Cancel</Link>
        <button
          disabled={saving}
          onClick={save}
          className="px-4 py-2 rounded bg-black text-white disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </div>
  );
}
