import { withAuth } from "next-auth/middleware";

export default withAuth({
  callbacks: {
    authorized: ({ token, req }) => {
      const isAdminRoute = req.nextUrl.pathname.startsWith("/admin");
      if (!isAdminRoute) return true;              // other routes pass through
      return token?.role === "admin";              // only admins allowed
    },
  },
});

export const config = {
  matcher: ["/admin/:path*"],
};
