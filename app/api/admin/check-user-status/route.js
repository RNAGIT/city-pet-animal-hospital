// app/api/admin/check-user-status/route.js
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectToDatabase } from "@/lib/mongodb";

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user.role !== "superAdmin" && session.user.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');
    
    if (!email) {
      return NextResponse.json({ error: "Email parameter is required" }, { status: 400 });
    }

    const { db } = await connectToDatabase();

    // Find user by email
    const user = await db.collection("users").findOne({ email });
    
    if (!user) {
      // Return default user status if user doesn't exist
      const defaultUserStatus = {
        email: email,
        name: "Donation User",
        isBanned: false,
        banReason: null,
        bannedAt: null,
        bannedBy: null,
        status: 'Active'
      };
      
      return NextResponse.json({ 
        success: true, 
        user: defaultUserStatus 
      }, { status: 200 });
    }

    // Return relevant user status information
    const userStatus = {
      email: user.email,
      name: user.name,
      isBanned: user.isBanned || false,
      banReason: user.banReason || null,
      bannedAt: user.bannedAt || null,
      bannedBy: user.bannedBy || null,
      status: user.status || 'Active'
    };

    return NextResponse.json({ 
      success: true, 
      user: userStatus 
    }, { status: 200 });

  } catch (error) {
    console.error("GET /api/admin/check-user-status error:", error);
    return NextResponse.json({ error: "Failed to check user status" }, { status: 500 });
  }
}
