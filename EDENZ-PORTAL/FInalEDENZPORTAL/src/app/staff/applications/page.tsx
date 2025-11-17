"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";

interface ApplicationRequest {
  id: number;
  studentId: number;
  studentName: string;
  email: string;
  country: string;
  createdAt: string;
  status: "REQUESTED" | "IN_PROGRESS" | "APPROVED" | "REJECTED";
}

export default function StaffApplicationsPage() {
  const [requests, setRequests] = useState<ApplicationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await fetch("/api/staff/requests");
        const data = await res.json();
        setRequests(data.requests || []);
      } catch (err) {
        console.error("Error loading requests:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  const handleApprove = async (id: number) => {
    try {
      await fetch("/api/staff/approve-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId: id }),
      });

      setRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: "IN_PROGRESS" } : r))
      );
    } catch (err) {
      console.error("Approve failed:", err);
      alert("Failed to approve request.");
    }
  };

  const formatStatus = (status: string) =>
    status
      .toLowerCase()
      .replace("_", " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());

  const filteredRequests = requests.filter((r) => {
    const matchesStatus = statusFilter === "ALL" || r.status === statusFilter;
    const matchesSearch = r.studentName
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-3xl font-bold text-[#1A7F5A]">
          Student Applications
        </h1>
        <p className="text-sm text-muted-foreground">
          Review and manage submitted applications.
        </p>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="flex flex-col gap-1 w-full sm:w-64">
          <Label htmlFor="search">Search by Name</Label>
          <Input
            id="search"
            type="text"
            placeholder="Student name"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1 w-full sm:w-64">
          <Label htmlFor="status">Filter by Status</Label>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All</SelectItem>
              <SelectItem value="REQUESTED">Requested</SelectItem>
              <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
              <SelectItem value="APPROVED">Approved</SelectItem>
              <SelectItem value="REJECTED">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">
            {formatStatus(statusFilter)} Applications
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p>Loading...</p>
          ) : filteredRequests.length === 0 ? (
            <p className="text-muted-foreground">No applications found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="text-xs uppercase text-gray-600 border-b bg-gray-50">
                    <th className="py-2 px-4 font-semibold">Name</th>
                    <th className="py-2 px-4 font-semibold">Email</th>
                    <th className="py-2 px-4 font-semibold">Country</th>
                    <th className="py-2 px-4 font-semibold">Submitted</th>
                    <th className="py-2 px-4 font-semibold">Status</th>
                    <th className="py-2 px-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRequests.map((app) => (
                    <tr
                      key={app.id}
                      className="border-b hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-2 px-4">{app.studentName}</td>
                      <td className="py-2 px-4">{app.email}</td>
                      <td className="py-2 px-4">{app.country}</td>
                      <td className="py-2 px-4">
                        {new Date(app.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-2 px-4">
                        {app.status === "REQUESTED" ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleApprove(app.id)}
                          >
                            Accept Request
                          </Button>
                        ) : (
                          <span
                            className={cn("font-medium", {
                              "text-green-700": app.status === "APPROVED",
                              "text-yellow-700": app.status === "IN_PROGRESS",
                              "text-gray-600": app.status === "REJECTED",
                            })}
                          >
                            {formatStatus(app.status)}
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-4">
                        <Link href={`/staff/students/${app.studentId}`}>
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4 mr-1" />
                            View
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
