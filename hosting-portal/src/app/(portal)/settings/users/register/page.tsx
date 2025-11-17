"use client";
import { useEffect, useMemo, useState } from "react";

type Role = { id: number; name: string };
type EmployeeLite = { id: number; userId: number; name: string };

type UserType = "ADMIN" | "EMPLOYEE";

export default function UsersPage() {
  // ---------- User fields (from schema) ----------
  const [form, setForm] = useState<{
    name: string;
    email: string;
    phone: string;
    password: string;
    isActive: boolean; // User.isActive
    type: UserType;    // ADMIN | EMPLOYEE (CLIENT excluded)
  }>({
    name: "",
    email: "",
    phone: "",
    password: "",
    isActive: true,
    type: "EMPLOYEE",
  });

  // ---------- Role selection (M:N via UserRole) ----------
  const [roles, setRoles] = useState<Role[]>([]);
  const [selectedRoleIds, setSelectedRoleIds] = useState<number[]>([]);
  const [loadingRoles, setLoadingRoles] = useState(true);

  // ---------- Employee-only fields ----------
  const [employees, setEmployees] = useState<EmployeeLite[]>([]);
  const [loadingEmployees, setLoadingEmployees] = useState(true);
  const [employeeForm, setEmployeeForm] = useState<{
    reportsToId: number | "";
    primaryRoleId: number | "";
    isActive: boolean; // Employee.isActive
  }>({
    reportsToId: "",
    primaryRoleId: "",
    isActive: true,
  });

  // --------- Load roles (you can filter server-side by scope if you want) ---------
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/roles", { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: Array<Role & { name?: string }> = await res.json();

        // Keep your previous behavior of excluding a role literally named "admin"
        const filtered = (Array.isArray(data) ? data : []).filter(
          (r) => r?.name?.toLowerCase() !== "admin"
        );
        setRoles(filtered);
      } catch {
        setRoles([]);
      } finally {
        setLoadingRoles(false);
      }
    })();
  }, []);

  // --------- Load employees (to populate reportsToId) ---------
  useEffect(() => {
    (async () => {
      try {
        // Expect your API to return minimal employee list with the user's name
        // e.g. [{ id, userId, name }]
        const res = await fetch("/api/employees?view=lite", { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: EmployeeLite[] = await res.json();
        setEmployees(Array.isArray(data) ? data : []);
      } catch {
        setEmployees([]);
      } finally {
        setLoadingEmployees(false);
      }
    })();
  }, []);

  // --------- helpers ---------
  const selectablePrimaryRoles = useMemo(() => roles, [roles]);

  function toggleRole(id: number) {
    setSelectedRoleIds((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    );
  }

  async function createUser(e: React.FormEvent) {
    e.preventDefault();

    // Build payload strictly from schema
    const basePayload: any = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || null, // phone is optional in schema
      password: form.password,          // you’ll hash server-side
      isActive: !!form.isActive,
      type: form.type,                  // ADMIN | EMPLOYEE
      roleIds: selectedRoleIds,         // M:N join via UserRole
    };

    // Employee block if type === EMPLOYEE
    if (form.type === "EMPLOYEE") {
      basePayload.employee = {
        // optional in schema:
        reportsToId:
          employeeForm.reportsToId === "" ? null : Number(employeeForm.reportsToId),
        primaryRoleId:
          employeeForm.primaryRoleId === "" ? null : Number(employeeForm.primaryRoleId),
        isActive: !!employeeForm.isActive,
      };
    }

    const res = await fetch("/api/users", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache",
      },
      body: JSON.stringify(basePayload),
      redirect: "manual",
    });

    if (res.type === "opaqueredirect" || res.status === 0) {
      alert("Redirected/blocked. Please log in and try again.");
      return;
    }

    const isJson = res.headers.get("content-type")?.includes("application/json");
    const payload = isJson ? await res.json() : null;

    if (!res.ok) {
      alert(
        `Failed: ${
          payload?.error ? JSON.stringify(payload.error) : `HTTP ${res.status}`
        }`
      );
      return;
    }

    alert(`Created user #${payload.user?.id} (${payload.user?.email})`);

    // reset form
    setForm({
      name: "",
      email: "",
      phone: "",
      password: "",
      isActive: true,
      type: "EMPLOYEE",
    });
    setSelectedRoleIds([]);
    setEmployeeForm({ reportsToId: "", primaryRoleId: "", isActive: true });
  }

  return (
    <div>
      <h1 className="text-xl font-semibold mb-4">Create User</h1>

      <form onSubmit={createUser} className="grid gap-3 max-w-xl">
        {/* ---------- User (schema: User) ---------- */}
        <div className="grid gap-2">
          <input
            placeholder="Name"
            className="border rounded px-3 py-2"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <input
            placeholder="Email"
            className="border rounded px-3 py-2"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <input
            placeholder="Phone (optional)"
            className="border rounded px-3 py-2"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <input
            placeholder="Password"
            type="password"
            className="border rounded px-3 py-2"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />

          {/* User.isActive */}
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Active (User)
          </label>

          {/* User.type (ADMIN | EMPLOYEE) */}
          <select
            className="border rounded px-3 py-2"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value as UserType })}
          >
            <option value="EMPLOYEE">EMPLOYEE</option>
            <option value="ADMIN">ADMIN</option>
            {/* CLIENT intentionally excluded */}
          </select>
        </div>

        {/* ---------- Roles (M:N via UserRole) ---------- */}
        <div className="grid gap-2">
          <div className="text-sm font-medium">Assign Roles</div>
          <div className="grid gap-1 border rounded p-2 max-h-48 overflow-auto">
            {loadingRoles ? (
              <div className="text-sm text-gray-500">Loading roles…</div>
            ) : roles.length === 0 ? (
              <div className="text-sm text-gray-500">No roles found.</div>
            ) : (
              roles.map((r) => (
                <label key={r.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selectedRoleIds.includes(r.id)}
                    onChange={() => toggleRole(r.id)}
                  />
                  {r.name}
                </label>
              ))
            )}
          </div>
        </div>

        <button className="rounded bg-black text-white px-3 py-2">Create</button>
      </form>
    </div>
  );
}
