// app/api/donors/unban/route.js
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectToDatabase } from "@/lib/mongodb";

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    
    // Only admins and super admins can unban donors
    if (!session || (session.user.role !== "superAdmin" && session.user.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: "Donor email is required" }, { status: 400 });
    }

    const { db } = await connectToDatabase();

    // Remove from banned donors collection
    const result = await db.collection("bannedDonors").deleteOne({ email });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Donor not found in banned list" }, { status: 404 });
    }

    return NextResponse.json({ 
      success: true, 
      message: "Donor unbanned successfully" 
    }, { status: 200 });

  } catch (error) {
    console.error("POST /api/donors/unban error:", error);
    return NextResponse.json({ error: "Failed to unban donor" }, { status: 500 });
  }
}

