import NextAuth from "next-auth";

declare module "next-auth" {
  interface User {
    role?: "admin" | "onboardingmanager" | "client";
  }
  interface Session {
    user?: {
      name?: string | null;
      email?: string | null;
      role?: "admin" | "onboardingmanager" | "client";
      image?: string | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: "admin" | "onboardingmanager" | "client";
  }
}
