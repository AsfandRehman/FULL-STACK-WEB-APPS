import { getSessionUser } from "@/lib/auth";

export default async function PortalHome() {
  const me = await getSessionUser();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Welcome, {me?.name}</h1>
      <p className="text-gray-600">
        You have {me?.permissions?.length ?? 0} permission(s).
      </p>
    </div>
  );
}
