import { NextResponse } from "next/server";

// Simple middleware that lets all requests through
// Auth protection is handled at the page level by AdminProtected component
export function middleware(req) {
  const { pathname } = req.nextUrl;
  
  console.log("Middleware - allowing access to:", pathname);
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
  ],
};
