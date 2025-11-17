// src/lib/auth.ts
import type { NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import { compare } from "bcrypt";
import { logEvent } from "@/lib/audit";
import { AuditAction, AuditTarget } from "@prisma/client";

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },

  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(creds) {
        if (!creds?.email || !creds?.password) return null;

        const user = await prisma.user.findUnique({
          where: { email: creds.email },
        });
        if (!user || !user.password) return null;

        const ok = await compare(creds.password, user.password);
        if (!ok) return null;

        // next-auth only needs these fields; role goes into JWT via callbacks below
        return {
          id: String(user.id),
          email: user.email,
          name: user.name,
          role: user.role,
        } as any;
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      // On first login, copy role/id from user -> token
      if (user) {
        token.id = (user as any).id;
        token.role = (user as any).role;
      }
      return token;
    },
    async session({ session, token }) {
      // Expose id & role on session.user
      (session.user as any) = {
        id: token.id as string,
        role: token.role as any,
        email: session.user?.email ?? null,
        name: session.user?.name ?? null,
      };
      return session;
    },
  },

    // ✅ log successful sign-ins
  events: {
    async signIn({ user, account }) {
      try {
        await logEvent({
          action: AuditAction.STAFF_LOGIN,     // use your existing enum
          targetType: AuditTarget.AUTH,
          actorId: user?.id ? Number(user.id) : null,
          actorRole: (user as any)?.role ?? null,
          meta: { provider: account?.provider },
          // req is not available in NextAuth events; that's fine (IP/UA will be empty)
        });
      } catch (e) {
        console.error("[AUDIT][signIn] failed", e);
      }
    },
  },
  
  pages: {
    signIn: "/auth/staff",
  },
};
