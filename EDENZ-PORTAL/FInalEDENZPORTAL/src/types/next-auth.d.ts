import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      role: "ADMIN" | "STAFF" | "STUDENT" | "PARTNER";
    };
  }

  interface User {
    id: string;
    role: "ADMIN" | "STAFF" | "STUDENT" | "PARTNER";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: "ADMIN" | "STAFF" | "STUDENT" | "PARTNER";
  }
}
