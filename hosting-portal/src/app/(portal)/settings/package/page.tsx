"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Category = { id: number; name: string };
type PackageRow = { id: number; name: string; expectedAmount: number; categoryId: number };
type CategoryWithPkgs = Category & { packages: PackageRow[] };

type PackagesResponse = {
  categories: CategoryWithPkgs[];
};

export default function PackagesPage() {
  const [data, setData] = useState<CategoryWithPkgs[]>([]);
  const [loading, setLoading] = useState(false);

  // Edit modal state
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editCategoryId, setEditCategoryId] = useState<number | "">("");

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/packages");
      if (!res.ok) return;
      const json: PackagesResponse = await res.json();
      setData(json.categories);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const allPackages = useMemo(() => {
    const rows: Array<PackageRow & { categoryName: string }> = [];
    for (const c of data) {
      for (const p of c.packages) {
        rows.push({ ...p, categoryName: c.name });
      }
    }
    return rows;
  }, [data]);

  const categories = useMemo<Category[]>(() => data.map((c) => ({ id: c.id, name: c.name })), [data]);

  function openEdit(p: PackageRow & { categoryName: string }) {
    setEditId(p.id);
    setEditName(p.name);
    setEditAmount(String(p.expectedAmount));
    setEditCategoryId(p.categoryId);
    setOpen(true);
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editId) return;

    const payload: any = { entity: "package", id: editId };
    if (editName.trim()) payload.name = editName.trim();

    const amount = Number(editAmount);
    if (Number.isFinite(amount) && amount >= 0) payload.expectedAmount = amount;
    else return alert("Enter a valid non-negative amount");

    if (editCategoryId) payload.categoryId = Number(editCategoryId);

    const res = await fetch("/api/packages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      alert(json?.error || `Failed (HTTP ${res.status})`);
      return;
    }

    setOpen(false);
    setEditId(null);
    await load();
  }

  return (
    <div className="p-6 max-w-5xl">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-semibold">Packages</h1>
        <Link
          href="/settings/package/add"
          className="rounded bg-black text-white px-4 py-2 text-sm hover:bg-gray-800"
        >
          + Add Package
        </Link>
      </div>

      <div className="border rounded-md p-4">
        {loading ? (
          <div className="text-sm text-gray-600">Loading…</div>
        ) : allPackages.length === 0 ? (
          <div className="text-sm text-gray-600">No packages yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left border-b">
                  <th className="py-2 px-2">ID</th>
                  <th className="py-2 px-2">Package</th>
                  <th className="py-2 px-2">Category</th>
                  <th className="py-2 px-2">Expected</th>
                  <th className="py-2 px-2"></th>
                </tr>
              </thead>
              <tbody>
                {allPackages.map((p) => (
                  <tr key={p.id} className="border-b hover:bg-gray-50">
                    <td className="py-2 px-2">{p.id}</td>
                    <td className="py-2 px-2">{p.name}</td>
                    <td className="py-2 px-2">{p.categoryName}</td>
                    <td className="py-2 px-2">${p.expectedAmount}</td>
                    <td className="py-2 px-2">
                      <button className="text-blue-600 underline" onClick={() => openEdit(p)}>
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[60]">
          <div className="bg-white rounded-md p-4 w-full max-w-md">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">Edit Package</h3>
              <button onClick={() => setOpen(false)} className="text-sm">✕</button>
            </div>

            <form onSubmit={saveEdit} className="grid gap-3">
              <input
                className="border rounded px-3 py-2"
                placeholder="Package name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
              />
              <input
                className="border rounded px-3 py-2"
                placeholder="Expected amount"
                value={editAmount}
                onChange={(e) => setEditAmount(e.target.value)}
                inputMode="decimal"
              />
              <div>
                <label className="text-sm font-medium">Category</label>
                <select
                  className="border rounded px-3 py-2 w-full mt-1"
                  value={editCategoryId ?? ""}
                  onChange={(e) =>
                    setEditCategoryId(e.target.value ? Number(e.target.value) : "")
                  }
                >
                  <option value="">-- Select --</option>
                  {categories.map((c) => (
                    <option value={c.id} key={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button type="button" className="border rounded px-4 py-2" onClick={() => setOpen(false)}>
                  Cancel
                </button>
                <button className="rounded bg-black text-white px-4 py-2">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
