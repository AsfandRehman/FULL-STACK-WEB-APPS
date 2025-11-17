"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { VisaApplicationStatus } from "@prisma/client";
import { Eye } from "lucide-react";

type VisaRow = {
  id: number;
  country: string;
  status: VisaApplicationStatus;
  date: string; // ISO string from API
};

export default function VisaApplicationsTable() {
  const [visas, setVisas] = useState<VisaRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch("/api/student/visa-applications", {
          method: "GET",
          credentials: "include", // send NextAuth cookies
        });

        if (!res.ok) {
          // Optionally handle 401/403 here
          return;
        }

        const data = await res.json();
        if (!cancelled) setVisas(data.visas || []);
      } catch (err) {
        console.error("Failed to fetch visa apps", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle>Visa Applications</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : visas.length === 0 ? (
          <p className="text-sm text-muted-foreground">No visa applications found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-white border-b text-left">
                <tr>
                  <th className="px-4 py-2">Country</th>
                  <th className="px-4 py-2">Visa Status</th>
                  <th className="px-4 py-2">Date</th>
                  <th className="px-4 py-2 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visas.map((visa) => (
                  <tr key={visa.id} className="border-t hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-2">{visa.country}</td>
                    <td className="px-4 py-2">
                      <span className="inline-block px-3 py-1 text-xs rounded-full font-medium bg-yellow-100 text-yellow-800">
                        {visa.status}
                      </span>
                    </td>
                    <td className="px-4 py-2">
                      {new Date(visa.date).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-2 text-center">
                      <Link
                        href={`/client/visa/${visa.id}`}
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
        )}
      </CardContent>
    </Card>
  );
}
