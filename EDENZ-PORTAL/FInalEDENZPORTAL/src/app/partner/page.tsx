"use client";

import { ClipboardList, UserPlus } from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PartnerDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#1A7F5A]">Dashboard</h1>
        <p className="text-sm text-gray-600">
          Quick access to partner actions.
        </p>
      </div>

      {/* Two primary actions only */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <ActionCard
          href="/partner/register-student"
          icon={UserPlus}
          title="Register Student"
          desc="Create a new student account."
        />
        <ActionCard
          href="/partner/programs"
          icon={ClipboardList}
          title="Programs"
          desc="Browse available programs."
        />
      </div>
    </div>
  );
}

function ActionCard({
  href,
  icon: Icon,
  title,
  desc,
}: {
  href: string;
  icon: any;
  title: string;
  desc: string;
}) {
  return (
    <Card className="bg-white shadow-sm border border-gray-200 hover:shadow transition">
      <CardHeader className="flex flex-row items-center gap-3">
        <div className="p-2 rounded-full bg-green-100 text-green-700">
          <Icon className="h-5 w-5" />
        </div>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex items-center justify-between">
        <p className="text-sm text-gray-600">{desc}</p>
        <Link
          href={href}
          className="inline-flex items-center gap-2 text-sm px-4 py-2 rounded-md bg-[#1A7F5A] text-white hover:bg-[#166b4d]"
        >
          Open
        </Link>
      </CardContent>
    </Card>
  );
}
