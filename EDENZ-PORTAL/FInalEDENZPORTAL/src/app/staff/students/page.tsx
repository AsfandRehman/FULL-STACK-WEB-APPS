"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { MoreHorizontal } from "lucide-react";

interface Student {
  id: number;
  name: string;
  email: string;
  profile: {
    status: "PROFILE_IN_PROGRESS" | "PROFILE_COMPLETED";
  };
  applications: {
    id: number;
    country: string;
    university: string;
    program: string;
    status: "REQUESTED" | "IN_PROGRESS" | "APPROVED" | "REJECTED";
    createdAt: string;
  }[];
  visaRequests: {
    id: number;
    country: string;
    status: "REQUESTED" | "IN_PROGRESS" | "APPROVED" | "REJECTED";
    createdAt?: string; // optional if your API doesn't send it
  }[];
}

export default function StaffStudentListPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "PROFILE_IN_PROGRESS" | "PROFILE_COMPLETED"
  >("ALL");

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await fetch("/api/staff/students");
        const data = await res.json();
        setStudents(data.students || []);
      } catch (err) {
        console.error("Error fetching students:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  const filtered = students.filter((student) => {
    const matchesSearch = student.name
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "ALL" || student.profile.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Registered Students</h1>
        <div className="flex gap-2">
          <Input
            placeholder="Search by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-64"
          />
          <Select
            onValueChange={(val) => setStatusFilter(val as any)}
            defaultValue="ALL"
          >
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Students</SelectItem>
              <SelectItem value="PROFILE_IN_PROGRESS">Incomplete</SelectItem>
              <SelectItem value="PROFILE_COMPLETED">Completed</SelectItem>
            </SelectContent>
          </Select>
           {/* New Button */}
    <Link href="/staff/register-student">
      <Button className="bg-green-600 hover:bg-green-700 text-white w-30">
        Register a New Student
      </Button>
    </Link>
        </div>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : filtered.length === 0 ? (
        <p className="text-muted-foreground">No students found.</p>
      ) : (
        <div className="border rounded-md overflow-x-auto">
          <table className="w-full table-auto text-sm">
            <thead className="bg-gray-100 text-left">
              <tr className="text-sm font-semibold">
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Profile Status</th>
                <th className="px-4 py-3">Study Application Status</th>
                <th className="px-4 py-3">Visa Application Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((student) => (
                <tr key={student.id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-3">{student.name}</td>
                  <td className="px-4 py-3">{student.email}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 text-xs rounded-full font-medium ${
                        student.profile.status === "PROFILE_COMPLETED"
                          ? "bg-green-100 text-green-800"
                          : "bg-orange-100 text-orange-800"
                      }`}
                    >
                      {student.profile.status === "PROFILE_COMPLETED"
                        ? "Completed"
                        : "Incomplete"}
                    </span>
                  </td>

                  {/* Placeholder for Study Application Status */}
                  <td className="px-4 py-3 text-center">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          View
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Study Applications</DialogTitle>
                        </DialogHeader>

                        {student.applications.length === 0 ? (
                          <p className="text-muted-foreground">
                            No applications found.
                          </p>
                        ) : (
                          <ul className="space-y-2 text-sm">
                            {student.applications.map((app) => (
                              <li key={app.id} className="border-b pb-2">
                                <strong>{app.country}</strong> —{" "}
                                {app.university}, {app.program}
                                <br />
                                <span className="text-xs text-gray-600">
                                  Status:{" "}
                                  <span className="font-medium">
                                    {app.status.replace("_", " ")}
                                  </span>
                                  <br />
                                  Created:{" "}
                                  {new Date(app.createdAt).toLocaleDateString()}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </DialogContent>
                    </Dialog>
                  </td>

                  {/* Placeholder for Visa Application Status */}
                  <td className="px-4 py-3 text-center">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          View
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Visa Applications</DialogTitle>
                        </DialogHeader>

                        {student.visaRequests.length === 0 ? (
                          <p className="text-muted-foreground">
                            No Visa Applications found.
                          </p>
                        ) : (
                          <ul className="space-y-2 text-sm">
                            {student.visaRequests.map((app: any) => (
                              <li key={app.id} className="border-b pb-2">
                                <strong>{app.country}</strong>
                                <br />
                                <span className="text-xs text-gray-600">
                                  Status:{" "}
                                  <span className="font-medium">
                                    {app.status.replace("_", " ")}
                                  </span>
                                  <br />
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </DialogContent>
                    </Dialog>
                  </td>

                  {/* Actions menu now aligned correctly */}
                  <td className="px-4 py-3 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="md">
                          <MoreHorizontal className="w-5 h-5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/staff/students/${student.id}`}>
                            View Profile
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => alert("Change password coming soon")}
                        >
                          Change Password
                        </DropdownMenuItem>
                      
                        <DropdownMenuItem asChild>
                       
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
