"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { User, ShieldCheck, Briefcase } from "lucide-react";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-white text-gray-900 flex flex-col items-center justify-center px-6 py-16">
      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-6"
      >
        <Image
          src="/images/edenz-logo.webp" // ✅ Replace with your actual logo path
          alt="Edenz Logo"
          width={80}
          height={80}
          className="mx-auto"
        />
      </motion.div>

      {/* Heading */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="text-center max-w-5xl space-y-3"
      >
        <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">
          Welcome to the{" "}
          <span className="text-[#1A7F5A]">Edenz Consultant Portal</span>
        </h1>
        <p className="text-gray-600 text-sm md:text-base">
          Select your role below to access the system.
        </p>
      </motion.div>

      {/* Role Cards */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="mt-12 grid gap-6 sm:grid-cols-3 w-full max-w-4xl"
      >
        <RoleCard
          title="Student"
          icon={<User className="w-5 h-5" />}
          href="/auth/student/login"
          color="bg-[#E8F7F1] text-[#1A7F5A]"
        />
        <RoleCard
          title="Admin"
          icon={<ShieldCheck className="w-5 h-5" />}
          href="/auth/admin"
          color="bg-[#F1F5F4] text-[#1A7F5A]"
        />
        <RoleCard
          title="Processing Staff"
          icon={<Briefcase className="w-5 h-5" />}
          href="/auth/staff"
          color="bg-[#F4FBF8] text-[#1A7F5A]"
        />
          <RoleCard
          title=" Partner"
          icon={<Briefcase className="w-5 h-5" />}
          href="/auth/partner"
          color="bg-[#F4FBF8] text-[#1A7F5A]"
        />
      </motion.div>
    </main>
  );
}

function RoleCard({
  title,
  icon,
  href,
  color,
}: {
  title: string;
  icon: React.ReactNode;
  href: string;
  color: string;
}) {
  return (
    <Link href={href}>
      <div
        className={`rounded-xl border border-gray-200 p-6 hover:shadow-lg transition transform hover:-translate-y-1 cursor-pointer ${color} flex flex-col items-center gap-3 text-center`}
      >
        <div className="bg-white rounded-full p-2 shadow-sm">{icon}</div>
        <span className="font-medium text-sm">{title}</span>
      </div>
    </Link>
  );
}
