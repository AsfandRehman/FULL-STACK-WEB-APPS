"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function RegisterStaffPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      const res = await fetch("/api/admin/register-staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // send NextAuth cookies
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (res.status === 401) throw new Error("Please sign in as an admin.");
        if (res.status === 403) throw new Error("Only admins can register staff.");
        throw new Error(data?.error || "Failed to register");
      }

      setSuccessMsg(`Staff "${data.staff.name}" registered successfully.`);
      setName("");
      setEmail("");
      setPassword("");
    } catch (err: any) {
      setErrorMsg(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
      <div className="w-full max-w-md bg-white rounded-lg shadow-xl p-8">
        <h2 className="text-2xl font-bold text-green-700 mb-6 text-center">Register Staff</h2>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <Input
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            type="password"
            placeholder="Password (min 8 chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />

          {errorMsg && (
            <p className="text-sm text-red-600 bg-red-100 px-3 py-2 rounded">{errorMsg}</p>
          )}
          {successMsg && (
            <p className="text-sm text-green-700 bg-green-100 px-3 py-2 rounded">{successMsg}</p>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-green-700 text-white hover:bg-green-800 transition-all"
          >
            {loading ? "Registering..." : "Register Staff"}
          </Button>
        </form>
      </div>
    </main>
  );
}
