import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const { token } = req.nextauth;

    console.log("Middleware - pathname:", pathname, "token:", {
      exists: !!token,
      role: token?.role,
      email: token?.email,
      id: token?.id
    });

    // If user is trying to access admin routes
    if (pathname.startsWith("/admin")) {
      // Check if user has admin privileges
      if (!token || (token.role !== "superAdmin" && token.role !== "admin")) {
        console.log("Unauthorized admin access, token:", token);
        return NextResponse.redirect(new URL("/login", req.url));
      }
      console.log("Admin access granted for:", token.email, "role:", token.role);
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl;
        
        console.log("Authorization callback:", {
          pathname,
          hasToken: !!token,
          tokenRole: token?.role,
          tokenEmail: token?.email
        });
        
        // For admin routes, require a valid token with admin role
        if (pathname.startsWith("/admin")) {
          const isAuthorized = !!token && (token.role === "admin" || token.role === "superAdmin");
          console.log("Admin route authorization:", isAuthorized);
          return isAuthorized;
        }
        
        // For non-admin routes matched by this middleware, require any valid token
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    "/admin/:path*",
  ],
}; 