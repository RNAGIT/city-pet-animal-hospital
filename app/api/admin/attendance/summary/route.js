import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
// import StaffAttendance from "@/lib/models/StaffAttendance";
import connectToMongoose from "@/lib/mongoose";

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user.role !== "superAdmin" && session.user.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToMongoose();
    
    // Dynamically import the models
    const StaffAttendance = (await import("@/lib/models/StaffAttendance")).default;
    const User = (await import("@/lib/models/User")).default;
    
    const { searchParams } = new URL(request.url);
    const year = parseInt(searchParams.get('year')) || new Date().getFullYear();
    const month = parseInt(searchParams.get('month')) || new Date().getMonth() + 1;
    const staffId = searchParams.get('staffId');

    // Get monthly summary
    const summary = await StaffAttendance.getMonthlySummary(year, month, staffId);

    // Get all staff members for the summary
    const { db } = await connectToDatabase();
    const staffQuery = { role: { $in: ["admin", "superAdmin"] } };
    if (staffId) {
      staffQuery._id = new ObjectId(staffId);
    }
    
    const staff = await db.collection("users").find(staffQuery).toArray();

    // Add staff members who don't have any attendance records
    staff.forEach(staffMember => {
      const staffIdStr = staffMember._id.toString();
      if (!summary.staffSummary[staffIdStr]) {
        summary.staffSummary[staffIdStr] = {
          staffName: staffMember.name,
          staffEmail: staffMember.email,
          presentDays: 0,
          absentDays: 0,
          leaveDays: 0
        };
      }
    });

    return NextResponse.json({ 
      summary,
      year,
      month,
      monthName: new Date(year, month - 1).toLocaleString('default', { month: 'long' })
    });

  } catch (error) {
    console.error("GET /api/admin/attendance/summary error:", error);
    return NextResponse.json({ error: "Failed to fetch attendance summary" }, { status: 500 });
  }
}
