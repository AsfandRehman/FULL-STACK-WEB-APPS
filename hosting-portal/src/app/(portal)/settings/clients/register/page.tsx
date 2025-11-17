"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type PackageCategory = {
  id: number;
  name: string;
  packages: { id: number; name: string; expectedAmount: number }[];
};

type PackageSelection = {
  categoryId: number | null;
  packageId: number | null;
  customPrice: string;
  expectedAmount: number;
};

const CREATE_URL = "/api/clients";

const genPassword = (length = 12) => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$&!";
  let out = "";
  for (let i = 0; i < length; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
  return out;
};

export default function AddClientPage() {
  const router = useRouter();

  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });

  // fetched categories from API
  const [categories, setCategories] = useState<PackageCategory[]>([]);
  const [catLoading, setCatLoading] = useState(true);
  const [catError, setCatError] = useState<string | null>(null);

  // Selected packages (can add multiple)
  const [selectedPackages, setSelectedPackages] = useState<PackageSelection[]>([
    { categoryId: null, packageId: null, customPrice: "", expectedAmount: 0 },
  ]);

  const [loading, setLoading] = useState(false);

  // Load categories/packages from API
  useEffect(() => {
    let mounted = true;
    (async () => {
      setCatLoading(true);
      setCatError(null);
      try {
        const res = await fetch("/api/packages", { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as { categories: PackageCategory[] };
        if (!mounted) return;
        setCategories(data.categories ?? []);
      } catch (e: any) {
        if (!mounted) return;
        setCatError(e?.message || "Failed to load packages");
      } finally {
        if (mounted) setCatLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Detect the "Custom Web Apps" category id by name (case-insensitive)
  const customWebAppsCategoryId = useMemo(() => {
    const found = categories.find((c) => c.name.toLowerCase() === "custom web apps");
    return found?.id ?? null;
  }, [categories]);

  const isPackageOptional = (categoryId: number | null) =>
    !!categoryId && customWebAppsCategoryId !== null && categoryId === customWebAppsCategoryId;

  const updatePackageRow = (index: number, updates: Partial<PackageSelection>) => {
    setSelectedPackages((prev) => prev.map((row, i) => (i === index ? { ...row, ...updates } : row)));
  };

  const addAnotherPackage = () => {
    setSelectedPackages((prev) => [
      ...prev,
      { categoryId: null, packageId: null, customPrice: "", expectedAmount: 0 },
    ]);
  };

  const removePackageAt = (index: number) => {
    setSelectedPackages((prev) => prev.filter((_, i) => i !== index));
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    // Validation
    for (const [i, p] of selectedPackages.entries()) {
      if (!p.categoryId) {
        alert(`Please select a category for package #${i + 1}.`);
        return;
      }
      if (!isPackageOptional(p.categoryId) && !p.packageId) {
        alert(`Please select a package for package #${i + 1}.`);
        return;
      }
    }

    const normalizedPackages = selectedPackages.map((p) => {
      const base: any = {
        categoryId: p.categoryId,
        customPrice: p.customPrice?.trim() || undefined,
        expectedAmount: Number.isFinite(p.expectedAmount) ? p.expectedAmount : 0,
      };
      // If package is optional for this category and not chosen, omit packageId
      if (isPackageOptional(p.categoryId!) && !p.packageId) return base;
      return { ...base, packageId: p.packageId! };
    });

    const payload: any = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || undefined,
      packages: normalizedPackages,
    };
    if (form.password.trim()) payload.password = form.password.trim();

    setLoading(true);
    try {
      const res = await fetch(CREATE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        alert(`Failed (HTTP ${res.status})`);
        return;
      }

      alert(`Client "${form.name}" created successfully.`);

      setForm({ name: "", email: "", phone: "", password: "" });
      setSelectedPackages([{ categoryId: null, packageId: null, customPrice: "", expectedAmount: 0 }]);
      router.push("/settings/clients");
    } catch (err) {
      console.error(err);
      alert("Server error while creating client.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 max-w-3xl">
      <h1 className="text-xl font-semibold mb-4">Add New Client</h1>

      {/* Categories loader / error */}
      {catLoading && <div className="text-sm text-gray-600 mb-4">Loading packages…</div>}
      {catError && (
        <div className="text-sm text-red-600 mb-4">
          {catError} — try refreshing this page.
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid gap-6">
        {/* Client Info */}
        <div className="grid gap-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              placeholder="Name"
              className="border rounded px-3 py-2"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <input
              placeholder="Email"
              type="email"
              className="border rounded px-3 py-2"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              placeholder="Phone (optional)"
              className="border rounded px-3 py-2"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <div className="flex gap-2">
              <input
                placeholder="Set a password (leave blank to auto-generate)"
                className="border rounded px-3 py-2 w-full"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              <button
                type="button"
                className="border rounded px-3 py-2"
                onClick={() => setForm((p) => ({ ...p, password: genPassword() }))}
              >
                Generate
              </button>
            </div>
          </div>
        </div>

        {/* Packages */}
        <div className="grid gap-4">
          <div className="font-semibold text-lg">Package Selection</div>

          {selectedPackages.map((pkg, index) => {
            const category = categories.find((c) => c.id === pkg.categoryId);
            const selectedPkg = category?.packages.find((p) => p.id === pkg.packageId);
            const optional = isPackageOptional(pkg.categoryId);

            return (
              <div key={index} className="border rounded-md p-4 bg-gray-50 space-y-4">
                <div className="grid gap-3 sm:grid-cols-3">
                  {/* Category */}
                  <div className="grid gap-1">
                    <label className="text-sm font-medium">Category</label>
                    <select
                      className="border rounded px-3 py-2"
                      value={pkg.categoryId ?? ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        const id = val ? Number(val) : NaN;
                        updatePackageRow(index, {
                          categoryId: Number.isNaN(id) ? null : id,
                          packageId: null,
                          customPrice: "",
                          expectedAmount: 0,
                        });
                      }}
                      disabled={catLoading || !!catError}
                    >
                      <option value="">Select category</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Package */}
                  <div className="grid gap-1">
                    <label className="text-sm font-medium">
                      Package {optional && <span className="text-gray-500">(Optional)</span>}
                    </label>
                    <select
                      className="border rounded px-3 py-2"
                      value={pkg.packageId ?? ""}
                      disabled={!pkg.categoryId || catLoading || !!catError}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (!val) {
                          updatePackageRow(index, {
                            packageId: null,
                            customPrice: "",
                            expectedAmount: 0,
                          });
                          return;
                        }
                        const packageId = Number(val);
                        const sel = categories
                          .find((c) => c.id === pkg.categoryId)
                          ?.packages.find((p) => p.id === packageId);
                        updatePackageRow(index, {
                          packageId,
                          customPrice: sel?.expectedAmount?.toString() || "",
                          expectedAmount: sel?.expectedAmount ?? 0,
                        });
                      }}
                    >
                      <option value="">
                        {optional ? "Select package (optional)" : "Select package"}
                      </option>
                      {category?.packages.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — Approx. ${p.expectedAmount}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Price override */}
                  <div className="grid gap-1">
                    <label className="text-sm font-medium">Custom Price (optional)</label>
                    <input
                      className="border rounded px-3 py-2"
                      placeholder={selectedPkg ? `Default ${selectedPkg.expectedAmount}` : "e.g., 499"}
                      value={pkg.customPrice}
                      onChange={(e) => updatePackageRow(index, { customPrice: e.target.value })}
                    />
                  </div>
                </div>

                <div className="flex justify-between">
                  <div className="text-sm text-gray-600">Estimated: ${pkg.expectedAmount || 0}</div>
                  {selectedPackages.length > 1 && (
                    <button
                      type="button"
                      className="text-red-600 text-sm underline"
                      onClick={() => removePackageAt(index)}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          <div>
            <button type="button" className="border rounded px-3 py-2" onClick={addAnotherPackage}>
              + Add Another Package
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 justify-end">
          <button
            type="button"
            className="border rounded px-4 py-2"
            onClick={() => {
              setForm({ name: "", email: "", phone: "", password: "" });
              setSelectedPackages([{ categoryId: null, packageId: null, customPrice: "", expectedAmount: 0 }]);
            }}
          >
            Cancel
          </button>
          <button
            disabled={loading || catLoading || !!catError}
            className="rounded bg-black text-white px-4 py-2 disabled:opacity-50"
          >
            {loading ? "Saving..." : "Create Client"}
          </button>
        </div>
      </form>
    </div>
  );
}
