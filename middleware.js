import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(req) {
  const { pathname } = req.nextUrl;
  
  // Only protect admin routes
  if (pathname.startsWith("/admin")) {
    try {
      // Get the token using next-auth/jwt - more reliable in Vercel
      const token = await getToken({
        req,
        secret: process.env.NEXTAUTH_SECRET,
      });
      
      console.log("Middleware - pathname:", pathname);
      console.log("Token check:", {
        hasToken: !!token,
        tokenRole: token?.role,
        tokenEmail: token?.email,
        tokenKeys: token ? Object.keys(token) : []
      });
      
      // Check if user is authenticated and has admin role
      if (!token) {
        console.log("No token found, redirecting to login");
        const loginUrl = new URL("/api/auth/signin", req.url);
        loginUrl.searchParams.set("callbackUrl", req.url);
        return NextResponse.redirect(loginUrl);
      }
      
      // Check if user has admin privileges
      const hasAdminRole = token.role === "admin" || token.role === "superAdmin";
      if (!hasAdminRole) {
        console.log("User lacks admin role:", token.role);
        return NextResponse.redirect(new URL("/", req.url));
      }
      
      console.log("Admin access granted for:", token.email, "role:", token.role);
      return NextResponse.next();
      
    } catch (error) {
      console.error("Middleware error:", error);
      // If token verification fails, redirect to login
      const loginUrl = new URL("/api/auth/signin", req.url);
      loginUrl.searchParams.set("callbackUrl", req.url);
      return NextResponse.redirect(loginUrl);
    }
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
  ],
};
