import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const { token } = req.nextauth;

    console.log("Middleware - pathname:", pathname, "token role:", token?.role, "token exists:", !!token);

    // If user is trying to access admin routes
    if (pathname.startsWith("/admin")) {
      // If user is not admin or super admin, redirect to home
      if (token?.role !== "superAdmin" && token?.role !== "admin") {
        console.log("Unauthorized admin access, redirecting to home");
        return NextResponse.redirect(new URL("/", req.url));
      }
      console.log("Admin access granted for role:", token?.role);
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl;
        
        // Allow access if there's a valid token
        if (token) {
          console.log("Authorization callback - token exists, role:", token.role);
          return true;
        }
        
        // If no token and trying to access admin routes, deny (will redirect to login)
        if (pathname.startsWith("/admin")) {
          console.log("Authorization callback - no token for admin route, denying");
          return false;
        }
        
        // For non-admin routes, allow (shouldn't reach here due to matcher)
        return true;
      },
    },
  }
);

export const config = {
  matcher: [
    "/admin/:path*",
  ],
}; 