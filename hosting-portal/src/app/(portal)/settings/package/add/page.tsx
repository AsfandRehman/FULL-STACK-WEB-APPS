"use client";

import { useEffect, useState } from "react";


type Category = { id: number; name: string };
type PackageRow = { id: number; name: string; expectedAmount: number; categoryId: number };

type PackagesResponse = {
  categories: Array<{
    id: number;
    name: string;
    packages: PackageRow[];
  }>;
};

export default function AddPackagePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);

  // Create Category form
  const [newCategory, setNewCategory] = useState("");

  // Create Package form
  const [pkgName, setPkgName] = useState("");
  const [pkgAmount, setPkgAmount] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [altCategoryName, setAltCategoryName] = useState("");

  async function fetchCategories() {
    const res = await fetch("/api/packages");
    if (!res.ok) return;
    const data: PackagesResponse = await res.json();
    const cats = data.categories.map((c) => ({ id: c.id, name: c.name }));
    setCategories(cats);
  }

  useEffect(() => {
    fetchCategories();
  }, []);

  async function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    const name = newCategory.trim();
    if (!name) return alert("Category name is required");
    setLoading(true);
    try {
      const res = await fetch("/api/packages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entity: "category", name }),
      });
      const data = await res.json();
      if (!res.ok) return alert(data?.error || `Failed (HTTP ${res.status})`);
      setNewCategory("");
      await fetchCategories();
      alert(`Category "${data.category?.name ?? name}" created`);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreatePackage(e: React.FormEvent) {
    e.preventDefault();

    const name = pkgName.trim();
    const amount = Number(pkgAmount);
    if (!name) return alert("Package name is required");
    if (!Number.isFinite(amount) || amount < 0) return alert("Enter a valid non-negative amount");

    const payload: any = { entity: "package", name, expectedAmount: amount };
    if (selectedCategoryId) payload.categoryId = Number(selectedCategoryId);
    else {
      const newCatName = altCategoryName.trim();
      if (!newCatName) return alert("Select a category or type a new category name");
      payload.categoryName = newCatName;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/packages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) return alert(data?.error || `Failed (HTTP ${res.status})`);
      setPkgName("");
      setPkgAmount("");
      setSelectedCategoryId("");
      setAltCategoryName("");
      await fetchCategories();
      alert(`Package "${data.package?.name ?? name}" created`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 max-w-5xl">
      <h1 className="text-2xl font-semibold mb-6">Add Packages & Categories</h1>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Create Category */}
        <div className="border rounded-md p-4">
          <h2 className="font-semibold mb-3">Create Category</h2>
          <form onSubmit={handleCreateCategory} className="grid gap-3">
            <input
              className="border rounded px-3 py-2"
              placeholder="Category name (e.g., Website Development)"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
            />
            <button className="rounded bg-black text-white px-4 py-2 disabled:opacity-50" disabled={loading}>
              {loading ? "Saving..." : "Add Category"}
            </button>
          </form>

          <div className="mt-4">
            <div className="text-sm text-gray-700 mb-1">Existing Categories</div>
            <ul className="list-disc list-inside text-sm text-gray-600">
              {categories.length === 0 && <li>None yet</li>}
              {categories.map((c) => (
                <li key={c.id}>{c.name}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Create Package */}
        <div className="border rounded-md p-4">
          <h2 className="font-semibold mb-3">Create Package</h2>
          <form onSubmit={handleCreatePackage} className="grid gap-3">
            <input
              className="border rounded px-3 py-2"
              placeholder="Package name (e.g., Landing Page)"
              value={pkgName}
              onChange={(e) => setPkgName(e.target.value)}
            />
            <input
              className="border rounded px-3 py-2"
              placeholder="Expected amount (e.g., 1499)"
              value={pkgAmount}
              onChange={(e) => setPkgAmount(e.target.value)}
              inputMode="decimal"
            />

            {/* Choose existing OR type a new category */}
            <div className="grid gap-2">
              <label className="text-sm font-medium">Select existing category (optional)</label>
              <select
                className="border rounded px-3 py-2"
                value={selectedCategoryId}
                onChange={(e) => {
                  setSelectedCategoryId(e.target.value);
                  if (e.target.value) setAltCategoryName("");
                }}
              >
                <option value="">-- None --</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <div className="text-xs text-gray-500">Or create a new category for this package:</div>
              <input
                className="border rounded px-3 py-2"
                placeholder="New category name (e.g., Custom Web Apps)"
                value={altCategoryName}
                onChange={(e) => {
                  setAltCategoryName(e.target.value);
                  if (e.target.value) setSelectedCategoryId("");
                }}
              />
            </div>

            <button className="rounded bg-black text-white px-4 py-2 disabled:opacity-50" disabled={loading}>
              {loading ? "Saving..." : "Add Package"}
            </button>
          </form>
        </div>
      </div>

      {/* All Packages (with edit) */}
      
    </div>
  );
}
