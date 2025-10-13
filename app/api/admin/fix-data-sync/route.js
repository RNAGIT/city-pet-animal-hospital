import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnection from "@/lib/database-connection";

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "superAdmin") {
      return NextResponse.json({ error: "Unauthorized - Super Admin only" }, { status: 401 });
    }

    // Ensure database connection
    await dbConnection.connect();

    // Dynamically import the models
    const StaffAttendance = (await import("@/lib/models/StaffAttendance")).default;
    const User = (await import("@/lib/models/User")).default;

    // Get database info
    const dbInfo = dbConnection.getDatabaseInfo();
    
    // Get all attendance records
    const allRecords = await StaffAttendance.find({})
      .populate('staffId', 'name email role department')
      .populate('markedBy', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    // Get all users
    const allUsers = await User.find({}).lean();

    // Check for data inconsistencies
    const issues = [];
    
    // Check for records with invalid staff references
    const invalidStaffRecords = allRecords.filter(record => 
      !record.staffId || !record.staffName || !record.staffEmail
    );
    
    if (invalidStaffRecords.length > 0) {
      issues.push({
        type: 'invalid_staff_references',
        count: invalidStaffRecords.length,
        records: invalidStaffRecords.slice(0, 5) // Show first 5 examples
      });
    }

    // Check for timezone issues
    const timezoneIssues = allRecords.filter(record => {
      if (!record.checkInTime && !record.checkOutTime) return false;
      
      const now = new Date();
      const checkIn = record.checkInTime ? new Date(record.checkInTime) : null;
      const checkOut = record.checkOutTime ? new Date(record.checkOutTime) : null;
      
      // Check if times are in the future (likely timezone issue)
      if (checkIn && checkIn > now) return true;
      if (checkOut && checkOut > now) return true;
      
      return false;
    });

    if (timezoneIssues.length > 0) {
      issues.push({
        type: 'timezone_issues',
        count: timezoneIssues.length,
        records: timezoneIssues.slice(0, 5)
      });
    }

    // Check for duplicate records
    const duplicates = [];
    const seen = new Set();
    
    for (const record of allRecords) {
      const key = `${record.staffId}-${record.date}`;
      if (seen.has(key)) {
        duplicates.push(record);
      } else {
        seen.add(key);
      }
    }

    if (duplicates.length > 0) {
      issues.push({
        type: 'duplicate_records',
        count: duplicates.length,
        records: duplicates.slice(0, 5)
      });
    }

    return NextResponse.json({
      success: true,
      databaseInfo: dbInfo,
      summary: {
        totalRecords: allRecords.length,
        totalUsers: allUsers.length,
        staffUsers: allUsers.filter(u => ['admin', 'superAdmin'].includes(u.role)).length,
        issues: issues.length
      },
      issues: issues,
      recentRecords: allRecords.slice(0, 10),
      message: "Data sync analysis completed"
    });

  } catch (error) {
    console.error("Fix data sync error:", error);
    return NextResponse.json({ 
      error: "Failed to analyze data sync", 
      details: error.message 
    }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user.role !== "superAdmin" && session.user.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Ensure database connection
    await dbConnection.connect();

    // Get database info
    const dbInfo = dbConnection.getDatabaseInfo();
    
    return NextResponse.json({
      success: true,
      databaseInfo: dbInfo,
      isConnected: dbConnection.isConnectedToDB(),
      message: "Database connection status retrieved"
    });

  } catch (error) {
    console.error("Get database status error:", error);
    return NextResponse.json({ 
      error: "Failed to get database status", 
      details: error.message 
    }, { status: 500 });
  }
}
