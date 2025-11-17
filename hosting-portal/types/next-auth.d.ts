// types/next-auth.d.ts
import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      type?: "ADMIN" | "EMPLOYEE" | "CLIENT";
      roles?: string[];
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    type?: "ADMIN" | "EMPLOYEE" | "CLIENT";
    roles?: string[];
  }
}
