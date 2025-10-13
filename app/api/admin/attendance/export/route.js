import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
// import StaffAttendance from "@/lib/models/StaffAttendance";
import connectToMongoose from "@/lib/mongoose";
import { jsPDF } from "jspdf";
import * as XLSX from 'xlsx';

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
    const format = searchParams.get('format') || 'pdf'; // pdf or excel
    const staffId = searchParams.get('staffId');

    // Get attendance data for the month
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);
    endDate.setHours(23, 59, 59, 999);

    const query = {
      date: {
        $gte: startDate,
        $lte: endDate
      }
    };

    if (staffId) {
      query.staffId = staffId;
    }

    const attendance = await StaffAttendance.find(query)
      .populate('staffId', 'name email role department')
      .populate('markedBy', 'name email')
      .sort({ date: 1, staffName: 1 });

    // Get staff list
    const { db } = await connectToDatabase();
    const staffQuery = { role: { $in: ["admin", "superAdmin"] } };
    if (staffId) {
      staffQuery._id = new ObjectId(staffId);
    }
    
    const staff = await db.collection("users").find(staffQuery).toArray();

    if (format === 'excel') {
      return await generateExcelReport(attendance, staff, year, month);
    } else {
      return await generatePDFReport(attendance, staff, year, month);
    }

  } catch (error) {
    console.error("GET /api/admin/attendance/export error:", error);
    return NextResponse.json({ error: "Failed to export attendance report" }, { status: 500 });
  }
}

async function generatePDFReport(attendance, staff, year, month) {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.width;
  const pageHeight = doc.internal.pageSize.height;
  
  // Professional color scheme
  const colors = {
    primary: [109, 152, 134],
    secondary: [90, 128, 112],
    accent: [76, 175, 80],
    danger: [244, 67, 54],
    warning: [255, 152, 0],
    info: [33, 150, 243],
    light: [245, 245, 245],
    dark: [33, 33, 33]
  };

  let yPosition = 20;

  // Header
  doc.setFillColor(...colors.primary);
  doc.rect(0, 0, pageWidth, 30, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('Staff Attendance Report', 20, 18);
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text(`Report Period: ${new Date(year, month - 1).toLocaleString('default', { month: 'long' })} ${year}`, 20, 25);
  
  yPosition = 40;

  // Summary Statistics
  const summary = calculateSummary(attendance, staff);
  
  doc.setTextColor(...colors.dark);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('Summary Statistics', 20, yPosition);
  yPosition += 10;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  
  const summaryData = [
    ['Total Staff Members', staff.length],
    ['Total Working Days', summary.totalDays],
    ['Present Days', summary.presentDays],
    ['Absent Days', summary.absentDays],
    ['Leave Days', summary.leaveDays],
  ];

  summaryData.forEach(([label, value]) => {
    doc.text(`${label}:`, 20, yPosition);
    doc.text(value.toString(), 80, yPosition);
    yPosition += 6;
  });

  yPosition += 10;

  // Staff Attendance Table
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('Staff Attendance Details', 20, yPosition);
  yPosition += 10;

  // Table headers
  doc.setFillColor(...colors.light);
  doc.rect(20, yPosition - 5, pageWidth - 40, 8, 'F');
  
  doc.setTextColor(...colors.dark);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  
  const headers = ['Date', 'Staff Name', 'Status', 'Check In', 'Check Out', 'Notes'];
  const colWidths = [25, 40, 20, 25, 25, 15, 30];
  let xPosition = 20;

  headers.forEach((header, index) => {
    doc.text(header, xPosition, yPosition);
    xPosition += colWidths[index];
  });

  yPosition += 5;

  // Table data
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);

  attendance.forEach(record => {
    if (yPosition > pageHeight - 20) {
      doc.addPage();
      yPosition = 20;
    }

    const rowData = [
      new Date(record.date).toLocaleDateString(),
      record.staffName,
      record.status,
      record.checkInTime ? new Date(record.checkInTime).toLocaleTimeString() : '-',
      record.checkOutTime ? new Date(record.checkOutTime).toLocaleTimeString() : '-',
      '-',
      record.notes || '-'
    ];

    xPosition = 20;
    rowData.forEach((data, index) => {
      const text = data.length > 15 ? data.substring(0, 15) + '...' : data;
      doc.text(text, xPosition, yPosition);
      xPosition += colWidths[index];
    });

    yPosition += 5;
  });

  // Footer
  const footerY = pageHeight - 15;
  doc.setTextColor(...colors.dark);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated on: ${new Date().toLocaleString()}`, 20, footerY);
  doc.text(`City Pet Animal Hospital - Staff Attendance Report`, pageWidth - 20, footerY, { align: 'right' });

  const pdfBuffer = doc.output('arraybuffer');
  
  return new NextResponse(pdfBuffer, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="attendance-report-${year}-${month.toString().padStart(2, '0')}.pdf"`
    }
  });
}

