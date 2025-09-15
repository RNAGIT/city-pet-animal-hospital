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

    // The authorization is already handled by the authorized callback below
    // This middleware function just logs and passes through
    console.log("Admin access granted for:", token?.email, "role:", token?.role);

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
          tokenEmail: token?.email,
          tokenSub: token?.sub,
          tokenExp: token?.exp
        });
        
        // For admin routes, require a valid token with admin role
        if (pathname.startsWith("/admin")) {
          // Check if token exists and has the right role
          const hasValidToken = !!token;
          const hasAdminRole = token?.role === "admin" || token?.role === "superAdmin";
          const isAuthorized = hasValidToken && hasAdminRole;
          
          console.log("Admin route authorization check:", {
            hasValidToken,
            hasAdminRole,
            actualRole: token?.role,
            isAuthorized,
            tokenKeys: token ? Object.keys(token) : []
          });
          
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