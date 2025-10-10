// app/api/donors/banned/route.js
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectToDatabase } from "@/lib/mongodb";

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    
    // Only admins and super admins can view banned donors
    if (!session || (session.user.role !== "superAdmin" && session.user.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { db } = await connectToDatabase();

    // Get all banned donors
    const bannedDonors = await db.collection("bannedDonors")
      .find({})
      .sort({ bannedAt: -1 })
      .toArray();

    return NextResponse.json({ 
      success: true, 
      donors: bannedDonors 
    }, { status: 200 });

  } catch (error) {
    console.error("GET /api/donors/banned error:", error);
    return NextResponse.json({ error: "Failed to fetch banned donors" }, { status: 500 });
  }
}

