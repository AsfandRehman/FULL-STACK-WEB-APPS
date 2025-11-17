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
import { BadgeCheck, Hourglass, AlertTriangle, Eye } from "lucide-react";
import Link from "next/link";

interface Visa {
  id: number;
  studentId: number;
  student: string;
  country: string;
  status: "REQUESTED" | "IN_PROGRESS" | "APPROVED" | "REJECTED";
  date: string;
}

export default function StaffVisaPage() {
  const [statusFilter, setStatusFilter] = useState("All");
  const [visas, setVisas] = useState<Visa[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVisas = async () => {
      try {
        const res = await fetch("/api/staff/visa-requests");
        const data = await res.json();
        setVisas(data.visas || []);
      } catch (err) {
        console.error("Failed to fetch visas", err);
      } finally {
        setLoading(false);
      }
    };

    fetchVisas();
  }, []);

  const filteredVisas = visas.filter((v) =>
    statusFilter === "All" ? true : v.status === statusFilter.toUpperCase()
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#1A7F5A]">Visa Management</h1>
        <p className="text-sm text-gray-600">
          Track and update student visa statuses efficiently.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <CardTitle>All Visas</CardTitle>
            <Select onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filter by Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All</SelectItem>
                <SelectItem value="REQUESTED">Requested</SelectItem>
                <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                <SelectItem value="APPROVED">Approved</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="text-gray-500 border-b">
                  <th className="py-2">Student</th>
                  <th className="py-2">Country</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Date</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredVisas.map((visa) => (
                  <tr key={visa.id} className="border-b">
                    <td className="py-2">{visa.student}</td>
                    <td className="py-2">{visa.country}</td>
                    <td className="py-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${
                          visa.status === "APPROVED"
                            ? "bg-green-100 text-green-800"
                            : visa.status === "REQUESTED"
                            ? "bg-yellow-100 text-yellow-800"
                            : visa.status === "REJECTED"
                            ? "bg-red-100 text-red-800"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {visa.status === "APPROVED" && (
                          <BadgeCheck className="w-4 h-4" />
                        )}
                        {visa.status === "REQUESTED" && (
                          <Hourglass className="w-4 h-4" />
                        )}
                        {visa.status === "REJECTED" && (
                          <AlertTriangle className="w-4 h-4" />
                        )}
                        {visa.status === "IN_PROGRESS" && (
                          <Hourglass className="w-4 h-4" />
                        )}
                        {visa.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="py-2">
                      {new Date(visa.date).toLocaleDateString()}
                    </td>

                    <td className="py-2">
                      <Link href={`/staff/students/${visa.studentId}`}>
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 mr-1" />
                          View / Update
                        </Button>
                      </Link>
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
