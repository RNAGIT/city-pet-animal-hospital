import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import dbConnection from "@/lib/database-connection";
import { fromSriLankanTime, toSriLankanTime } from "@/lib/timezone-utils";

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user.role !== "superAdmin" && session.user.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Ensure database connection
    await dbConnection.connect();
    
    // Dynamically import the models
    const StaffAttendance = (await import("@/lib/models/StaffAttendance")).default;
    const User = (await import("@/lib/models/User")).default;
    
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const month = searchParams.get('month');
    const year = searchParams.get('year');
    const staffId = searchParams.get('staffId');
    const status = searchParams.get('status');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    let query = {};

    // Filter by specific date
    if (date) {
      const targetDate = new Date(date);
      targetDate.setHours(0, 0, 0, 0);
      const nextDay = new Date(targetDate);
      nextDay.setDate(nextDay.getDate() + 1);
      
      query.date = {
        $gte: targetDate,
        $lt: nextDay
      };
    }

    // Filter by month and year
    if (month && year) {
      const startOfMonth = new Date(year, month - 1, 1);
      const endOfMonth = new Date(year, month, 0);
      endOfMonth.setHours(23, 59, 59, 999);
      
      query.date = {
        $gte: startOfMonth,
        $lte: endOfMonth
      };
    }

    // Filter by date range
    if (startDate && endDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      
      query.date = {
        $gte: start,
        $lte: end
      };
    }

    // Filter by staff member
    if (staffId) {
      query.staffId = staffId;
    }

    // Filter by status
    if (status && status !== 'all') {
      query.status = status;
    }

    const attendance = await StaffAttendance.find(query)
      .populate('staffId', 'name email role department')
      .populate('markedBy', 'name email')
      .sort({ date: -1, staffName: 1 });

    return NextResponse.json({ attendance });
  } catch (error) {
    console.error("GET /api/admin/attendance error:", error);
    return NextResponse.json({ error: "Failed to fetch attendance records" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user.role !== "superAdmin" && session.user.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { 
      staffId, 
      date, 
      status, 
      checkInTime, 
      checkOutTime, 
      leaveType, 
      leaveReason, 
      notes 
    } = body;

    if (!staffId || !date || !status) {
      return NextResponse.json({ 
        error: "Staff ID, date, and status are required" 
      }, { status: 400 });
    }

    // Ensure database connection
    await dbConnection.connect();

    // Dynamically import the models
    const StaffAttendance = (await import("@/lib/models/StaffAttendance")).default;
    const User = (await import("@/lib/models/User")).default;
    const staff = await User.findOne({ 
      _id: staffId,
      role: { $in: ["admin", "superAdmin"] }
    });

    if (!staff) {
      return NextResponse.json({ 
        error: "Staff member not found" 
      }, { status: 404 });
    }

    // Check if attendance record already exists for this date
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const existingRecord = await StaffAttendance.findOne({
      staffId: staffId,
      date: {
        $gte: targetDate,
        $lt: nextDay
      }
    });

    if (existingRecord) {
      return NextResponse.json({ 
        error: "Attendance record already exists for this date" 
      }, { status: 400 });
    }

    // Create new attendance record
    const attendanceRecord = new StaffAttendance({
      staffId: staffId,
      staffName: staff.name,
      staffEmail: staff.email,
      date: targetDate,
      status,
      checkInTime: checkInTime ? new Date(checkInTime + 'Z') : null, // Treat as UTC
      checkOutTime: checkOutTime ? new Date(checkOutTime + 'Z') : null, // Treat as UTC
      leaveType: status === 'Leave' ? leaveType : null,
      leaveReason: status === 'Leave' ? leaveReason : null,
      notes,
      markedBy: session.user.id,
      markedByName: session.user.name
    });

    await attendanceRecord.save();

    return NextResponse.json({ 
      message: "Attendance record created successfully",
      attendance: attendanceRecord
    }, { status: 201 });

  } catch (error) {
    console.error("POST /api/admin/attendance error:", error);
    return NextResponse.json({ error: "Failed to create attendance record" }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user.role !== "superAdmin" && session.user.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { 
      attendanceId, 
      status, 
      checkInTime, 
      checkOutTime, 
      leaveType, 
      leaveReason, 
      notes 
    } = body;

    if (!attendanceId) {
      return NextResponse.json({ 
        error: "Attendance ID is required" 
      }, { status: 400 });
    }

    // Ensure database connection
    await dbConnection.connect();

    // Dynamically import the models
    const StaffAttendance = (await import("@/lib/models/StaffAttendance")).default;
    const User = (await import("@/lib/models/User")).default;

    // Find the attendance record
    const attendanceRecord = await StaffAttendance.findById(attendanceId);
    if (!attendanceRecord) {
      return NextResponse.json({ 
        error: "Attendance record not found" 
      }, { status: 404 });
    }

    // Update fields
    const updateFields = {};
    if (status !== undefined) updateFields.status = status;
    if (checkInTime !== undefined) updateFields.checkInTime = checkInTime ? new Date(checkInTime + 'Z') : null; // Treat as UTC
    if (checkOutTime !== undefined) updateFields.checkOutTime = checkOutTime ? new Date(checkOutTime + 'Z') : null; // Treat as UTC
    if (leaveType !== undefined) updateFields.leaveType = status === 'Leave' ? leaveType : null;
    if (leaveReason !== undefined) updateFields.leaveReason = status === 'Leave' ? leaveReason : null;
    if (notes !== undefined) updateFields.notes = notes;


    // Update the record
    const updatedRecord = await StaffAttendance.findByIdAndUpdate(
      attendanceId,
      updateFields,
      { new: true }
    ).populate('staffId', 'name email role department')
     .populate('markedBy', 'name email');

    return NextResponse.json({ 
      message: "Attendance record updated successfully",
      attendance: updatedRecord
    }, { status: 200 });

  } catch (error) {
    console.error("PUT /api/admin/attendance error:", error);
    return NextResponse.json({ error: "Failed to update attendance record" }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user.role !== "superAdmin" && session.user.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const attendanceId = searchParams.get('id');

    if (!attendanceId) {
      return NextResponse.json({ 
        error: "Attendance ID is required" 
      }, { status: 400 });
    }

    // Ensure database connection
    await dbConnection.connect();

    // Dynamically import the models
    const StaffAttendance = (await import("@/lib/models/StaffAttendance")).default;
    const User = (await import("@/lib/models/User")).default;

    const deletedRecord = await StaffAttendance.findByIdAndDelete(attendanceId);
    if (!deletedRecord) {
      return NextResponse.json({ 
        error: "Attendance record not found" 
      }, { status: 404 });
    }

    return NextResponse.json({ 
      message: "Attendance record deleted successfully"
    }, { status: 200 });

  } catch (error) {
    console.error("DELETE /api/admin/attendance error:", error);
    return NextResponse.json({ error: "Failed to delete attendance record" }, { status: 500 });
  }
}

