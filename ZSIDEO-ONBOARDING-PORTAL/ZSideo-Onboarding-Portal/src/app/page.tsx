import { auth } from "@/lib/auth";

export default async function AdminHome() {
  const session = await auth(); // already gated by middleware
  return (
    <main className="min-h-screen bg-[#0b0b10] text-white p-8">
      <h1 className="text-3xl font-semibold">Admin Dashboard</h1>
      <p className="mt-2 opacity-80">Welcome {session?.user?.email}</p>

      {/* client-side signOut example */}
      <form action="/api/auth/signout" method="post" className="mt-6">
        <button className="rounded-md bg-red-500 hover:bg-red-600 px-4 py-2">
          Logout
        </button>
      </form>
    </main>
  );
}
