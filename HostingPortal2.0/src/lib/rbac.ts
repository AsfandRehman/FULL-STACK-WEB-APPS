// lib/rbac.ts
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect, notFound } from "next/navigation";
import { canonResource, actionKey, altActionKey } from "@/lib/rbac-norm";

export async function requirePermission(
  resource: string,
  action: "view" | "create" | "update" | "delete" | "any"
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const perms: string[] = ((session as any).perms as string[]) || [];
  const R = canonResource(resource);

  let ok = false;

  if (perms.includes("all_access")) {
    ok = true;
  } else if (action === "any") {
    const actions = ["view", "create", "update", "delete"];
    ok = actions.some(
      (a) =>
        perms.includes(actionKey(R, a)) || perms.includes(altActionKey(R, a))
    );
  } else {
    ok =
      perms.includes(actionKey(R, action)) ||
      perms.includes(altActionKey(R, action));
  }

  if (!ok) {
    notFound(); // or redirect("/403")
  }
}
