"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  FileText,
  GraduationCap,
  History,
  User,
  FileCheck2,
  University,
} from "lucide-react";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
};

export const navItems: NavItem[] = [
  { href: "/staff", label: "Dashboard", icon: LayoutDashboard },
  { href: "/staff/students", label: "Students", icon: GraduationCap },
  { href: "/staff/programs", label: "Study Programs", icon: University },
  { href: "/staff/applications", label: "Student Applications", icon: FileText },
  { href: "/staff/visa", label: "Student Visas", icon: FileCheck2 },
  { href: "/staff/review-history", label: "History", icon: History },
  { href: "/staff/profile", label: "Profile", icon: User },
];

export default function StaffSidebar({
  expanded,
  onExpandChange,
  collapsedWidth = 64,
  expandedWidth = 256,
}: {
  expanded: boolean;
  onExpandChange: (v: boolean) => void;
  collapsedWidth?: number;
  expandedWidth?: number;
}) {
  const pathname = usePathname();

  return (
    <motion.aside
      onMouseEnter={() => onExpandChange(true)}
      onMouseLeave={() => onExpandChange(false)}
      className={cn("fixed left-0 top-0 h-screen z-40 bg-white border-r border-gray-200")}
      initial={{ width: collapsedWidth }}
      animate={{ width: expanded ? expandedWidth : collapsedWidth }}
      transition={{ type: "tween", duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      aria-expanded={expanded}
    >
      {/* Header: logo always visible; title appears when expanded */}
      <div className="flex items-center h-16 px-4">
        <Image
          src="/images/edenz-logo.webp"
          alt="Edenz Logo"
          width={24}
          height={24}
        />
        <motion.span
          className="ml-2 font-bold text-[#1A7F5A] text-xl"
          initial={false}
          animate={{ opacity: expanded ? 1 : 0, x: expanded ? 0 : -6 }}
          transition={{ type: "tween", duration: 0.24 }}
          style={{ pointerEvents: expanded ? "auto" : "none" }}
        >
          Staff Portal
        </motion.span>
      </div>

      <nav className="flex flex-col">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 transition-colors",
                active
                  ? "bg-green-100 text-[#1A7F5A] font-medium"
                  : "text-gray-700 hover:bg-gray-100"
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <motion.span
                className="whitespace-nowrap"
                initial={false}
                animate={{ opacity: expanded ? 1 : 0, x: expanded ? 0 : -6 }}
                transition={{ type: "tween", duration: 0.2 }}
                style={{ pointerEvents: expanded ? "auto" : "none" }}
              >
                {label}
              </motion.span>
            </Link>
          );
        })}
      </nav>
    </motion.aside>
  );
}
