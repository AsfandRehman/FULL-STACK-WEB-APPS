"use client";

import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type LogItem = {
  id: number;
  createdAt: string;
  action: string;
  targetType: string;
  targetId?: number | null;
  actorId?: number | null;
  actorRole?: string | null;
  ip?: string | null;
  userAgent?: string | null;
  meta?: any;
  actor?: {
    id: number;
    name: string | null;
    email: string | null;
    role: string | null;
  };
};

type ApiResp = {
  items: LogItem[];
  page: number;
  perPage: number;
  total: number;
  pages: number;
};

const ACTIONS = [
  "STAFF_LOGIN",
  "STUDENT_REGISTERED",
  "STAFF_REGISTERED_STUDENT",
  "PROFILE_UPDATED",
  "PROFILE_STATUS_CHANGED",
  "STUDY_APP_REQUESTED",
  "STUDY_APP_STATUS_CHANGED",
  "VISA_REQUESTED",
  "VISA_STATUS_CHANGED",
  "DOCUMENT_ADDED",
  "DOCUMENT_UPDATED",
  "DOCUMENT_DELETED",
] as const;

const TARGETS = [
  "AUTH",
  "USER",
  "PROFILE",
  "STUDY_APPLICATION",
  "VISA_APPLICATION",
  "DOCUMENT",
] as const;

const ROLES = ["ADMIN", "STAFF", "STUDENT"] as const;

export default function AuditLogPanel() {
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);

  // filters
  const [action, setAction] = useState<string>("");
  const [targetType, setTargetType] = useState<string>("");
  const [actorRole, setActorRole] = useState<string>("");
  const [actorId, setActorId] = useState<string>(""); // optional filter

  const qs = useMemo(() => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("perPage", "20");
    if (action) params.set("action", action);
    if (targetType) params.set("targetType", targetType);
    if (actorRole) params.set("actorRole", actorRole);
    if (actorId.trim()) params.set("actorId", actorId.trim());
    return params.toString();
  }, [page, action, targetType, actorRole, actorId]);

  async function fetchLogs() {
    setLoading(true);
    try {
      const res = await fetch(`/api/staff/logs?${qs}`);
      const data: ApiResp = await res.json();
      setLogs(data.items);
      setPages(data.pages);
    } catch (e) {
      console.error("Failed to load logs", e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qs]);

  const clearFilters = () => {
    setAction("");
    setTargetType("");
    setActorRole("");
    setActorId("");
    setPage(1);
  };

  return (
    <Card className="p-4 md:p-6 space-y-4">
      <div className="flex flex-wrap items-end gap-6">
        <div className="flex flex-col">
          <label className="text-xs text-gray-600 mb-1">Action</label>
          <select
            value={action}
            onChange={(e) => {
              setAction(e.target.value);
              setPage(1);
            }}
            className="border rounded px-2 py-1 text-sm min-w-56"
          >
            <option value="">(Any)</option>
            {ACTIONS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col">
          <label className="text-xs text-gray-600 mb-1">Actor role</label>
          <select
            value={actorRole}
            onChange={(e) => {
              setActorRole(e.target.value);
              setPage(1);
            }}
            className="border rounded px-2 py-1 text-sm min-w-40"
          >
            <option value="">(Any)</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col">
          <label className="text-xs text-gray-600 mb-1">
            Actor ID (optional)
          </label>
          <Input
            value={actorId}
            onChange={(e) => setActorId(e.target.value)}
            placeholder="e.g. 12"
            className="h-9 w-36"
          />
        </div>

        <Button variant="outline" onClick={clearFilters}>
          Clear
        </Button>
      </div>

      <div className="w-full overflow-x-auto rounded border">
        <div className="grid grid-cols-12 gap-2 p-3 text-xs font-medium border-b bg-muted/40">
          <div className="col-span-2 min-w-40">Time</div>
          <div className="col-span-2 min-w-40">Action</div>
          <div className="col-span-2 min-w-48">Actor</div>
          <div className="col-span-4 min-w-80">Details</div>
        </div>

        {loading ? (
          <div className="p-4 text-sm text-gray-500">Loading logs…</div>
        ) : logs.length === 0 ? (
          <div className="p-4 text-sm text-gray-500">No logs found.</div>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              className="grid grid-cols-12 gap-2 p-3 border-b text-sm"
            >
              <div className="col-span-2">
                {format(new Date(log.createdAt), "PPp")}
              </div>
              <div className="col-span-2">
                <span className="font-medium">{log.action}</span>
              </div>
              <div className="col-span-2">
                {log.actor
                  ? `${log.actor.name ?? "User"} (${log.actor.role ?? "-"})`
                  : "System"}
              </div>
              <div className="col-span-4 break-words text-xs md:text-sm">
                {log.meta ? (
                  <>
                    {log.meta.provider ? (
                      <span>Login</span>
                    ) : log.meta.university ||
                      log.meta.program ||
                      log.meta.country ||
                      log.meta.intake ? (
                      <span>Study application applied</span>
                    ) : (
                      <pre className="whitespace-pre-wrap break-words">
                        {JSON.stringify(log.meta, null, 2)}
                      </pre>
                    )}
                  </>
                ) : (
                  "-"
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          disabled={page <= 1 || loading}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
        >
          Prev
        </Button>
        <span className="text-sm text-gray-600">
          Page {page} / {pages}
        </span>
        <Button
          variant="outline"
          disabled={page >= pages || loading}
          onClick={() => setPage((p) => Math.min(pages, p + 1))}
        >
          Next
        </Button>
      </div>
    </Card>
  );
}
