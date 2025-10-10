// app/api/donors/ban/route.js
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectToDatabase } from "@/lib/mongodb";
import { sendDonorBanNotification } from "@/lib/donor-email-service";

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    
    // Only admins and super admins can ban donors
    if (!session || (session.user.role !== "superAdmin" && session.user.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { email, reason, donorName } = await request.json();

    if (!email) {
      return NextResponse.json({ error: "Donor email is required" }, { status: 400 });
    }

    if (!reason || !reason.trim()) {
      return NextResponse.json({ error: "Ban reason is required" }, { status: 400 });
    }

    const { db } = await connectToDatabase();

    // Check if donor is already banned
    const existingBan = await db.collection("bannedDonors").findOne({ email });
    if (existingBan) {
      return NextResponse.json({ error: "Donor is already banned" }, { status: 400 });
    }

    // Create banned donor record
    const bannedDonor = {
      email,
      donorName: donorName || "Donor",
      reason,
      bannedAt: new Date(),
      bannedBy: {
        email: session.user.email,
        name: session.user.name || session.user.email
      }
    };

    await db.collection("bannedDonors").insertOne(bannedDonor);

    // Send email notification to donor
    try {
      const emailResult = await sendDonorBanNotification({
        donorEmail: email,
        donorName: donorName || "Donor",
        banReason: reason,
        bannedAt: bannedDonor.bannedAt
      });

      if (!emailResult.success) {
        console.error("Failed to send ban notification email:", emailResult.error);
        // Continue with the ban even if email fails
      }
    } catch (emailError) {
      console.error("Error sending ban notification:", emailError);
      // Continue with the ban even if email fails
    }

    return NextResponse.json({ 
      success: true, 
      message: "Donor banned successfully and notification email sent" 
    }, { status: 200 });

  } catch (error) {
    console.error("POST /api/donors/ban error:", error);
    return NextResponse.json({ error: "Failed to ban donor" }, { status: 500 });
  }
}

