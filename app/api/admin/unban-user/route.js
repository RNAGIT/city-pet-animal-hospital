// app/api/admin/unban-user/route.js
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectToDatabase } from "@/lib/mongodb";

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user.role !== "superAdmin" && session.user.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { email, unbannedBy } = await request.json();
    
    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const { db } = await connectToDatabase();

    // Check if user exists, if not create a basic user record
    let user = await db.collection("users").findOne({ email });
    if (!user) {
      // Create a basic user record for donation users
      const newUser = {
        email: email,
        name: "Donation User",
        role: "user",
        status: "Active",
        isBanned: false,
        createdAt: new Date()
      };
      
      await db.collection("users").insertOne(newUser);
      
      // Return success since user is now created and not banned
      return NextResponse.json({ 
        success: true, 
        message: "User was not banned (created new user record)" 
      }, { status: 200 });
    }

    // Check if user is actually banned
    if (!user.isBanned) {
      return NextResponse.json({ 
        success: true, 
        message: "User is not banned" 
      }, { status: 200 });
    }

    // Unban the user
    const result = await db.collection("users").updateOne(
      { email },
      { 
        $set: {
          isBanned: false,
          unbannedAt: new Date(),
          unbannedBy: unbannedBy || session?.user?.email || 'Admin',
          status: 'Active'
        },
        $unset: { 
          banReason: 1, 
          bannedAt: 1, 
          bannedBy: 1 
        }
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Failed to unban user" }, { status: 500 });
    }

    // Log the unban action
    await db.collection("adminLogs").insertOne({
      action: "UNBAN_USER",
      targetUser: email,
      adminUser: session?.user?.email || 'Unknown',
      timestamp: new Date(),
      details: `User ${email} was unbanned by admin`
    });

    return NextResponse.json({ 
      success: true, 
      message: "User unbanned successfully" 
    }, { status: 200 });

  } catch (error) {
    console.error("POST /api/admin/unban-user error:", error);
    return NextResponse.json({ error: "Failed to unban user" }, { status: 500 });
  }
}
