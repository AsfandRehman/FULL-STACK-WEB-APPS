"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    if (res?.ok) router.push("/");
    else setErr(res?.error || "Invalid email or password");
  }

  // Optional: show “auth error” sent by middleware redirects
  const errorParam = params.get("error");

  return (
    <main className="min-h-screen grid place-items-center bg-[#0b0b10] text-white p-6">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm space-y-4 bg-black/40 p-6 rounded-2xl"
      >
        <h1 className="text-2xl font-semibold text-center">Admin Login</h1>
        {(err || errorParam) && (
          <p className="text-red-400 text-sm">{err || errorParam}</p>
        )}
        <input
          className="w-full rounded-md bg-white/5 px-3 py-2 outline-none"
          placeholder="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="w-full rounded-md bg-white/5 px-3 py-2 outline-none"
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          className="w-full rounded-md bg-emerald-500 hover:bg-emerald-600 py-2 font-medium"
          type="submit"
        >
          Sign in
        </button>
      </form>
    </main>
  );
}
