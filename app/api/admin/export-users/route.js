import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectToDatabase } from "@/lib/mongodb";
import { jsPDF } from "jspdf";

export async function GET(request) {
  try {
    console.log("Export users API called");

    // Authenticate and authorize
    const session = await getServerSession(authOptions);
    if (!session || (session.user.role !== "superAdmin" && session.user.role !== "admin")) {
      console.log("Unauthorized access attempt");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("User authorized, connecting to database");
    const { db } = await connectToDatabase();

    // Fetch users with role "user"
    console.log("Fetching user data from database");
    const users = await db.collection("users").find({
      role: "user"
    }).toArray();

    console.log(`Found ${users.length} users`);

    // Calculate statistics
    const totalUsers = users.length;
    const activeUsers = users.filter(user => user.status === "Active").length;
    const inactiveUsers = users.filter(user => user.status === "Inactive").length;
    const pendingUsers = users.filter(user => user.status === "Pending").length;

    console.log("Statistics calculated:", { totalUsers, activeUsers, inactiveUsers, pendingUsers });

    // Initialize jsPDF
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;

    // Professional color scheme (minimalist)
    const colors = {
      primary: [28, 81, 128], // #1C5180 - Professional blue
      text: [33, 41, 52], // #212934 - Dark gray for text
      accent: [200, 200, 200], // #C8C8C8 - Light gray for borders
      highlight: [240, 242, 245], // #F0F2F5 - Subtle background highlight
      success: [56, 161, 105], // #38A169 - Green for Active
      danger: [229, 62, 62], // #E53E3E - Red for Inactive
      warning: [214, 158, 46], // #D69E2E - Orange for Pending
    };

    // Fonts
    const font = 'helvetica';
    const fontBold = 'helvetica';

    // Helper function for header
    const addHeader = (pageNum) => {
      // Header background
      doc.setFillColor(...colors.accent);
      doc.rect(0, 0, pageWidth, 20, 'F');

      // Logo placeholder
      doc.setFont(fontBold);
      doc.setFontSize(12);
      doc.setTextColor(...colors.primary);
      doc.text('CPAH', 15, 12);

      // Report title
      doc.setFontSize(16);
      doc.setTextColor(...colors.text);
      doc.text('User Management Report', 50, 12);

      // Date
      doc.setFont(font);
      doc.setFontSize(10);
      const now = new Date();
      const dateStr = now.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      doc.text(`Generated: ${dateStr}`, pageWidth - 15, 12, { align: 'right' });

      // Separator line
      doc.setDrawColor(...colors.primary);
      doc.setLineWidth(0.3);
      doc.line(15, 20, pageWidth - 15, 20);
    };

    // Helper function for footer
    const addFooter = (pageNum) => {
      const footerY = pageHeight - 15;
      doc.setDrawColor(...colors.accent);
      doc.setLineWidth(0.2);
      doc.line(15, footerY - 5, pageWidth - 15, footerY - 5);

      doc.setFont(font);
      doc.setFontSize(8);
      doc.setTextColor(...colors.text);
      doc.text('City Pet Animal Hospital', 15, footerY);
      doc.text(`Page ${pageNum}`, pageWidth - 15, footerY, { align: 'right' });
    };

    // Add first page header
    addHeader(1);

    // Statistics section
    const statsY = 30;
    doc.setFont(fontBold);
    doc.setFontSize(14);
    doc.setTextColor(...colors.text);
    doc.text('User Statistics', 15, statsY);

    const stats = [
      { label: 'Total Users', value: totalUsers },
      { label: 'Active Users', value: activeUsers },
      { label: 'Inactive Users', value: inactiveUsers },
      { label: 'Pending Users', value: pendingUsers },
    ];

    stats.forEach((stat, index) => {
      const y = statsY + 10 + index * 7;
      doc.setFont(font);
      doc.setFontSize(10);
      doc.setTextColor(...colors.text);
      doc.text(`${stat.label}: ${stat.value}${stat.label !== 'Total Users' ? ` (${totalUsers > 0 ? Math.round((stat.value / totalUsers) * 100) : 0}%)` : ''}`, 15, y);
    });

    // User Details section
    const tableY = statsY + 40;
    doc.setFont(fontBold);
    doc.setFontSize(14);
    doc.setTextColor(...colors.text);
    doc.text('User Details', 15, tableY);

    // Table setup (manual rendering without autoTable)
    const colWidths = [40, 60, 30, 40]; // Name, Email, Status, Last Login
    const colPositions = [15, 55, 115, 145];
    let currentY = tableY + 5;

    // Table header
    doc.setFillColor(...colors.primary);
    doc.rect(15, currentY, pageWidth - 30, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont(fontBold);
    const headers = ['Name', 'Email', 'Status', 'Last Login'];
    headers.forEach((header, index) => {
      doc.text(header, colPositions[index] + 2, currentY + 6);
    });
    currentY += 8;

    // Table rows
    doc.setFont(font);
    doc.setFontSize(9);
    users.forEach((user, index) => {
      // Check for page break
      if (currentY > pageHeight - 30) {
        doc.addPage();
        addHeader(doc.internal.getNumberOfPages());
        currentY = 25;

        // Re-add table header
        doc.setFillColor(...colors.primary);
        doc.rect(15, currentY, pageWidth - 30, 8, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(10);
        doc.setFont(fontBold);
        headers.forEach((header, i) => {
          doc.text(header, colPositions[i] + 2, currentY + 6);
        });
        currentY += 8;
      }

      // Row background
      if (index % 2 === 0) {
        doc.setFillColor(...colors.highlight);
        doc.rect(15, currentY, pageWidth - 30, 7, 'F');
      }

      // Row border
      doc.setDrawColor(...colors.accent);
      doc.setLineWidth(0.1);
      doc.line(15, currentY + 7, pageWidth - 15, currentY + 7);

      // User data
      // Name
      const name = user.name || 'N/A';
      const truncatedName = name.length > 22 ? name.substring(0, 19) + '...' : name;
      doc.setTextColor(...colors.text);
      doc.setFont(font);
      doc.text(truncatedName, colPositions[0] + 2, currentY + 5);

      // Email
      const email = user.email || 'N/A';
      const truncatedEmail = email.length > 30 ? email.substring(0, 27) + '...' : email;
      doc.text(truncatedEmail, colPositions[1] + 2, currentY + 5);

      // Status
      const status = user.status || 'N/A';
      if (status === 'Active') {
        doc.setTextColor(...colors.success);
        doc.setFont(fontBold);
      } else if (status === 'Inactive') {
        doc.setTextColor(...colors.danger);
        doc.setFont(fontBold);
      } else if (status === 'Pending') {
        doc.setTextColor(...colors.warning);
        doc.setFont(fontBold);
      } else {
        doc.setTextColor(...colors.text);
        doc.setFont(font);
      }
      doc.text(status, colPositions[2] + 2, currentY + 5);

      // Last Login
      doc.setTextColor(...colors.text);
      doc.setFont(font);
      const lastLogin = user.lastLogin 
        ? new Date(user.lastLogin).toLocaleDateString('en-US', {
            year: '2-digit',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })
        : 'Never';
      doc.text(lastLogin, colPositions[3] + 2, currentY + 5);

      currentY += 7;
    });

    // Add footer to all pages
    const totalPages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      addFooter(i);
    }

    console.log("PDF report generated successfully");

    // Return PDF
    const pdfBuffer = Buffer.from(doc.output('arraybuffer'));
    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="user-management-${new Date().toISOString().split('T')[0]}.pdf"`,
        'Content-Length': pdfBuffer.length.toString(),
      },
    });

  } catch (error) {
    console.error("Error generating user report:", error);
    return NextResponse.json({ 
      error: "Failed to generate report", 
      details: error.message 
    }, { status: 500 });
  }
}