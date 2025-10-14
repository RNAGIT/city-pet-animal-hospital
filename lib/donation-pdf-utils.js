import jsPDF from 'jspdf';

// Color scheme for charts
const CHART_COLORS = {
  primary: '#6D9886',
  secondary: '#5a8070',
  green: '#10b981',
  yellow: '#eab308',
  red: '#ef4444',
  blue: '#3b82f6',
  lightGray: '#f3f4f6',
  darkGray: '#374151'
};

/**
 * Generate a professional donations report PDF with all charts
 * @param {Array} donations - Array of donation objects
 * @param {Object} stats - Statistics object with all calculated stats
 * @param {string} generatedBy - Name of the admin generating the report
 * @returns {Promise<boolean>} - Success status
 */
export async function generateDonationsReportWithCharts(donations, stats, generatedBy = 'Admin') {
  try {
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    let currentY = margin;

    // ========== HEADER ==========
    doc.setFillColor(109, 152, 134); // #6D9886
    doc.rect(0, 0, pageWidth, 50, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('City Pet Animal Hospital', pageWidth / 2, 20, { align: 'center' });
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'normal');
    doc.text('Donations Report with Analytics', pageWidth / 2, 30, { align: 'center' });
    
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`, pageWidth / 2, 40, { align: 'center' });

    currentY = 60;

    // ========== EXECUTIVE SUMMARY ==========
    doc.setTextColor(28, 28, 28);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Executive Summary', margin, currentY);
    currentY += 10;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const summaryLines = [
      `Total Donations: ${stats.total}`,
      `Accepted: ${stats.accepted} (${stats.total > 0 ? Math.round((stats.accepted / stats.total) * 100) : 0}%)`,
      `Pending: ${stats.pending} (${stats.total > 0 ? Math.round((stats.pending / stats.total) * 100) : 0}%)`,
      `Rejected: ${stats.rejected} (${stats.total > 0 ? Math.round((stats.rejected / stats.total) * 100) : 0}%)`,
      `Cash Donations: ${stats.cash}`,
      `Non-Cash Donations: ${stats.nonCash}`,
      `Banned Donors: ${stats.bannedDonors}`,
      `Total Cash Amount: LKR ${stats.totalCashAmount.toLocaleString()}`
    ];

    summaryLines.forEach(line => {
      doc.text(`• ${line}`, margin + 5, currentY);
      currentY += 6;
    });

    currentY += 10;

    // ========== CHART 1: DONATION STATUS DISTRIBUTION (DONUT CHART) ==========
    // Section divider line
    doc.setDrawColor(109, 152, 134);
    doc.setLineWidth(0.5);
    doc.line(margin, currentY - 5, pageWidth - margin, currentY - 5);
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(109, 152, 134); // Theme color for section titles
    doc.text('CHART 1: DONATION STATUS DISTRIBUTION', margin, currentY);
    doc.setTextColor(28, 28, 28); // Reset to black
    currentY += 12;

    // Draw donut chart using canvas-like approach
    const chartCenterX = pageWidth / 2;
    const chartCenterY = currentY + 30;
    const outerRadius = 25;
    const innerRadius = 15;

    // Calculate angles for pie slices
    const acceptedAngle = (stats.accepted / stats.total) * 360;
    const pendingAngle = (stats.pending / stats.total) * 360;
    const rejectedAngle = (stats.rejected / stats.total) * 360;

    // Draw pie segments using triangles (jsPDF doesn't have native arc support)
    // We'll draw it as colored rectangles showing the distribution
    const chartBoxY = currentY;
    const chartBoxWidth = 140;
    const chartBoxHeight = 50;
    const chartBoxX = margin;

    // Draw status bars
    if (stats.accepted > 0) {
      const acceptedWidth = (stats.accepted / stats.total) * chartBoxWidth;
      doc.setFillColor(16, 185, 129); // Green
      doc.rect(chartBoxX, chartBoxY, acceptedWidth, 12, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      if (acceptedWidth > 20) {
        doc.text(`${stats.accepted}`, chartBoxX + acceptedWidth / 2, chartBoxY + 8, { align: 'center' });
      }
    }

    if (stats.pending > 0) {
      const pendingWidth = (stats.pending / stats.total) * chartBoxWidth;
      doc.setFillColor(234, 179, 8); // Yellow
      doc.rect(chartBoxX, chartBoxY + 15, pendingWidth, 12, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      if (pendingWidth > 20) {
        doc.text(`${stats.pending}`, chartBoxX + pendingWidth / 2, chartBoxY + 23, { align: 'center' });
      }
    }

    if (stats.rejected > 0) {
      const rejectedWidth = (stats.rejected / stats.total) * chartBoxWidth;
      doc.setFillColor(239, 68, 68); // Red
      doc.rect(chartBoxX, chartBoxY + 30, rejectedWidth, 12, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      if (rejectedWidth > 20) {
        doc.text(`${stats.rejected}`, chartBoxX + rejectedWidth / 2, chartBoxY + 38, { align: 'center' });
      }
    }

    // Legend
    const legendX = chartBoxX + chartBoxWidth + 10;
    const legendY = chartBoxY;

    doc.setTextColor(28, 28, 28);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    
    // Accepted legend
    doc.setFillColor(16, 185, 129);
    doc.rect(legendX, legendY, 4, 4, 'F');
    doc.text(`Accepted: ${stats.accepted} (${stats.total > 0 ? Math.round((stats.accepted / stats.total) * 100) : 0}%)`, legendX + 6, legendY + 3);
    
    // Pending legend
    doc.setFillColor(234, 179, 8);
    doc.rect(legendX, legendY + 8, 4, 4, 'F');
    doc.text(`Pending: ${stats.pending} (${stats.total > 0 ? Math.round((stats.pending / stats.total) * 100) : 0}%)`, legendX + 6, legendY + 11);
    
    // Rejected legend
    doc.setFillColor(239, 68, 68);
    doc.rect(legendX, legendY + 16, 4, 4, 'F');
    doc.text(`Rejected: ${stats.rejected} (${stats.total > 0 ? Math.round((stats.rejected / stats.total) * 100) : 0}%)`, legendX + 6, legendY + 19);

    currentY = chartBoxY + chartBoxHeight + 15;

    // ========== CHART 2: DONATION TYPE DISTRIBUTION (CASH VS NON-CASH) ==========
    // Section divider line
    doc.setDrawColor(109, 152, 134);
    doc.setLineWidth(0.5);
    doc.line(margin, currentY - 5, pageWidth - margin, currentY - 5);
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(109, 152, 134); // Theme color for section titles
    doc.text('CHART 2: DONATION TYPE DISTRIBUTION', margin, currentY);
    doc.setTextColor(28, 28, 28); // Reset to black
    currentY += 12;

    const typeChartY = currentY;
    const typeChartWidth = 120;
    const typeChartHeight = 30;

    // Cash donations bar
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Cash Donations:', margin, typeChartY);
    
    if (stats.cash > 0) {
      const cashBarWidth = (stats.cash / stats.total) * typeChartWidth;
      doc.setFillColor(16, 185, 129); // Green
      doc.rect(margin, typeChartY + 3, cashBarWidth, 10, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      if (cashBarWidth > 15) {
        doc.text(`${stats.cash}`, margin + cashBarWidth / 2, typeChartY + 10, { align: 'center' });
      }
    } else {
      doc.setFillColor(229, 231, 235); // Gray
      doc.rect(margin, typeChartY + 3, 10, 10, 'F');
    }
    
    doc.setTextColor(28, 28, 28);
    doc.setFontSize(9);
    doc.text(`${stats.cash} (${stats.total > 0 ? Math.round((stats.cash / stats.total) * 100) : 0}%)`, margin + typeChartWidth + 5, typeChartY + 10);

    // Non-cash donations bar
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Non-Cash Donations:', margin, typeChartY + 18);
    
    if (stats.nonCash > 0) {
      const nonCashBarWidth = (stats.nonCash / stats.total) * typeChartWidth;
      doc.setFillColor(59, 130, 246); // Blue
      doc.rect(margin, typeChartY + 21, nonCashBarWidth, 10, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      if (nonCashBarWidth > 15) {
        doc.text(`${stats.nonCash}`, margin + nonCashBarWidth / 2, typeChartY + 28, { align: 'center' });
      }
    } else {
      doc.setFillColor(229, 231, 235); // Gray
      doc.rect(margin, typeChartY + 21, 10, 10, 'F');
    }
    
    doc.setTextColor(28, 28, 28);
    doc.setFontSize(9);
    doc.text(`${stats.nonCash} (${stats.total > 0 ? Math.round((stats.nonCash / stats.total) * 100) : 0}%)`, margin + typeChartWidth + 5, typeChartY + 28);

    // Total cash amount box
    doc.setFillColor(240, 253, 244); // Light green background
    doc.rect(margin, typeChartY + 38, pageWidth - 2 * margin, 14, 'F');
    doc.setDrawColor(16, 185, 129);
    doc.setLineWidth(1);
    doc.rect(margin, typeChartY + 38, pageWidth - 2 * margin, 14, 'S');
    doc.setLineWidth(0.5); // Reset line width
    doc.setTextColor(22, 101, 52); // Dark green
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Total Cash Collected (Accepted):', margin + 5, typeChartY + 45);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`LKR ${stats.totalCashAmount.toLocaleString()}`, margin + 75, typeChartY + 45);

    currentY = typeChartY + typeChartHeight + 30;

    // Check if we need a new page
    if (currentY > pageHeight - 100) {
      doc.addPage();
      currentY = margin;
    }

    // ========== CHART 3: MONTHLY DONATION TRENDS ==========
    if (stats.monthlyDonations && stats.monthlyDonations.length > 0) {
      // Section divider line
      doc.setDrawColor(109, 152, 134);
      doc.setLineWidth(0.5);
      doc.line(margin, currentY - 5, pageWidth - margin, currentY - 5);
      
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(109, 152, 134); // Theme color for section titles
      doc.text('CHART 3: MONTHLY DONATION TRENDS (LAST 6 MONTHS)', margin, currentY);
      doc.setTextColor(28, 28, 28); // Reset to black
      currentY += 12;

      const maxCount = Math.max(...stats.monthlyDonations.map(m => m.count), 1);
      const maxAmount = Math.max(...stats.monthlyDonations.map(m => m.amount), 1);
      const monthlyChartWidth = 110;

      stats.monthlyDonations.forEach((monthData, index) => {
        const barY = currentY + index * 12;
        
        // Month name
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.text(monthData.month, margin, barY + 4);

        // Count bar
        const countBarWidth = (monthData.count / maxCount) * monthlyChartWidth;
        doc.setFillColor(109, 152, 134); // Primary color
        doc.rect(margin + 25, barY, countBarWidth, 6, 'F');
        
        // Count value
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        if (countBarWidth > 10) {
          doc.text(`${monthData.count}`, margin + 25 + countBarWidth - 8, barY + 4);
        }

        // Amount
        doc.setTextColor(22, 101, 52); // Dark green
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.text(`LKR ${monthData.amount.toLocaleString()}`, margin + 25 + monthlyChartWidth + 5, barY + 4);
      });

      currentY += stats.monthlyDonations.length * 12 + 10;

      // Chart legend
      doc.setFillColor(249, 250, 251); // Light gray background
      doc.rect(margin, currentY, pageWidth - 2 * margin, 10, 'F');
      doc.setDrawColor(229, 231, 235);
      doc.rect(margin, currentY, pageWidth - 2 * margin, 10, 'S');
      doc.setTextColor(107, 114, 128);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'italic');
      doc.text('Note: Bar length shows count of donations per month | Values shown are total cash collected (accepted only)', margin + 3, currentY + 6);
      currentY += 18;
    }

    // ========== DETAILED DONATION LIST ==========
    // Check if we need a new page
    if (currentY > pageHeight - 80) {
      doc.addPage();
      currentY = margin;
    }

    // Section divider line
    doc.setDrawColor(109, 152, 134);
    doc.setLineWidth(0.5);
    doc.line(margin, currentY - 5, pageWidth - margin, currentY - 5);
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(109, 152, 134); // Theme color for section titles
    doc.text('DETAILED DONATION RECORDS', margin, currentY);
    doc.setTextColor(28, 28, 28); // Reset to black
    currentY += 12;

    // Table headers
    doc.setFillColor(109, 152, 134);
    doc.rect(margin, currentY - 2, pageWidth - 2 * margin, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    
    const headers = ['Donor', 'Type', 'Amount/Items', 'Date', 'Status'];
    const colWidths = [55, 22, 40, 32, 25];
    let xPos = margin + 2;
    
    headers.forEach((header, index) => {
      doc.text(header, xPos, currentY + 4);
      xPos += colWidths[index];
    });
    
    currentY += 10;

    // Table rows
    doc.setTextColor(28, 28, 28);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);

    donations.forEach((donation, index) => {
      // Check if we need a new page
      if (currentY > pageHeight - 30) {
        doc.addPage();
        currentY = margin;
      }

      xPos = margin + 2;

      // Donor info
      const donorName = `${donation.firstName} ${donation.lastName}`;
      const isBanned = donation.isBanned || false;
      
      // Name
      doc.text(donorName.length > 25 ? donorName.substring(0, 22) + '...' : donorName, xPos, currentY);
      
      // Email
      doc.setFontSize(7);
      doc.setTextColor(107, 114, 128);
      doc.text(donation.email.length > 25 ? donation.email.substring(0, 22) + '...' : donation.email, xPos, currentY + 4);
      
      doc.setTextColor(28, 28, 28);
      doc.setFontSize(8);
      xPos += colWidths[0];

      // Type
      const type = donation.category === 'cash' ? 'Cash' : 'Non-Cash';
      doc.text(type, xPos, currentY);
      xPos += colWidths[1];

      // Amount/Items
      const amountItems = donation.category === 'cash' 
        ? `LKR ${donation.amount?.toLocaleString() || 'N/A'}`
        : `${donation.items?.length || 0} items`;
      doc.text(amountItems, xPos, currentY);
      xPos += colWidths[2];

      // Date
      const date = new Date(donation.submittedAt).toLocaleDateString();
      doc.text(date, xPos, currentY);
      xPos += colWidths[3];

      // Status with color
      const status = donation.status.charAt(0).toUpperCase() + donation.status.slice(1);
      if (donation.status === 'accepted') {
        doc.setTextColor(22, 101, 52); // Green
      } else if (donation.status === 'pending') {
        doc.setTextColor(161, 98, 7); // Yellow
      } else {
        doc.setTextColor(185, 28, 28); // Red
      }
      doc.setFont('helvetica', 'bold');
      doc.text(status, xPos, currentY);
      doc.setFont('helvetica', 'normal');
      
      // Add "BANNED" badge below status if donor is banned
      if (isBanned) {
        doc.setFillColor(220, 38, 38); // Red background
        doc.roundedRect(xPos, currentY + 1, 18, 4, 0.5, 0.5, 'F');
        doc.setTextColor(255, 255, 255); // White text
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6);
        doc.text('BANNED', xPos + 1, currentY + 4);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
      }
      
      doc.setTextColor(28, 28, 28);

      currentY += 8;

      // Separator line every 3 rows
      if ((index + 1) % 3 === 0) {
        doc.setDrawColor(229, 231, 235);
        doc.line(margin, currentY, pageWidth - margin, currentY);
        currentY += 3;
      }
    });

    // ========== FOOTER ON ALL PAGES ==========
    const totalPages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      
      // Footer line
      doc.setDrawColor(109, 152, 134);
      doc.setLineWidth(0.5);
      doc.line(margin, pageHeight - 15, pageWidth - margin, pageHeight - 15);
      
      // Footer content
      doc.setTextColor(109, 152, 134);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.text('City Pet Animal Hospital - Donations Management System', margin, pageHeight - 10);
      doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 10, { align: 'right' });
      doc.text(`Generated by: ${generatedBy}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
    }

    // Save the PDF
    const filename = `donations-report-with-charts-${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(filename);
    
    return true;
  } catch (error) {
    console.error('Error generating donations PDF with charts:', error);
    throw error;
  }
}

/**
 * Helper function to calculate statistics needed for the PDF
 * @param {Array} donations - Array of donation objects
 * @returns {Object} - Statistics object
 */
export function calculateDonationStatistics(donations) {
  const stats = {
    total: donations.length,
    pending: donations.filter(d => d.status === 'pending').length,
    accepted: donations.filter(d => d.status === 'accepted').length,
    rejected: donations.filter(d => d.status === 'rejected').length,
    cash: donations.filter(d => d.category === 'cash').length,
    nonCash: donations.filter(d => d.category === 'non-cash').length,
    bannedDonors: donations.filter(d => d.isBanned === true).length,
    totalCashAmount: donations
      .filter(d => d.category === 'cash' && d.status === 'accepted')
      .reduce((sum, d) => sum + (d.amount || 0), 0),
    monthlyDonations: []
  };

  // Calculate monthly trends for last 6 months
  const now = new Date();
  const monthlyData = {};
  
  for (let i = 5; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const monthName = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    
    monthlyData[monthKey] = {
      month: monthName,
      count: 0,
      amount: 0
    };
  }

  donations.forEach(donation => {
    const donationDate = new Date(donation.submittedAt);
    const monthKey = `${donationDate.getFullYear()}-${String(donationDate.getMonth() + 1).padStart(2, '0')}`;
    
    if (monthlyData[monthKey]) {
      monthlyData[monthKey].count++;
      if (donation.category === 'cash' && donation.status === 'accepted') {
        monthlyData[monthKey].amount += donation.amount || 0;
      }
    }
  });

  stats.monthlyDonations = Object.values(monthlyData);

  return stats;
}

