"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Home, Search, User, FileText, DollarSign, Sliders, Plus, MessageSquareTextIcon } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const navItems = [
  { href: "/client/dashboard", label: "Home", icon: Home },
  { href: "/client/meetings", label: "Meetings", icon: MessageSquareTextIcon },
  { href: "/client/programs", label: "Programs", icon: Search },
  { href: "/client/profile", label: "Profile", icon: User },
  { href: "/client/applications", label: "Applications", icon: FileText },
  { href: "/client/payments", label: "Payments", icon: DollarSign },
  { href: "/client/tasks", label: "Tasks", icon: Sliders },
  { href: "/client/myapplication", label: "New Application Request", icon: Plus },
];

const COLLAPSED = 64; // px (w-16)
const EXPANDED = 256; // px (w-64)
const EASE = [0.22, 1, 0.36, 1] as const;

export default function Sidebar() {
  const pathname = usePathname();
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.aside
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "group sticky top-0 self-start h-screen bg-white border-r border-gray-200 z-40"
      )}
      initial={{ width: COLLAPSED }}
      animate={{ width: isHovered ? EXPANDED : COLLAPSED }}
      transition={{ type: "tween", duration: 0.38, ease: EASE }}
      aria-expanded={isHovered}
    >
      {/* Header with logo always visible; brand text fades in when expanded */}
      <div className="flex items-center h-16 px-4">
        <Image
          src="/images/edenz-logo.webp"
          alt="EdenzConsultant Logo"
          width={24}
          height={24}
          priority
          className="h-6 w-6"
        />
        <motion.span
          className="ml-2 font-bold text-orange-600 text-lg"
          initial={false}
          animate={{ opacity: isHovered ? 1 : 0, x: isHovered ? 0 : -6 }}
          transition={{ type: "tween", duration: 0.24, ease: EASE }}
          style={{ pointerEvents: isHovered ? "auto" : "none", whiteSpace: "nowrap" }}
        >
          EdenzConsultant
        </motion.span>
      </div>

      <nav className="flex flex-col overflow-x-hidden">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 transition-colors",
                active
                  ? "bg-orange-100 text-orange-600 font-medium"
                  : "text-gray-700 hover:bg-gray-100"
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <motion.span
                className="whitespace-nowrap"
                initial={false}
                animate={{ opacity: isHovered ? 1 : 0, x: isHovered ? 0 : -6 }}
                transition={{ type: "tween", duration: 0.2, ease: EASE }}
                style={{ pointerEvents: isHovered ? "auto" : "none" }}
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
