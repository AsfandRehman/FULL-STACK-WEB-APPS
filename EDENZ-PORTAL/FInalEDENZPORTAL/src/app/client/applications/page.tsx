// app/client/applications/page.tsx (or your current path)
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertCircle, Eye } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import VisaApplicationsTable from "@/components/student/VisaApplicationsTable";

type AppStatus = "REQUESTED" | "APPROVED" | "REJECTED" | "IN_PROGRESS";

interface ApplicationRequest {
  id: number;
  country: string;
  university: string;
  program: string;
  createdAt: string;
  status: AppStatus;

  // not returned by the API right now, so keep optional to avoid TS drift
  studentName?: string;
  email?: string;
}

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<ApplicationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [profileComplete, setProfileComplete] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const fetchAll = async () => {
      try {
        // Fetch applications
        const [appsRes, profileRes] = await Promise.all([
          fetch("/api/student/application-requests", { credentials: "include" }),
          fetch("/api/profile/general-info", { credentials: "include" }),
        ]);

        // Applications
        if (appsRes.ok) {
          const data = await appsRes.json();
          if (!cancelled) setApplications(data.requests || []);
        } else if (appsRes.status === 401) {
          // Not signed in (middleware may also redirect)
          if (!cancelled) setApplications([]);
        }

        // Profile status
        if (profileRes.ok) {
          const data = await profileRes.json();
          const status = data?.profile?.status as string | undefined;
          if (!cancelled) setProfileComplete(status === "PROFILE_COMPLETED");
        } else if (profileRes.status === 401) {
          if (!cancelled) setProfileComplete(false);
        }
      } catch {
        if (!cancelled) {
          setApplications([]);
          setProfileComplete(false);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchAll();
    return () => {
      cancelled = true;
    };
  }, []);

  const pending = applications.filter((a) => a.status === "REQUESTED");
  const started = applications.filter((a) => a.status === "REJECTED" || a.status === "IN_PROGRESS");
  const approved = applications.filter((a) => a.status === "APPROVED");

  return (
    <section className="space-y-6 p-6">
      <h2 className="text-2xl font-bold text-[#1A7F5A]">My Applications</h2>

      {/* New Application CTA */}
      <div className="border border-dashed rounded-md bg-orange-50 p-6 text-center">
        <h3 className="text-sm font-semibold text-orange-700">Haven’t started yet?</h3>
        <p className="text-xs text-gray-700 mt-1">
          Submit a new application request to our staff today.
        </p>
        {profileComplete ? (
          <Link href="/client/applications/request">
            <Button className="mt-4 bg-orange-500 hover:bg-orange-600">
              + New Application Request
            </Button>
          </Link>
        ) : (
          <p className="mt-4 text-sm text-red-700 font-medium">
            Complete your profile to submit a request.
          </p>
        )}
      </div>

      {/* Incomplete profile alert */}
      {!profileComplete && (
        <div className="bg-red-100 border border-red-300 text-red-800 px-4 py-3 rounded-md flex items-start gap-2 text-sm">
          <AlertCircle className="w-5 h-5 mt-0.5" />
          <div>
            Your profile is incomplete. Please complete it before submitting a request.
            <br />
            <Link href="/client/profile" className="underline font-medium">
              Complete your profile
            </Link>
          </div>
        </div>
      )}

      {/* Pending Applications */}
      <Card>
        <CardHeader>
          <CardTitle>Requested Applications</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading...</p>
          ) : pending.length === 0 ? (
            <p className="text-sm text-muted-foreground">No requests found.</p>
          ) : (
            <AppTable apps={pending} />
          )}
        </CardContent>
      </Card>

      {/* Approved + Started Applications */}
      <Card>
        <CardHeader>
          <CardTitle>In Progress / Approved Applications</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading...</p>
          ) : started.length + approved.length === 0 ? (
            <p className="text-sm text-muted-foreground">No approved applications.</p>
          ) : (
            <AppTable apps={[...started, ...approved]} />
          )}
        </CardContent>
      </Card>

      {/* ✅ Visa Applications Table */}
      <VisaApplicationsTable />
    </section>
  );
}

function AppTable({ apps }: { apps: ApplicationRequest[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead className="bg-white border-b text-left">
          <tr>
            <th className="px-4 py-2">University</th>
            <th className="px-4 py-2">Course</th>
            <th className="px-4 py-2">Country</th>
            <th className="px-4 py-2">Study App Status</th>
            <th className="px-4 py-2">Date</th>
            <th className="px-4 py-2 text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          {apps.map((app) => (
            <tr key={app.id} className="border-t hover:bg-gray-50 transition-colors">
              <td className="px-4 py-2">{app.university}</td>
              <td className="px-4 py-2">{app.program}</td>
              <td className="px-4 py-2">{app.country}</td>
              <td className="px-4 py-2">
                <span className="inline-block px-3 py-1 text-xs rounded-full font-medium bg-blue-100 text-blue-800">
                  {app.status}
                </span>
              </td>
              <td className="px-4 py-2">
                {new Date(app.createdAt).toLocaleDateString()}
              </td>
              <td className="px-4 py-2 text-center">
                <Link
                  href={`/client/applications/${app.id}`}
                  className="text-orange-600 hover:underline text-sm inline-flex items-center gap-1"
                >
                  <Eye className="w-4 h-4" />
                  View
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
