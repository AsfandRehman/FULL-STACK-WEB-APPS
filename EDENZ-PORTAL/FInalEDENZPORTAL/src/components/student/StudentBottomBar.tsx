// components/StudentBottombar.tsx (or your current path)
"use client";

import { useEffect, useState } from "react";
import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";

export default function StudentBottombar() {
  const [studentName, setStudentName] = useState("Student");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const name = localStorage.getItem("studentName");
    if (name) setStudentName(name);
    setHydrated(true);
  }, []);

  const handleLogout = async () => {
    // Clear any legacy local storage (optional)
    localStorage.removeItem("studentToken");
    localStorage.removeItem("studentName");

    // NextAuth v4 logout (will clear the session cookie and redirect)
    await signOut({ redirect: true, callbackUrl: "/auth/student/login" });

    // If you prefer to control navigation yourself:
    // await signOut({ redirect: false });
    // window.location.href = "/auth/student/login";
  };

  if (!hydrated) return null;

  return (
    <footer className="sticky bottom-0 px-6 py-3 bg-white border-t border-gray-200 shadow-inner flex items-center justify-between z-20">
      <p className="text-sm text-gray-600 font-medium">
        Logged in as{" "}
        <span className="text-[#1A7F5A] font-semibold">{studentName}</span>
      </p>

      <button
        onClick={handleLogout}
        className="inline-flex items-center gap-2 text-sm px-4 py-2 rounded-md bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 transition"
      >
        <LogOut className="w-4 h-4" />
        Logout
      </button>
    </footer>
  );
}
