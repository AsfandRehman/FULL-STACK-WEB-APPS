"use client";
import type { ReactNode } from "react";
import ClientSidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import StudentBottombar from "@/components/student/StudentBottomBar";
import { NotificationProvider } from "@/lib/NotificationContext";
import { BellNotifications } from "@/components/BellNotifications";

export default function ClientLayout({ children }: { children: ReactNode }) {
  return (
    <NotificationProvider>
      <div className="flex min-h-screen bg-white text-gray-900">
        {/* Sidebar expands/collapses properly */}
        <ClientSidebar />

        {/* Right side */}
        <div className="flex-1 flex flex-col">
          <Topbar />

          {/* Page content */}
          <main className="p-6 flex-1"> {/* Removed overflow-y-auto */}
            <BellNotifications />
            {children}
          </main>

          {/* Bottom bar */}
          <StudentBottombar />
        </div>
      </div>
    </NotificationProvider>
  );
}
