import { getServerSession } from "next-auth/next";
import { authOptions } from "../[...nextauth]/route";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({ isAdmin: false, message: "Not authenticated" }, { status: 401 });
    }
    
    if (session.user.role !== "superAdmin" && session.user.role !== "admin") {
      return NextResponse.json({ isAdmin: false, message: "Not authorized" }, { status: 403 });
    }
    
    return NextResponse.json({ 
      isAdmin: true, 
      user: {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        role: session.user.role
      }
    });
  } catch (error) {
    console.error("Check admin error:", error);
    return NextResponse.json({ isAdmin: false, message: "Server error" }, { status: 500 });
  }
} 