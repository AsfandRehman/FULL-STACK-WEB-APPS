import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export async function requireClient(req: NextRequest) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  const userType = (session.user as any).type;
  const userId = (session.user as any).id;

  if (userType !== "CLIENT") {
    throw new Error("Access denied - Clients only");
  }

  const client = await prisma.client.findUnique({
    where: { userId },
    select: { 
      id: true, 
      userId: true, 
      status: true,
      welcomeMsg: true,
    },
  });

  if (!client) {
    throw new Error("Client not found");
  }

  if (client.status !== "ACTIVE") {
    throw new Error("Client account is not active");
  }

  return { client, userId, session };
}