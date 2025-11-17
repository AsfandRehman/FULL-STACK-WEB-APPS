// app/staff/layout.tsx
"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { signOut } from "next-auth/react";
import StaffSidebar from "./components/PartnerSidebar";
import { NotificationProvider } from "@/lib/NotificationContext";
import { BellNotifications } from "@/components/BellNotifications";
import { motion } from "framer-motion";

const COLLAPSED = 64; // px (w-16)
const EXPANDED = 256; // px (w-64)

export default function StaffLayout({ children }: { children: ReactNode }) {
  const [showNamePrompt, setShowNamePrompt] = useState(false);
  const [staffName, setStaffName] = useState("");
  const [inputName, setInputName] = useState("");
  const [sidebarExpanded, setSidebarExpanded] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("staffToken");
    const savedName = localStorage.getItem("staffName");
    if (token && !savedName) setShowNamePrompt(true);
    else if (savedName) setStaffName(savedName);
  }, []);

  const handleConfirmName = async () => {
    try {
      const res = await fetch("/api/staff/update-name", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: inputName }),
      });
      const data = await res.json();
      if (res.ok && data.name) {
        localStorage.setItem("staffName", data.name);
        setStaffName(data.name);
        setShowNamePrompt(false);
      }
    } catch {
      console.error("Failed to update name");
    }
  };

  const handleLogout = async () => {
    localStorage.removeItem("staffToken");
    localStorage.removeItem("staffName");
    await signOut({ redirect: true, callbackUrl: "/auth/partner" });
  };

  return (
    <NotificationProvider>
      <div className="flex min-h-screen bg-gray-50 text-gray-900">
        <StaffSidebar
          expanded={sidebarExpanded}
          onExpandChange={setSidebarExpanded}
          collapsedWidth={COLLAPSED}
          expandedWidth={EXPANDED}
        />

        {/* Animate padding-left so content is never covered by the fixed sidebar */}
        <motion.div
          className="flex-1 flex flex-col"
          initial={{ paddingLeft: COLLAPSED }}
          animate={{ paddingLeft: sidebarExpanded ? EXPANDED : COLLAPSED }}
          transition={{ type: "tween", duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        >
          <main className="flex-1 p-6 overflow-y-auto">
            <BellNotifications />
            {children}
          </main>
<footer
  className="
    sticky bottom-0 z-30 inset-x-0
    h-14 sm:h-16
    px-4 sm:px-6
    flex items-center justify-between
    border-t border-gray-200
    bg-white/80 supports-[backdrop-filter]:bg-white/60 backdrop-blur
    shadow-sm
  "
>
  <h1 className="text-xs sm:text-sm font-semibold text-gray-600">
    Logged in as{" "}
    <span className="text-[#1A7F5A]">{staffName || "Processing Staff"}</span>
  </h1>

  <button
    type="button"
    onClick={handleLogout}
    className="
      text-xs sm:text-sm
      px-3 sm:px-4 py-2
      rounded-md
      bg-red-50 text-red-600 hover:bg-red-100
      border border-red-200
      transition-all
    "
  >
    Logout
  </button>
</footer>

          {showNamePrompt && (
            <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
              <div className="bg-white p-6 rounded-xl shadow-xl max-w-md w-full space-y-4 text-center">
                <h2 className="text-lg font-semibold text-gray-800">Welcome!</h2>
                <p className="text-sm text-gray-600">Please enter your name to continue</p>
                <input
                  type="text"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md"
                  placeholder="Your name"
                  value={inputName}
                  onChange={(e) => setInputName(e.target.value)}
                />
                <button
                  onClick={handleConfirmName}
                  className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                >
                  Confirm
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </NotificationProvider>
  );
}
