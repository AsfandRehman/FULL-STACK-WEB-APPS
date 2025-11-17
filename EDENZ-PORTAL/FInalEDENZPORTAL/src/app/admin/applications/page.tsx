"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { ClipboardCheck, UserPlus, Eye } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface ApplicationRequest {
  id: number;
  studentId: number; // ✅ Add this
  studentName: string;
  email: string;
  country: string;
  university: string;
  course: string;
  createdAt: string;
  status: "PENDING" | "STARTED" | "APPROVED";
}

export default function StaffApplicationsPage() {
  const [statusFilter, setStatusFilter] = useState("All");
  const [requests, setRequests] = useState<ApplicationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await fetch("/api/staff/requests");
        const data = await res.json();
        // ✅ Only keep approved requests
        const approved = (data.requests || []).filter(
          (req: ApplicationRequest) => req.status === "APPROVED"
        );
        setRequests(approved);
      } catch (err) {
        console.error("Error loading requests:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  const filteredApps = requests;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#1A7F5A]">Applications</h1>
        <p className="text-sm text-gray-600">
          Review and process student and partner submissions.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Applications</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="text-gray-500 border-b">
                  <th className="py-2">Student</th>
                  <th className="py-2">Program</th>
                  <th className="py-2">Source</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Date</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredApps.map((app) => (
                  <tr key={app.id} className="border-b">
                    <td className="py-2">{app.studentName}</td>
                    <td className="py-2">{app.email}</td>
                    <td className="py-2">{app.country}</td>
                    <td className="py-2">{app.university}</td>
                    <td className="py-2">{app.course}</td>
                    <td className="py-2 space-x-2">
                      <Link href={`/staff/students/${app.studentId}`}>
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-green-700"
                      >
                        <ClipboardCheck className="w-4 h-4 mr-1" />
                        Change Status
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
