"use client";

import { Building2, Plus } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function AdminInstitutionsPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-[#1A7F5A]">Institutions</h1>
        <p className="text-sm text-gray-600">Manage universities and their programs.</p>
      </div>

      {/* Placeholder Card */}
      <Card className="border border-gray-200 shadow-sm">
        <CardHeader className="text-center">
          <Building2 className="mx-auto h-12 w-12 text-gray-400" />
          <CardTitle className="mt-2 text-xl font-semibold">
            No Institutions Yet
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-sm text-gray-500">
            You haven’t added any institutions yet. This is where you can define
            universities, required documents, and available programs.
          </p>
          <Button
            disabled
            className="bg-[#1A7F5A] text-white cursor-not-allowed hover:bg-[#1A7F5A]"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Institution (Coming Soon)
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
