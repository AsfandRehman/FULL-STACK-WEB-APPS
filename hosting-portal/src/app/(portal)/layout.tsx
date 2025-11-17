// src/app/(portal)/layout.tsx
import { ReactNode } from "react";
import { getSessionUser } from "@/lib/auth";
import AppSidebar from "@/components/layout/AppSidebar";
import AppTopbar from "@/components/layout/AppTopbar";

export default async function PortalLayout({ children }: { children: ReactNode }) {
  const me = await getSessionUser();

  return (
    <div className="min-h-screen flex">
      <AppSidebar me={me} />
      <div className="flex-1 flex flex-col">
        <AppTopbar me={me} />
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
