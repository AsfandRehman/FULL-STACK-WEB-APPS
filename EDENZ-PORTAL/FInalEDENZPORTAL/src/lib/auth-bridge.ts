import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function getUserFromToken() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || !session.user.role) return null;
  return { id: Number(session.user.id), role: session.user.role };
}

export async function getStaffFromToken() {
  const user = await getUserFromToken();
  return user?.role === "STAFF" ? user : null;
}
