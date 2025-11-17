// app/admin/layout.tsx (or wherever this lives)
"use client";
import { signOut } from "next-auth/react";
import { NotificationProvider } from "@/lib/NotificationContext";
import { BellNotifications } from "@/components/BellNotifications";

import AdminSidebar from "./_components/AdminSidebar";

import type { ReactNode } from "react";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <NotificationProvider>
      <div className="flex min-h-screen bg-gray-50 text-gray-900">
        {/* Sidebar */}
        <AdminSidebar />

        {/* Main layout with topbar */}
        <div className="flex-1 flex flex-col">
          {/* Page content */}
          <main className="flex-1 p-6 overflow-y-auto">{children}</main>

          {/* Top Bar */}
          <header className="h-16 px-6 flex items-center justify-between border-b border-gray-200 bg-white shadow-sm">
            <h1 className="text-sm font-semibold text-gray-600">
              Logged in as <span className="text-[#1A7F5A]">Admin</span>
            </h1>

            <button
              type="button"
              onClick={() => signOut({ redirect: true, callbackUrl: "/auth/admin" })}
              className="text-sm px-4 py-2 rounded-md bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 transition-all"
            >
              Logout
            </button>
          </header>
        </div>
      </div>
    </NotificationProvider>
  );
}
