"use client";

import { useEffect, useState } from "react";
import {
  ClipboardList,
  CheckCircle,
  UserCheck,
  Globe,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";

export default function StaffDashboardPage() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    studyRequested: 0,
    studyInProgress: 0,
    visaInProgress: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("/api/staff/staff-dashboard");
        const data = await res.json();
        setStats(data);
      } catch (error) {
        console.error("Failed to fetch dashboard stats", error);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#1A7F5A]">Dashboard</h1>
        <p className="text-sm text-gray-600">
          Welcome! Here’s a quick overview of your current workload.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={UserCheck}
          label="Total Students Registered"
          value={stats.totalStudents.toString()}
          iconBg="bg-green-100 text-green-700"
        />
        <StatCard
          icon={ClipboardList}
          label="Study Applications Requested"
          value={stats.studyRequested.toString()}
          iconBg="bg-yellow-100 text-yellow-700"
        />
        <StatCard
          icon={CheckCircle}
          label="Study Applications In Progress"
          value={stats.studyInProgress.toString()}
          iconBg="bg-blue-100 text-blue-700"
        />
        <StatCard
          icon={Globe}
          label="Visa Applications In Progress"
          value={stats.visaInProgress.toString()}
          iconBg="bg-purple-100 text-purple-700"
        />
      </div>

      {/* CTA */}
      <Card className="mt-4 border border-gray-200">
        <CardHeader>
          <CardTitle>Ready to Review?</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Jump to your application list to start processing.
          </p>
          <Link
            href="/staff/applications"
            className="inline-flex items-center gap-2 text-sm px-4 py-2 rounded-md bg-[#1A7F5A] text-white hover:bg-[#166b4d]"
          >
            Go to Applications <ClipboardList className="h-4 w-4" />
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  iconBg,
}: {
  icon: any;
  label: string;
  value: string;
  iconBg: string;
}) {
  return (
    <Card className="bg-white shadow-sm border border-gray-200">
      <CardContent className="flex items-center gap-4 py-6 px-4">
        <div className={`p-2 rounded-full ${iconBg}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-xl font-bold text-gray-800">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
