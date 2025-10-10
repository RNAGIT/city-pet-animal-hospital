// app/api/donors/check-ban/route.js
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";

export async function POST(request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const { db } = await connectToDatabase();

    // Check if donor is banned
    const bannedDonor = await db.collection("bannedDonors").findOne({ email });

    if (bannedDonor) {
      return NextResponse.json({ 
        isBanned: true,
        reason: bannedDonor.reason,
        bannedAt: bannedDonor.bannedAt
      }, { status: 200 });
    }

    return NextResponse.json({ 
      isBanned: false 
    }, { status: 200 });

  } catch (error) {
    console.error("POST /api/donors/check-ban error:", error);
    return NextResponse.json({ error: "Failed to check ban status" }, { status: 500 });
  }
}

