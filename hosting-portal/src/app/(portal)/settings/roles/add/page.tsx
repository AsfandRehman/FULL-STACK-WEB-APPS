// app/(portal)/settings/roles/add/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AddRolePage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", description: "" });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(`Failed: ${data?.error ? JSON.stringify(data.error) : res.status}`);
      } else {
        alert(`Role "${data.name}" created`);
        router.push("/settings/roles"); // back to roles table
      }
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 max-w-md">
      <h1 className="text-xl font-semibold mb-4">Add New Role</h1>
      <form onSubmit={handleSubmit} className="grid gap-3">
        <div>
          <label className="block text-sm font-medium mb-1">Role Name</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full border rounded px-3 py-2"
            placeholder="e.g., Manager"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full border rounded px-3 py-2"
            placeholder="Optional"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="rounded bg-black text-white px-4 py-2 hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Saving..." : "Create Role"}
        </button>
      </form>
    </div>
  );
}
