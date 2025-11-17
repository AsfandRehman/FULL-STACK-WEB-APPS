"use client";

import { useEffect, useState } from "react";
import {
  Users,
  FileText,
  DollarSign,
  Building2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState({
    students: 0,
    staff: 0,
    applications: 0,
  });

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await fetch("/api/admin/summary");
        const data = await res.json();
        setSummary(data);
      } catch (err) {
        console.error("Failed to load dashboard summary", err);
      }
    };

    fetchSummary();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-[#1A7F5A]">Admin Dashboard</h1>
        <p className="text-sm text-gray-600">Welcome back. Here's a quick overview of the portal.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Students" value={summary.students.toString()} />
        <StatCard icon={Users} label="Total Staff" value={summary.staff.toString()} />
        <StatCard icon={FileText} label="Total Applications" value={summary.applications.toString()} />
        <StatCard icon={Building2} label="Partners" value="52" /> {/* Replace with dynamic count if needed */}
      </div>

      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="h-[280px]">
          <CardHeader>
            <CardTitle>Applications by Status</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-gray-500 flex items-center justify-center h-full">
            Chart coming soon...
          </CardContent>
        </Card>

        <Card className="h-[280px]">
          <CardHeader>
            <CardTitle>Applications by Country</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-gray-500 flex items-center justify-center h-full">
            Chart coming soon...
          </CardContent>
        </Card>
      </div>

      {/* Latest applications preview */}
      <Card>
        <CardHeader>
          <CardTitle>Latest Applications</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b">
                <th className="py-2">Student</th>
                <th className="py-2">Role</th>
                <th className="py-2">Program</th>
                <th className="py-2">Status</th>
                <th className="py-2">Date</th>
              </tr>
            </thead>
            <tbody>
              {/* Replace with mapped data later */}
              <tr className="border-b">
                <td className="py-2">Ali Raza</td>
                <td className="py-2">Student</td>
                <td className="py-2">Computer Science</td>
                <td className="py-2 text-green-600">In Review</td>
                <td className="py-2">Jul 29, 2025</td>
              </tr>
              <tr className="border-b">
                <td className="py-2">Fatima Khan</td>
                <td className="py-2">Partner</td>
                <td className="py-2">Business Analytics</td>
                <td className="py-2 text-yellow-600">Pending</td>
                <td className="py-2">Jul 28, 2025</td>
              </tr>
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}

// Reusable StatCard component
function StatCard({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <Card className="bg-white shadow-sm border border-gray-200">
      <CardContent className="flex items-center gap-4 py-6 px-4">
        <div className="bg-[#1A7F5A]/10 text-[#1A7F5A] p-2 rounded-full">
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
