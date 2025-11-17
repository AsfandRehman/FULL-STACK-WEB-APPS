"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, getSession } from "next-auth/react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Image from "next/image";

function PartnerLoginContent() {
  const router = useRouter();
  const params = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Show message if redirected by middleware (?reason=forbidden or ?reason=signin)
  useEffect(() => {
    const reason = params.get("reason");
    if (reason === "forbidden") {
      setError("Please sign in with a partner account to continue.");
    } else if (reason === "signin") {
      setError("");
    }
  }, [params]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,       // handle UI yourself
      callbackUrl: "/partner",
    });

    setLoading(false);

    if (!res) return setError("Unexpected error. Please try again.");
    if (res.error) return setError("Invalid credentials");

    // Verify role from session before redirect
    const session = await getSession();
    const role = (session?.user as any)?.role;

    if (role === "PARTNER") {
      router.push(res.url || "/partner");
    } else {
      setError("Access restricted to partner accounts.");
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#0D0D0D] px-4 py-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="w-full max-w-md bg-[#1A1A1A] rounded-2xl shadow-2xl border border-gray-800 p-8 text-white"
      >
        {/* Logo + Brand */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <Image
            src="/images/edenz-logo.webp"
            alt="Company Logo"
            width={42}
            height={42}
            className="rounded-md"
          />
          <h1 className="text-3xl font-bold text-white tracking-wide">
            Edenz Consultants
          </h1>
        </div>

        {/* Title */}
        <h2 className="text-2xl font-semibold text-center mb-6 tracking-tight">
          Partner Login
        </h2>

        {/* Form */}
        <form className="space-y-4" onSubmit={handleSubmit}>
          <Input
            type="email"
            placeholder="Partner Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="bg-[#121212] border border-gray-700 text-white placeholder-gray-400"
          />
          <Input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="bg-[#121212] border border-gray-700 text-white placeholder-gray-400"
          />

          {error && (
            <p className="text-sm text-red-500 bg-red-900/30 px-3 py-2 rounded">
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-[#10B981] hover:bg-[#0e9e6f] transition-all text-white font-medium py-3 flex justify-center items-center"
          >
            {loading ? "Signing in..." : "Login"}
          </Button>
        </form>

        <p className="text-xs text-gray-500 text-right mt-3 hover:underline cursor-pointer transition">
          Forgot credentials?
        </p>
      </motion.div>
    </main>
  );
}

export default function PartnerLoginPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center bg-[#0D0D0D] px-4 py-8">
          <div className="w-full max-w-md bg-[#1A1A1A] rounded-2xl shadow-2xl border border-gray-800 p-8 text-white">
            <p className="text-center text-sm text-gray-300">Loading…</p>
          </div>
        </main>
      }
    >
      <PartnerLoginContent />
    </Suspense>
  );
}
