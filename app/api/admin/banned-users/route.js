// app/api/admin/banned-users/route.js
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

    const { db } = await connectToDatabase();

    // Find all banned users
    const bannedUsers = await db.collection("users").find({ 
      isBanned: true 
    }).toArray();

    // Return user information without sensitive data
    const sanitizedUsers = bannedUsers.map(user => ({
      email: user.email,
      name: user.name || 'Donation User',
      isBanned: user.isBanned,
      banReason: user.banReason || 'No reason provided',
      bannedAt: user.bannedAt,
      bannedBy: user.bannedBy,
      status: user.status
    }));

    return NextResponse.json({ 
      success: true, 
      users: sanitizedUsers,
      count: sanitizedUsers.length
    }, { status: 200 });

  } catch (error) {
    console.error("GET /api/admin/banned-users error:", error);
    return NextResponse.json({ error: "Failed to fetch banned users" }, { status: 500 });
  }
}
