// app/api/admin/ban-user/route.js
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

    const { email, reason, bannedBy } = await request.json();
    
    if (!email || !reason) {
      return NextResponse.json({ error: "Email and reason are required" }, { status: 400 });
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
      
      const insertResult = await db.collection("users").insertOne(newUser);
      user = { ...newUser, _id: insertResult.insertedId };
    }

    // Check if user is already banned
    if (user.isBanned) {
      return NextResponse.json({ error: "User is already banned" }, { status: 400 });
    }

    // Ban the user
    const banData = {
      isBanned: true,
      banReason: reason,
      bannedAt: new Date(),
      bannedBy: bannedBy || session?.user?.email || 'Admin',
      status: 'Banned'
    };

    const result = await db.collection("users").updateOne(
      { email },
      { $set: banData }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Failed to ban user" }, { status: 500 });
    }

    // Log the ban action
    await db.collection("adminLogs").insertOne({
      action: "BAN_USER",
      targetUser: email,
      adminUser: session?.user?.email || 'Unknown',
      reason: reason,
      timestamp: new Date(),
      details: `User ${email} was banned for: ${reason}`
    });

    return NextResponse.json({ 
      success: true, 
      message: "User banned successfully" 
    }, { status: 200 });

  } catch (error) {
    console.error("POST /api/admin/ban-user error:", error);
    return NextResponse.json({ error: "Failed to ban user" }, { status: 500 });
  }
}
