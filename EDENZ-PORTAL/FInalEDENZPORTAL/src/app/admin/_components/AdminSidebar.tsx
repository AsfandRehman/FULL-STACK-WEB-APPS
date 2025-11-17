"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  Building,
  FileText,
  BarChart,
  DollarSign,
  Settings,
  LogInIcon,
  UserCog,
  LogsIcon,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/register-staff", label: "Register Staff", icon: UserCog },
  { href: "/admin/applications", label: "Applications", icon: FileText },
  { href: "/admin/institutions", label: "Institutions", icon: Building },
  { href: "/admin/logs", label: "Logs", icon: LogsIcon },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [isHovered, setIsHovered] = useState(false);

  return (
    <aside
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "group relative transition-all duration-200 ease-in-out bg-white border-r border-gray-200 shadow-sm",
        isHovered ? "w-64" : "w-16"
      )}
    >
      {/* Logo */}
      <div className="flex items-center justify-center h-16 px-4 font-bold text-[#1A7F5A] text-xl">
        {isHovered ? (
          <span className="transition-opacity opacity-100">Admin Panel</span>
        ) : (
          <img src="/images/edenz-logo.webp" alt="Logo" className="h-6 w-6" />
        )}
      </div>

      {/* Nav */}
      <nav className="flex flex-col">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 px-4 py-3 hover:bg-gray-100 transition-colors",
              pathname === href
                ? "bg-green-100 text-[#1A7F5A] font-medium"
                : "text-gray-700"
            )}
          >
            <Icon className="h-5 w-5" />
            <span
              className={cn(
                "transition-all whitespace-nowrap",
                isHovered ? "block" : "hidden"
              )}
            >
              {label}
            </span>
          </Link>
        ))}
      </nav>
    </aside>
  );
}
