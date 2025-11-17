// app/clients/[id]/edit/page.tsx
"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { toast } from "sonner";

// ===== Types
type Pkg = { id: number; name: string; expectedAmount: number; categoryId: number };
type PackageCategory = { id: number; name: string; packages: Pkg[] };

type PackageStatus =
  | "NOT_STARTED"
  | "IN_PROGRESS"
  | "UNDER_REVIEW"
  | "SENT_TO_CLIENT"
  | "COMPLETED";

const PACKAGE_STATUS_OPTIONS: { value: PackageStatus; label: string }[] = [
  { value: "NOT_STARTED", label: "Not Started" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "UNDER_REVIEW", label: "Under Review" },
  { value: "SENT_TO_CLIENT", label: "Sent to Client" },
  { value: "COMPLETED", label: "Completed" },
];

type PackageSelection = {
  categoryId: number | null;
  packageId: number | null;
  customPrice: string; // user input
  status: PackageStatus; // NEW
};

type ClientDto = {
  id: number | string;
  name: string;
  email: string;
  phone?: string | null;
  packages: Array<{
    categoryId: number | null;
    packageId: number | null;
    customPrice?: number | string | null;
    expectedAmount?: number | null;
    status?: PackageStatus | null; // NEW
  }>;
};

// ===== Constants
const CLIENTS_URL = "/api/clients";
const CATEGORIES_URL = "/api/categories";
const CURRENCY = "USD";
const LOCALE = "en-US";
const BRAND = "#3354A5";

// Money helpers
const MONEY = new Intl.NumberFormat(LOCALE, { style: "currency", currency: CURRENCY });
const formatMoney = (n: number | undefined | null) => {
  const v = Number(n || 0);
  try {
    return MONEY.format(v);
  } catch {
    return `$${v.toFixed(2)}`;
  }
};
const parseMoneyInput = (input: string) => {
  const cleaned = (input || "").replace(/[^0-9.]/g, "");
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
};

