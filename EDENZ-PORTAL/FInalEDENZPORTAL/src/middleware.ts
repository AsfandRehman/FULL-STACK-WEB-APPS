// src/middleware.ts
import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const path = req.nextUrl.pathname;
    const token = req.nextauth.token as { role?: string } | null;

    // Custom handling for /partner to redirect to the correct login page
    if (path.startsWith("/partner")) {
      const isPartner = !!token && token.role === "PARTNER";
      if (!isPartner) {
        const url = req.nextUrl.clone();
        url.pathname = "/auth/partner";
        url.searchParams.set("reason", token ? "forbidden" : "signin");
        return NextResponse.redirect(url);
      }
      // fall through if PARTNER is valid
      return NextResponse.next();
    }

    // All other routes fall back to the authorized callback below
    return NextResponse.next();
  },
  {
    pages: { signIn: "/auth" }, // keeps your existing default sign-in for other areas
    callbacks: {
      authorized({ token, req }) {
        const path = req.nextUrl.pathname;

        if (path.startsWith("/admin")) {
          return !!token && (token as any).role === "ADMIN";
        }
        if (path.startsWith("/staff")) {
          return !!token && (token as any).role === "STAFF";
        }
        if (path.startsWith("/client")) {
          return !!token && (token as any).role === "STUDENT";
        }
        if (path.startsWith("/partner")) {
          // handled above to control redirect destination
          return true;
        }
        return true; // public routes
      },
    },
  }
);

export const config = {
  matcher: ["/admin/:path*", "/staff/:path*", "/client/:path*", "/partner/:path*"],
};