async function generateExcelReport(attendance, staff, year, month) {
  // Create workbook
  const workbook = XLSX.utils.book_new();

  // Summary sheet
  const summary = calculateSummary(attendance, staff);
  const summaryData = [
    ['Staff Attendance Report'],
    [`Report Period: ${new Date(year, month - 1).toLocaleString('default', { month: 'long' })} ${year}`],
    [''],
    ['Summary Statistics'],
    ['Total Staff Members', staff.length],
    ['Total Working Days', summary.totalDays],
    ['Present Days', summary.presentDays],
    ['Absent Days', summary.absentDays],
    ['Leave Days', summary.leaveDays],
    [''],
    ['Staff Summary'],
    ['Staff Name', 'Email', 'Present Days', 'Absent Days', 'Leave Days']
  ];

  // Add staff summary data
  Object.values(summary.staffSummary).forEach(staffSummary => {
    summaryData.push([
      staffSummary.staffName,
      staffSummary.staffEmail,
      staffSummary.presentDays,
      staffSummary.absentDays,
      staffSummary.leaveDays
    ]);
  });

  const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

  // Detailed attendance sheet
  const attendanceData = [
    ['Date', 'Staff Name', 'Email', 'Status', 'Check In', 'Check Out', 'Leave Type', 'Leave Reason', 'Notes', 'Marked By']
  ];

  attendance.forEach(record => {
    attendanceData.push([
      new Date(record.date).toLocaleDateString(),
      record.staffName,
      record.staffEmail,
      record.status,
      record.checkInTime ? new Date(record.checkInTime).toLocaleString() : '',
      record.checkOutTime ? new Date(record.checkOutTime).toLocaleString() : '',
      record.leaveType || '',
      record.leaveReason || '',
      record.notes || '',
      record.markedByName || ''
    ]);
  });

  const attendanceSheet = XLSX.utils.aoa_to_sheet(attendanceData);
  XLSX.utils.book_append_sheet(workbook, attendanceSheet, 'Attendance Details');

  // Generate Excel buffer
  const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

  return new NextResponse(excelBuffer, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="attendance-report-${year}-${month.toString().padStart(2, '0')}.xlsx"`
    }
  });
}

function calculateSummary(attendance, staff) {
  const summary = {
    totalDays: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate(),
    presentDays: 0,
    absentDays: 0,
    leaveDays: 0,
    staffSummary: {}
  };

  // Initialize staff summary
  staff.forEach(staffMember => {
    summary.staffSummary[staffMember._id.toString()] = {
      staffName: staffMember.name,
      staffEmail: staffMember.email,
      presentDays: 0,
      absentDays: 0,
      leaveDays: 0
    };
  });

  // Calculate summary from attendance records
  attendance.forEach(record => {
    const staffId = record.staffId._id.toString();
    
    if (summary.staffSummary[staffId]) {
      summary.staffSummary[staffId][`${record.status.toLowerCase()}Days`]++;
    }

    summary[`${record.status.toLowerCase()}Days`]++;
  });

  return summary;
}
