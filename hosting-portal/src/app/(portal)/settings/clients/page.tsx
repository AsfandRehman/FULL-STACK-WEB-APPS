// app/(portal)/settings/clients/page.tsx
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

type ClientStatus =
  | "NOT_ONBOARDED"
  | "ONBOARDED"
  | "ACTIVE"
  | "INACTIVE"
  | "COMPLETED"
  | "REFUNDED";

type ClientRow = {
  id: number; // client id
  status: ClientStatus;
  greetedOnce: boolean;
  packagesCount?: number;
  user: { id: number; name: string; email: string; phone?: string | null };
};

const STATUS_OPTIONS: ClientStatus[] = [
  "NOT_ONBOARDED",
  "ONBOARDED",
  "ACTIVE",
  "INACTIVE",
  "COMPLETED",
  "REFUNDED",
];

export default function ClientsPage() {
  const [rows, setRows] = useState<ClientRow[]>([]);
  const [loading, setLoading] = useState(false);

  // Edit modal state
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState<string>("");
  const [editGreetedOnce, setEditGreetedOnce] = useState(false);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/clients", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as ClientRow[];
        setRows(data);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openEditModal(row: ClientRow) {
    setEditId(row.id);
    setEditName(row.user.name);
    setEditEmail(row.user.email);
    setEditPhone(row.user.phone ?? "");
    setEditGreetedOnce(row.greetedOnce);
    setOpen(true);
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editId) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/clients/${editId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName.trim(),
          email: editEmail.trim().toLowerCase(),
          phone: editPhone.trim() || null,
          greetedOnce: !!editGreetedOnce,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        alert(json?.error || `Failed to update (HTTP ${res.status})`);
        return;
      }
      setOpen(false);
      setEditId(null);
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(id: number, next: ClientStatus) {
    // optimistic update
    const prev = rows;
    setRows((r) => r.map((c) => (c.id === id ? { ...c, status: next } : c)));

    try {
      const res = await fetch(`/api/clients/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) {
        setRows(prev);
        const err = await res.json().catch(() => null);
        alert(err?.error || `Failed to update status (HTTP ${res.status})`);
      }
    } catch {
      setRows(prev);
      alert("Network error while updating status");
    }
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">Clients</h1>
        <Link href="/settings/clients/register" className="rounded bg-black text-white px-4 py-2">
          Add New Client
        </Link>
      </div>

      <div className="border rounded-md overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 border">No.</th>
              <th className="p-2 border">Name</th>
              <th className="p-2 border">Email</th>
              <th className="p-2 border">Phone</th>
              <th className="p-2 border">Packages</th>
              <th className="p-2 border">Status</th>
              <th className="p-2 border w-12 text-center">Edit</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="p-4 text-center text-gray-500">Loading…</td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-4 text-center text-gray-500">No clients found</td>
              </tr>
            ) : (
              rows.map((c, i) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="p-2 border">{i + 1}</td>
                  <td className="p-2 border">{c.user.name}</td>
                  <td className="p-2 border">{c.user.email}</td>
                  <td className="p-2 border">{c.user.phone ?? "—"}</td>
                  <td className="p-2 border">{typeof c.packagesCount === "number" ? c.packagesCount : 0}</td>
                  <td className="p-2 border">
                    <select
                      className="border rounded px-2 py-1"
                      value={c.status}
                      onChange={(e) => updateStatus(c.id, e.target.value as ClientStatus)}
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s.replaceAll("_", " ")}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-2 border text-center">
                    <button
                      onClick={() => openEditModal(c)}
                      className="inline-flex items-center justify-center p-1 rounded hover:bg-gray-200"
                      title="Edit client"
                    >
                      {/* Pencil icon (inline SVG) */}
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M13.586 3.586a2 2 0 1 1 2.828 2.828l-.793.793-2.828-2.828.793-.793zM12.379 5.5 4 13.879V17h3.121L15.5 8.621l-3.121-3.12z" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Edit modal */}
      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[60]">
          <div className="bg-white rounded-md p-4 w-full max-w-md">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">Edit Client</h3>
              <button onClick={() => setOpen(false)} className="text-sm">✕</button>
            </div>

            <form onSubmit={saveEdit} className="grid gap-3">
              <div className="grid gap-2">
                <label className="text-sm font-medium">Name</label>
                <input
                  className="border rounded px-3 py-2"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                />
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium">Email</label>
                <input
                  type="email"
                  className="border rounded px-3 py-2"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  required
                />
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium">Phone (optional)</label>
                <input
                  className="border rounded px-3 py-2"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                />
              </div>
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={editGreetedOnce}
                  onChange={(e) => setEditGreetedOnce(e.target.checked)}
                />
                Greeted once
              </label>

              <div className="flex justify-end gap-2 pt-1">
                <button type="button" className="border rounded px-4 py-2" onClick={() => setOpen(false)}>
                  Cancel
                </button>
                <button
                  disabled={saving}
                  className="rounded bg-black text-white px-4 py-2 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
