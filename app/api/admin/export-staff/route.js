// app/api/admin/export-staff/route.js
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { jsPDF } from "jspdf";

export async function GET(request) {
  try {
    console.log("Export staff API called");
    
    const session = await getServerSession(authOptions);
    if (!session || (session.user.role !== "superAdmin" && session.user.role !== "admin")) {
      console.log("Unauthorized access attempt");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("User authorized, connecting to database");
    const { db } = await connectToDatabase();
    
    // Get all staff (admins and super admins)
    console.log("Fetching staff data from database");
    const staff = await db.collection("users").find({
      role: { $in: ["admin", "superAdmin"] }
    }).toArray();

    console.log(`Found ${staff.length} staff members`);

    // Calculate statistics
    const totalStaff = staff.length;
    const superAdminCount = staff.filter(user => user.role === "superAdmin").length;
    const adminCount = staff.filter(user => user.role === "admin").length;
    const activeStaff = staff.filter(user => user.status === "Active").length;
    const inactiveStaff = staff.filter(user => user.status === "Inactive").length;

    console.log("Statistics calculated:", { totalStaff, superAdminCount, adminCount, activeStaff, inactiveStaff });
    console.log("Staff data:", staff.map(s => ({ name: s.name, role: s.role, status: s.status })));

    // Generate PDF using jsPDF with professional styling
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;
    
    // Professional color scheme
    const colors = {
      primary: [109, 152, 134], // #6D9886 - Hospital green
      secondary: [45, 55, 72], // #2D3748 - Dark gray
      accent: [66, 153, 225], // #4299E1 - Blue
      success: [56, 161, 105], // #38A169 - Green
      warning: [214, 158, 46], // #D69E2E - Orange
      danger: [229, 62, 62], // #E53E3E - Red
      purple: [128, 90, 213], // #805AD5 - Purple
      lightGray: [247, 250, 252], // #F7FAFC
      mediumGray: [160, 174, 192], // #A0AEC0
      darkGray: [74, 85, 104] // #4A5568
    };
    
    // Helper function to add professional header
    const addHeader = (pageNum) => {
      // Top border
      doc.setDrawColor(...colors.primary);
      doc.setLineWidth(0.5);
      doc.line(0, 0, pageWidth, 0);
      
      // Hospital logo area (placeholder)
      doc.setFillColor(...colors.primary);
      doc.rect(15, 8, 30, 15, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(8);
      doc.text('CPAH', 20, 18);
      
      // Hospital name
      doc.setTextColor(...colors.secondary);
      doc.setFontSize(20);
      doc.setFont(undefined, 'bold');
      doc.text('City Pet Animal Hospital', 50, 20);
      
      // Report title
      doc.setFontSize(14);
      doc.setFont(undefined, 'normal');
      doc.setTextColor(...colors.primary);
      doc.text('Staff Management Report', 50, 26);
      
      // Date and time
      doc.setFontSize(10);
      doc.setTextColor(...colors.darkGray);
      const now = new Date();
      const dateStr = now.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      doc.text(`Generated: ${dateStr}`, pageWidth - 15, 20, { align: 'right' });
      
      // Page number
      if (pageNum > 1) {
        doc.text(`Page ${pageNum}`, pageWidth - 15, 26, { align: 'right' });
      }
      
      // Bottom border
      doc.setDrawColor(...colors.primary);
      doc.line(15, 30, pageWidth - 15, 30);
    };
    
    // Add first page header
    addHeader(1);
    
    // Statistics section with professional cards
    const statsY = 40;
    doc.setFontSize(16);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(...colors.secondary);
    doc.text('Staff Overview', 15, statsY);
    
    // Statistics cards - Fixed layout
    const cardY = statsY + 15;
    const cardWidth = 42;
    const cardHeight = 35;
    const cardSpacing = 48;
    const cardsPerRow = 4;
    const pageMargin = 15;
    
    const stats = [
      { label: 'Total Staff', value: totalStaff, color: colors.primary, symbol: '#' },
      { label: 'Super Admins', value: superAdminCount, color: colors.purple, symbol: 'S' },
      { label: 'Admins', value: adminCount, color: colors.success, symbol: 'A' },
      { label: 'Active Staff', value: activeStaff, color: colors.warning, symbol: '*' }
    ];
    
    // Ensure we have valid numbers
    stats.forEach(stat => {
      if (isNaN(stat.value) || stat.value < 0) {
        stat.value = 0;
      }
    });
    
    stats.forEach((stat, index) => {
      const x = pageMargin + (index % cardsPerRow) * cardSpacing;
      const y = cardY + Math.floor(index / cardsPerRow) * (cardHeight + 15);
      
      // Card background
      doc.setFillColor(...stat.color);
      doc.roundedRect(x, y, cardWidth, cardHeight, 4, 4, 'F');
      
      // Card border
      doc.setDrawColor(...stat.color);
      doc.setLineWidth(0.3);
      doc.roundedRect(x, y, cardWidth, cardHeight, 4, 4, 'S');
      
      // Symbol (top left)
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text(stat.symbol, x + 4, y + 8);
      
      // Value (center, large)
      doc.setFontSize(20);
      doc.setFont(undefined, 'bold');
      const valueText = stat.value.toString();
      const valueWidth = doc.getTextWidth(valueText);
      const valueX = x + (cardWidth - valueWidth) / 2;
      doc.text(valueText, valueX, y + 18);
      
      // Label (bottom center)
      doc.setFontSize(9);
      doc.setFont(undefined, 'normal');
      const labelText = stat.label;
      const labelWidth = doc.getTextWidth(labelText);
      const labelX = x + (cardWidth - labelWidth) / 2;
      doc.text(labelText, labelX, y + 28);
      
      // Percentage (bottom right, only for non-total stats)
      if (stat.label !== 'Total Staff') {
        const percentage = totalStaff > 0 ? Math.round((stat.value / totalStaff) * 100) : 0;
        doc.setFontSize(8);
        doc.text(`${percentage}%`, x + cardWidth - 6, y + 33);
      }
    });
    
    // Staff Details section
    const detailsY = cardY + Math.ceil(stats.length / cardsPerRow) * (cardHeight + 15) + 25;
    doc.setFontSize(16);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(...colors.secondary);
    doc.text('Staff Details', 15, detailsY);
    
    // Professional table
    const tableY = detailsY + 10;
    const colWidths = [35, 50, 25, 20, 35]; // Name, Email, Role, Status, Last Login
    const colPositions = [15, 50, 100, 125, 145];
    
    // Table header
    doc.setFillColor(...colors.primary);
    doc.rect(15, tableY, pageWidth - 30, 12, 'F');
    
    // Header text
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    const headers = ['Name', 'Email', 'Role', 'Status', 'Last Login'];
    headers.forEach((header, index) => {
      doc.text(header, colPositions[index] + 2, tableY + 8);
    });
    
    // Table rows
    let currentY = tableY + 12;
    doc.setFont(undefined, 'normal');
    doc.setFontSize(9);
    
    staff.forEach((member, index) => {
      // Check if we need a new page
      if (currentY > pageHeight - 30) {
        doc.addPage();
        addHeader(doc.internal.getNumberOfPages());
        currentY = 40;
        
        // Re-add table header on new page
        doc.setFillColor(...colors.primary);
        doc.rect(15, currentY, pageWidth - 30, 12, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(10);
        doc.setFont(undefined, 'bold');
        headers.forEach((header, i) => {
          doc.text(header, colPositions[i] + 2, currentY + 8);
        });
        currentY += 12;
      }
      
      // Alternating row background
      if (index % 2 === 0) {
        doc.setFillColor(...colors.lightGray);
        doc.rect(15, currentY - 2, pageWidth - 30, 8, 'F');
      }
      
      // Row border
      doc.setDrawColor(220, 220, 220);
      doc.setLineWidth(0.1);
      doc.line(15, currentY + 6, pageWidth - 15, currentY + 6);
      
      // Staff data with proper formatting
      doc.setTextColor(...colors.secondary);
      
      // Name (truncate if too long)
      const name = member.name || 'N/A';
      const truncatedName = name.length > 20 ? name.substring(0, 17) + '...' : name;
      doc.text(truncatedName, colPositions[0] + 2, currentY + 5);
      
      // Email (truncate if too long)
      const email = member.email || 'N/A';
      const truncatedEmail = email.length > 25 ? email.substring(0, 22) + '...' : email;
      doc.text(truncatedEmail, colPositions[1] + 2, currentY + 5);
      
      // Role with color coding
      const role = member.role || 'N/A';
      if (role === 'superAdmin') {
        doc.setTextColor(...colors.purple);
        doc.setFont(undefined, 'bold');
      } else if (role === 'admin') {
        doc.setTextColor(...colors.success);
        doc.setFont(undefined, 'bold');
      } else {
        doc.setTextColor(...colors.darkGray);
      }
      doc.text(role, colPositions[2] + 2, currentY + 5);
      
      // Status with color coding
      const status = member.status || 'N/A';
      if (status === 'Active') {
        doc.setTextColor(...colors.success);
        doc.setFont(undefined, 'bold');
      } else {
        doc.setTextColor(...colors.danger);
        doc.setFont(undefined, 'bold');
      }
      doc.text(status, colPositions[3] + 2, currentY + 5);
      
      // Last Login
      doc.setTextColor(...colors.darkGray);
      doc.setFont(undefined, 'normal');
      const lastLogin = member.lastLogin 
        ? new Date(member.lastLogin).toLocaleDateString('en-US', {
            year: '2-digit',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })
        : 'Never';
      doc.text(lastLogin, colPositions[4] + 2, currentY + 5);
      
      currentY += 8;
    });
    
    // Professional footer
    const addFooter = (pageNum) => {
      const footerY = pageHeight - 15;
      
      // Footer line
      doc.setDrawColor(...colors.primary);
      doc.setLineWidth(0.5);
      doc.line(15, footerY - 5, pageWidth - 15, footerY - 5);
      
      // Footer content
      doc.setTextColor(...colors.mediumGray);
      doc.setFontSize(8);
      doc.text('City Pet Animal Hospital - Staff Management System', 15, footerY);
      doc.text(`Page ${pageNum} of ${doc.internal.getNumberOfPages()}`, pageWidth - 15, footerY, { align: 'right' });
      
      // Confidential notice
      doc.text('Confidential Document', pageWidth / 2, footerY, { align: 'center' });
    };
    
    // Add footer to all pages
    const totalPages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      addFooter(i);
    }

    console.log("PDF report generated successfully");
    
    // Convert to buffer
    const pdfBuffer = Buffer.from(doc.output('arraybuffer'));
    
    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="staff-management-${new Date().toISOString().split('T')[0]}.pdf"`,
        'Content-Length': pdfBuffer.length.toString(),
      },
    });
    
  } catch (error) {
    console.error("Error generating staff report:", error);
    return NextResponse.json({ 
      error: "Failed to generate report", 
      details: error.message 
    }, { status: 500 });
  }
}