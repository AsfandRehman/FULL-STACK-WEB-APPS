"use client";
export default function AppTopbar({ me }: { me: any }) {
  async function onLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }
  return (
    <header className="border-b bg-white">
      <div className="h-14 flex items-center justify-between px-4">
        <div />
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600">{me?.email}</span>
          <button onClick={onLogout} className="rounded bg-black text-white px-3 py-1 text-sm">Logout</button>
        </div>
      </div>
    </header>
  );
}
