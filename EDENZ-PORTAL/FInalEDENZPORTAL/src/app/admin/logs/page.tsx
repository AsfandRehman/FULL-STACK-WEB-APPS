// app/admin/page.tsx (example)
import AuditLogPanel from "@/components/admin/AuditLogPanel";

export default function AdminPage() {
  return (
    <section className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">History & Logs</h1>
      <div className="space-y-2">
        <AuditLogPanel />
      </div>
    </section>
  );
}
