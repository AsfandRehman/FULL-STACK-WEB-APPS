"use client";

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { BadgeCheck, Clock, User } from "lucide-react";

const reviewLogs = [
  {
    id: 1,
    actor: "Zain Siddiqui",
    action: "Status changed to Approved",
    type: "success",
    date: "Jul 28, 2025 – 4:15 PM",
  },
  {
    id: 2,
    actor: "Zain Siddiqui",
    action: "Added internal note: 'Missing IELTS band proof'",
    type: "info",
    date: "Jul 27, 2025 – 1:03 PM",
  },
  {
    id: 3,
    actor: "Fatima Khan",
    action: "Assigned to Processing Staff",
    type: "assign",
    date: "Jul 26, 2025 – 9:45 AM",
  },
];

export default function StaffReviewHistoryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#1A7F5A]">Review History</h1>
        <p className="text-sm text-gray-600">Audit log of review actions across the portal.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Change Log</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-gray-700">
          {reviewLogs.map((log) => (
            <div
              key={log.id}
              className="flex items-start gap-3 border-b pb-4 last:border-b-0 last:pb-0"
            >
              <div className="flex-shrink-0 mt-1">
                {log.type === "success" && <BadgeCheck className="text-green-600 w-5 h-5" />}
                {log.type === "assign" && <User className="text-blue-600 w-5 h-5" />}
                {log.type === "info" && <Clock className="text-gray-500 w-5 h-5" />}
              </div>
              <div>
                <p>
                  <span className="font-semibold text-[#1A7F5A]">{log.actor}</span>{" "}
                  {log.action}
                </p>
                <p className="text-xs text-gray-500">{log.date}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