export default function EditClientPage() {
  const router = useRouter();
  const { id: clientId } = useParams<{ id: string }>();

  // Client form (fields supported by PATCH)
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [showErrors, setShowErrors] = useState(false);
  const [initialLoaded, setInitialLoaded] = useState(false);

  // Categories (with embedded packages)
  const [categories, setCategories] = useState<PackageCategory[]>([]);
  const [catLoading, setCatLoading] = useState(true);
  const [catError, setCatError] = useState<string | null>(null);

  // Selected packages (saved via PATCH)
  const [selectedPackages, setSelectedPackages] = useState<PackageSelection[]>([
    { categoryId: null, packageId: null, customPrice: "", status: "IN_PROGRESS" },
  ]);

  const [saving, setSaving] = useState(false);
  const lastRowRef = useRef<HTMLDivElement | null>(null);

  // 1) Load categories (reads json.data; normalize expectedAmount)
  useEffect(() => {
    let mounted = true;
    (async () => {
      setCatLoading(true);
      setCatError(null);
      try {
        const res = await fetch(CATEGORIES_URL, { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        const arr = Array.isArray(json?.data) ? json.data : [];
        const normalized: PackageCategory[] = arr.map((c: any) => ({
          id: Number(c.id),
          name: String(c.name),
          packages: Array.isArray(c.packages)
            ? c.packages.map((p: any) => ({
                id: Number(p.id),
                name: String(p.name),
                categoryId: Number(p.categoryId),
                expectedAmount: Number(p.expectedAmount ?? 0),
              }))
            : [],
        }));
        if (!mounted) return;
        setCategories(normalized);
      } catch (e: any) {
        if (!mounted) return;
        const msg = e?.message || "Failed to load categories";
        setCatError(msg);
        toast.error(msg);
      } finally {
        if (mounted) setCatLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // 2) Load client after categories (for better mapping)
  useEffect(() => {
    if (catLoading || catError) return;
    let mounted = true;
    (async () => {
      try {
        const res = await fetch(`${CLIENTS_URL}/${clientId}`, { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as { client: ClientDto };
        if (!mounted) return;

        setForm({
          name: data.client.name ?? "",
          email: data.client.email ?? "",
          phone: data.client.phone ?? "",
        });

        const rows: PackageSelection[] =
          (data.client.packages || []).map((p) => ({
            categoryId: p.categoryId ?? null,
            packageId: p.packageId ?? null,
            customPrice:
              typeof p.customPrice === "number"
                ? String(p.customPrice)
                : (p.customPrice ?? "") || "",
            status: (p.status as PackageStatus) || "IN_PROGRESS",
          })) || [];

        setSelectedPackages(
          rows.length ? rows : [{ categoryId: null, packageId: null, customPrice: "", status: "IN_PROGRESS" }]
        );
        setInitialLoaded(true);
      } catch (e: any) {
        console.error(e);
        toast.error(e?.message || "Failed to load client.");
      }
    })();
    return () => {
      mounted = false;
    };
  }, [catLoading, catError, clientId]);

  // Optional: category name equals "Custom WebApps" (case/space-insensitive)
  const customWebAppsCategoryId = useMemo(() => {
    const norm = (s: string) => s.toLowerCase().replace(/\s+/g, "");
    const found = categories.find((c) => norm(c.name) === norm("Custom WebApps"));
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
      { categoryId: null, packageId: null, customPrice: "", status: "IN_PROGRESS" },
    ]);
    setTimeout(() => lastRowRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 0);
  };

  const removePackageAt = (index: number) => {
    setSelectedPackages((prev) => prev.filter((_, i) => i !== index));
  };

  // Derived prices (for UI + payload expectedAmount)
  const derivedRowEstimate = (row: PackageSelection) => {
    const cat = categories.find((c) => c.id === row.categoryId);
    const pkg = cat?.packages.find((p) => p.id === row.packageId);
    const custom = parseMoneyInput(row.customPrice);
    return custom > 0 ? custom : pkg?.expectedAmount ?? 0;
  };

  const totalEstimated = useMemo(
    () => selectedPackages.reduce((sum, r) => sum + derivedRowEstimate(r), 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedPackages, categories]
  );

  // Top-level validation
  const validateTop = () => {
    const next: { name?: string; email?: string } = {};
    if (!form.name.trim()) next.name = "Name is required.";
    if (!form.email.trim()) next.email = "Email is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  // Per-row validation (for UI + enabling submit)
  const rowErrors = useMemo(() => {
    return selectedPackages.map((p) => {
      const categoryMissing = !p.categoryId;
      const packageMissing = !!p.categoryId && !isPackageOptional(p.categoryId) && !p.packageId;
      return { categoryMissing, packageMissing };
    });
  }, [selectedPackages, customWebAppsCategoryId]);

  const packagesValid = useMemo(
    () => rowErrors.every((r) => !r.categoryMissing && !r.packageMissing),
    [rowErrors]
  );

  const canSubmit = useMemo(() => {
    const okTop = form.name.trim().length > 0 && form.email.trim().length > 0;
    return okTop && packagesValid && !catLoading && !catError;
  }, [form, packagesValid, catLoading, catError]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setShowErrors(true);
    if (!validateTop() || !packagesValid) return;

    // Prepare packages for PATCH
    const normalizedPackages = selectedPackages.map((p) => {
      const base: any = {
        categoryId: p.categoryId,
        customPrice: p.customPrice?.trim() || undefined,
        expectedAmount: derivedRowEstimate(p),
        status: p.status || "IN_PROGRESS", // NEW
      };
      return p.packageId ? { ...base, packageId: p.packageId } : base; // backend may skip rows without packageId
    });

    const payload: any = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || undefined,
      packages: normalizedPackages,
    };

    setSaving(true);
    try {
      const res = await fetch(`${CLIENTS_URL}/${clientId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        let msg = `Failed to update (HTTP ${res.status})`;
        try {
          const j = await res.json();
          if (j?.error) msg = j.error;
        } catch {
          // ignore parse errors
        }
        toast.error(msg);
        return;
      }

      toast.success(`Client "${form.name}" updated successfully.`);
      router.push("/clients");
    } catch (err) {
      console.error(err);
      toast.error("Server error while updating client.");
    } finally {
      setSaving(false);
    }
  }

  const resetAll = () => {
    router.refresh();
  };

  // ===== UI
  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto" style={{ ["--brand" as any]: BRAND }}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">
            Edit Client
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            Update the client and attached packages.
          </p>
        </div>
        <button
          onClick={() => router.back()}
          className="rounded-md border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 py-2 text-sm text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
        >
          Back
        </button>
      </div>

      <div className="rounded-lg border border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6">
        {/* Loaders / errors */}
        {!initialLoaded && (
          <div className="space-y-3 mb-6">
            <div className="h-4 w-40 animate-pulse rounded bg-gray-200 dark:bg-neutral-800" />
            <div className="h-10 w-full animate-pulse rounded bg-gray-200 dark:bg-neutral-800" />
            <div className="h-10 w-2/3 animate-pulse rounded bg-gray-200 dark:bg-neutral-800" />
          </div>
        )}
        {catLoading && (
          <div className="text-sm text-gray-600 dark:text-gray-300 mb-2">Loading categories…</div>
        )}
        {catError && (
          <div className="text-sm text-red-600 mb-4">{catError} — try refreshing this page.</div>
        )}

        {initialLoaded && (
          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            {/* Client Info */}
            <section className="space-y-4">
              <h2 className="font-medium text-gray-900 dark:text-white">Client Information</h2>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">
                    Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    placeholder="Name"
                    className={`w-full rounded-md border px-3 py-2 text-gray-900 dark:text-white outline-none focus-visible:ring-2 focus-visible:ring-[--brand] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-neutral-900 ${
                      showErrors && errors.name
                        ? "border-red-500"
                        : "border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-900"
                    }`}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? "name-error" : undefined}
                    required
                  />
                  {showErrors && errors.name && (
                    <p id="name-error" className="mt-1 text-xs text-red-600">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">
                    Email <span className="text-red-600">*</span>
                  </label>
                  <input
                    placeholder="Email"
                    type="email"
                    className={`w-full rounded-md border px-3 py-2 text-gray-900 dark:text-white outline-none focus-visible:ring-2 focus-visible:ring-[--brand] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-neutral-900 ${
                      showErrors && errors.email
                        ? "border-red-500"
                        : "border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-900"
                    }`}
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    required
                  />
                  {showErrors && errors.email && (
                    <p id="email-error" className="mt-1 text-xs text-red-600">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">
                    Phone <span className="text-gray-500">(optional)</span>
                  </label>
                  <input
                    placeholder="e.g., +1 555 123 4567"
                    className="w-full rounded-md border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 py-2 text-gray-900 dark:text-white outline-none focus-visible:ring-2 focus-visible:ring-[--brand] focus-visible:ring-offset-2"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>

                {/* Password disabled on edit */}
                <div>
                  <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1 text-opacity-70">
                    Password
                  </label>
                  <input
                    disabled
                    className="w-full rounded-md border border-gray-200 dark:border-neutral-800 bg-gray-50 dark:bg-neutral-800/60 px-3 py-2 text-gray-400 dark:text-neutral-400"
                    placeholder="Password changes are coming soon…"
                  />
                </div>
              </div>
            </section>

            <hr className="border-gray-200 dark:border-neutral-800" />

            {/* Packages */}
            <section className="space-y-4">
              <div className="flex items-baseline justify-start">
                <h2 className="font-medium text-gray-900 dark:text-white">Package Selection</h2>
              </div>

              {selectedPackages.map((pkg, index) => {
                const category = categories.find((c) => c.id === pkg.categoryId);
                const pkgs = category?.packages ?? [];
                const selectedPkg = pkg.packageId ? pkgs.find((p) => p.id === pkg.packageId) : undefined;
                const optional = isPackageOptional(pkg.categoryId);
                const isLast = index === selectedPackages.length - 1;

                const errs = (() => {
                  const categoryMissing = !pkg.categoryId;
                  const packageMissing = !!pkg.categoryId && !optional && !pkg.packageId;
                  return { categoryMissing, packageMissing };
                })();

                return (
                  <div
                    key={index}
                    className="rounded-md border border-gray-200 dark:border-neutral-800 p-4 bg-white dark:bg-neutral-900 space-y-4"
                    ref={isLast ? lastRowRef : undefined}
                  >
                    {/* Row header */}
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        Package #{index + 1}
                      </div>
                      {selectedPackages.length > 1 && (
                        <button
                          type="button"
                          className="text-sm text-red-600 hover:underline"
                          onClick={() => removePackageAt(index)}
                          aria-label={`Remove package #${index + 1}`}
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      {/* Category */}
                      <div>
                        <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">
                          Category <span className="text-red-600">*</span>
                        </label>
                        <select
                          className={`w-full rounded-md border px-3 py-2 text-gray-900 dark:text-white bg-white dark:bg-neutral-900 outline-none focus-visible:ring-2 focus-visible:ring-[--brand] focus-visible:ring-offset-2 ${
                            showErrors && errs.categoryMissing
                              ? "border-red-500"
                              : "border-gray-300 dark:border-neutral-700"
                          }`}
                          value={pkg.categoryId ?? ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            const id = val ? Number(val) : NaN;
                            updatePackageRow(index, {
                              categoryId: Number.isNaN(id) ? null : id,
                              packageId: null,
                              customPrice: "",
                            });
                          }}
                          disabled={catLoading || !!catError}
                          aria-invalid={showErrors && errs.categoryMissing}
                        >
                          <option value="">Select category</option>
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                        {showErrors && errs.categoryMissing && (
                          <p className="mt-1 text-xs text-red-600">Please select a category.</p>
                        )}
                        {!!pkg.categoryId && pkgs.length === 0 && (
                          <div className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                            No packages in this category.
                          </div>
                        )}
                      </div>

                      {/* Package */}
                      <div>
                        <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">
                          Package{" "}
                          {optional ? (
                            <span className="text-gray-500">(optional)</span>
                          ) : (
                            <span className="text-red-600">*</span>
                          )}
                        </label>
                        <select
                          className={`w-full rounded-md border px-3 py-2 text-gray-900 dark:text-white bg-white dark:bg-neutral-900 outline-none focus-visible:ring-2 focus-visible:ring-[--brand] focus-visible:ring-offset-2 ${
                            showErrors && errs.packageMissing
                              ? "border-red-500"
                              : "border-gray-300 dark:border-neutral-700"
                          }`}
                          value={pkg.packageId ?? ""}
                          disabled={!pkg.categoryId || catLoading || !!catError}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (!val) {
                              updatePackageRow(index, { packageId: null, customPrice: "" });
                              return;
                            }
                            const packageId = Number(val);
                            const sel = pkgs.find((p) => p.id === packageId);
                            updatePackageRow(index, {
                              packageId,
                              customPrice: sel?.expectedAmount ? String(sel.expectedAmount) : "",
                            });
                          }}
                          aria-invalid={showErrors && errs.packageMissing}
                        >
                          <option value="">{optional ? "Select package (optional)" : "Select package"}</option>
                          {pkgs.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} — Approx. {formatMoney(p.expectedAmount)}
                            </option>
                          ))}
                        </select>
                        {showErrors && errs.packageMissing && (
                          <p className="mt-1 text-xs text-red-600">Please select a package.</p>
                        )}
                      </div>

                      {/* Status (NEW) */}
                      <div>
                        <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">
                          Status
                        </label>
                        <select
                          className="w-full rounded-md border px-3 py-2 text-gray-900 dark:text-white bg-white dark:bg-neutral-900 outline-none focus-visible:ring-2 focus-visible:ring-[--brand] focus-visible:ring-offset-2 border-gray-300 dark:border-neutral-700"
                          value={pkg.status}
                          onChange={(e) =>
                            updatePackageRow(index, { status: e.target.value as PackageStatus })
                          }
                          disabled={!pkg.categoryId}
                        >
                          {PACKAGE_STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <p className="mt-1 text-xs text-gray-500">
                          Set or adjust the status of this package.
                        </p>
                      </div>

                      {/* Price override */}
                      <div className="sm:col-span-2">
                        <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">
                          Custom Price <span className="text-gray-500">(optional)</span>
                        </label>
                        <input
                          className="w-full rounded-md border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 py-2 text-gray-900 dark:text-white outline-none focus-visible:ring-2 focus-visible:ring-[--brand] focus-visible:ring-offset-2"
                          placeholder={
                            selectedPkg ? `Default ${formatMoney(selectedPkg.expectedAmount)}` : "e.g., 499"
                          }
                          value={pkg.customPrice}
                          onChange={(e) => updatePackageRow(index, { customPrice: e.target.value })}
                          inputMode="decimal"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}

              <div>
                <button
                  type="button"
                  className="rounded-md border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 py-2 text-sm text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                  onClick={addAnotherPackage}
                >
                  + Add Another Package
                </button>
              </div>

              {/* Totals */}
              <div className="flex items-center justify-between rounded-lg border border-gray-200 dark:border-neutral-800 p-3 bg-white dark:bg-neutral-900">
                <div className="text-sm text-gray-600 dark:text-gray-300">Total Estimated</div>
                <div className="font-medium text-gray-900 dark:text-white">
                  {formatMoney(totalEstimated)}
                </div>
              </div>
            </section>

            {/* Actions */}
            <div className="flex items-center justify-end pt-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  className="rounded-md border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-4 py-2 text-sm text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                  onClick={resetAll}
                >
                  Reset
                </button>
                <button
                  type="submit"
                  onClick={() => setShowErrors(true)}
                  disabled={!canSubmit || saving}
                  className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[--brand]"
                  style={{ ["--brand" as any]: BRAND }}
                >
                  {saving ? "Saving…" : "Update Client"}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
