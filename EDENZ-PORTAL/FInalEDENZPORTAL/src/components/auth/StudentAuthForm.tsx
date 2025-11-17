"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast-provider";
import { signIn } from "next-auth/react";

type Props = {
  isLogin: boolean;
};

export default function StudentAuthForm({ isLogin }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // clear any legacy storage (kept for compatibility)
      localStorage.removeItem("studentToken");
      localStorage.removeItem("studentName");

      if (isLogin) {
        // ✅ NextAuth v4 login
        const res = await signIn("credentials", {
          email,
          password,
          redirect: false,
          callbackUrl: "/client/dashboard",
        });

        if (!res) {
          showToast("Unexpected error. Please try again.");
          return;
        }
        if (res.error) {
          showToast(res.error || "Invalid credentials");
          return;
        }

        showToast("Logged in successfully!");
        router.push(res.url || "/client/dashboard");
        return;
      }

      // ✅ Signup via your existing API, then auto-login with NextAuth
      const res = await fetch("/api/auth/student/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        showToast(data?.error || "Something went wrong");
        return;
      }

      // optional: keep legacy name for places that still read it
      if (data?.user?.name) {
        localStorage.setItem("studentName", data.user.name);
      }

      // auto sign-in after successful signup
      const login = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl: "/client/dashboard",
      });

      if (login?.error) {
        showToast("Account created, but login failed. Please try logging in.");
        return;
      }

      showToast("Account created successfully!");
      router.push(login?.url || "/client/dashboard");
    } catch {
      showToast("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      {!isLogin && (
        <Input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      )}
      <Input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <Input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      <Button
        type="submit"
        disabled={loading}
        className="w-full bg-[#1A7F5A] hover:bg-[#166343] transition-all text-white font-medium py-3"
      >
        {loading ? "Please wait..." : isLogin ? "Login" : "Sign Up"}
      </Button>
    </form>
  );
}
