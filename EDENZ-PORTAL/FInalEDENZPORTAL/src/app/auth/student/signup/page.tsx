"use client";

import { useRouter } from "next/navigation";
import StudentAuthForm from "@/components/auth/StudentAuthForm";
import Image from "next/image";
import { motion } from "framer-motion";

export default function StudentSignupPage() {
  const router = useRouter();

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-white px-4 py-8">
      <div className="relative w-full max-w-5xl h-auto md:h-[580px] bg-white/20 backdrop-blur-xl border border-green-200 rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row">
        
        {/* ✅ Animated Message Panel */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 50 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          className="md:w-1/2 w-full bg-[#1A7F5A] text-white hidden md:flex flex-col items-center justify-center text-center px-10 py-12"
        >
          <h2 className="text-4xl font-bold mb-4">Hello, Future Achiever!</h2>
          <p className="text-base text-white/90 mb-6 max-w-sm">
            Let’s get you started with a bright academic future.
          </p>
          <button
            onClick={() => router.push("/auth/student/login")}
            className="text-white border border-white hover:bg-white hover:text-[#1A7F5A] transition-all px-6 py-2 rounded-md text-sm"
          >
            Log In Instead
          </button>
        </motion.div>

        {/* ✅ Auth Form Side */}
        <div className="w-full md:w-1/2 bg-white flex items-center justify-center p-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, x: 50 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.9, x: -50 }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
            className="w-full max-w-md"
          >
            <div className="flex items-center justify-center gap-3 mb-16">
              <Image
                src="/images/edenz-logo.webp"
                alt="Company Logo"
                width={40}
                height={40}
                className="rounded-md"
              />
              <h1 className="text-3xl font-bold text-[#1A7F5A]">
                Edenz Consultants
              </h1>
            </div>

            <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
              Create a New Account
            </h2>

            <StudentAuthForm isLogin={false} />
          </motion.div>
        </div>
      </div>
    </main>
  );
}
