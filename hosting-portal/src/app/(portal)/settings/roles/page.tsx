// src/app/(portal)/settings/roles/page.tsx
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export default async function RolesPage() {
  await getSessionUser();

  const roles = await prisma.role.findMany({
    select: {
      id: true,
      name: true,
      _count: { select: { permLinks: true } },
    },
    orderBy: { id: "asc" },
  });

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">Roles</h1>
        <Link
          href="/settings/roles/add"
          className="inline-flex items-center rounded bg-black text-white px-4 py-2 hover:opacity-90"
        >
          Add New Role
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border text-left text-sm">
          <thead className="bg-gray-100">
            <tr>
              {[
                <th key="id" className="p-2 border">ID</th>,
                <th key="name" className="p-2 border">Name</th>,
                <th key="perms" className="p-2 border">Permissions</th>,
                <th key="edit" className="p-2 border">Edit</th>,
              ]}
            </tr>
          </thead>
          <tbody>
            {roles.length === 0 ? (
              <tr>
                <td className="p-4 text-center text-gray-500" colSpan={4}>
                  No roles found
                </td>
              </tr>
            ) : (
              roles.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50">
                  {[
                    <td key="id" className="p-2 border">{r.id}</td>,
                    <td key="name" className="p-2 border">{r.name}</td>,
                    <td key="count" className="p-2 border">{r._count.permLinks}</td>,
                    <td key="edit" className="p-2 border">
                      <Link
                        href={`/settings/roles/${r.id}/permissions`}
                        className="inline-flex items-center rounded px-3 py-1 border hover:bg-gray-100"
                      >
                        Edit permissions
                      </Link>
                    </td>,
                  ]}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
