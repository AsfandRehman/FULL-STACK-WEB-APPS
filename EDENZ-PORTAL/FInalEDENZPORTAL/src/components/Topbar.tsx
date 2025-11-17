"use client";

import { useEffect, useState } from "react";
import { BellIcon } from "lucide-react";

export default function Topbar() {
  const [name, setName] = useState("Student");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const n = localStorage.getItem("studentName");
    if (n) setName(n);
    setHydrated(true);
  }, []);

  if (!hydrated) return null; // Avoid hydration mismatch

  return (
    <header className="flex justify-between items-center px-6 py-4 border-b border-gray-200">
      <h1 className="text-lg font-semibold">
        Welcome, {name}
      </h1>

      <div className="flex items-center gap-4">
        <button className="relative p-2 rounded-full hover:bg-gray-100">
          <BellIcon className="h-5 w-5" />
          <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500" />
        </button>
        <div className="h-8 w-8 rounded-full bg-gray-300" />
      </div>
    </header>
  );
}
