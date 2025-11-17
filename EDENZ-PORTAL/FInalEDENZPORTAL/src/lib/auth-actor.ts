// src/lib/auth-actor.ts
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import type { Role } from "@prisma/client";

export async function getActor() {
  const session = await getServerSession(authOptions);
  const id = session?.user?.id ? Number(session.user.id) : null;
  const role = (session?.user as any)?.role as Role | null | undefined;
  return { actorId: id, actorRole: role ?? null };
}
