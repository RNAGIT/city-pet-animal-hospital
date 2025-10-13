import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectToMongoose from "@/lib/mongoose";

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "superAdmin") {
      return NextResponse.json({ error: "Unauthorized - Super Admin only" }, { status: 401 });
    }

    const body = await request.json();
    const { sourceDbUri, targetDbUri } = body;

    if (!sourceDbUri || !targetDbUri) {
      return NextResponse.json({ 
        error: "Source and target database URIs are required" 
      }, { status: 400 });
    }

    await connectToMongoose();

    // Dynamically import the models
    const StaffAttendance = (await import("@/lib/models/StaffAttendance")).default;
    const User = (await import("@/lib/models/User")).default;

    // Get all attendance records from current database
    const attendanceRecords = await StaffAttendance.find({})
      .populate('staffId', 'name email role department')
      .populate('markedBy', 'name email')
      .lean();

    // Get all users
    const users = await User.find({}).lean();

    console.log(`Found ${attendanceRecords.length} attendance records`);
    console.log(`Found ${users.length} users`);

    return NextResponse.json({
      message: "Data sync completed",
      attendanceCount: attendanceRecords.length,
      userCount: users.length,
      attendanceRecords: attendanceRecords,
      users: users
    });

  } catch (error) {
    console.error("Sync attendance error:", error);
    return NextResponse.json({ error: "Failed to sync attendance data" }, { status: 500 });
  }
}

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

    // Get attendance summary
    const totalRecords = await StaffAttendance.countDocuments();
    const recentRecords = await StaffAttendance.find({})
      .populate('staffId', 'name email role department')
      .populate('markedBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    // Get user summary
    const totalUsers = await User.countDocuments();
    const staffUsers = await User.find({ 
      role: { $in: ["admin", "superAdmin"] } 
    }).lean();

    return NextResponse.json({
      summary: {
        totalAttendanceRecords: totalRecords,
        totalUsers: totalUsers,
        staffUsers: staffUsers.length,
        recentRecords: recentRecords
      }
    });

  } catch (error) {
    console.error("Get attendance summary error:", error);
    return NextResponse.json({ error: "Failed to get attendance summary" }, { status: 500 });
  }
}
