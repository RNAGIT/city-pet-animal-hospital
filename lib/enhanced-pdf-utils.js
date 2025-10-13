import jsPDF from 'jspdf';

// Color scheme for charts
const CHART_COLORS = {
  primary: '#6D9886',
  secondary: '#5a8070',
  accent: '#FFB344',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
  neutral: '#6B7280'
};

const STATUS_COLORS = {
  'Available': CHART_COLORS.success,
  'Pending': CHART_COLORS.warning,
  'Adopted': CHART_COLORS.info,
  'Medical Hold': CHART_COLORS.error
};

// Chart configuration
const chartConfig = {
  status: {
    label: "Status Distribution",
    color: CHART_COLORS.primary
  },
  type: {
    label: "Pet Types",
    color: CHART_COLORS.secondary
  },
  age: {
    label: "Age Groups",
    color: CHART_COLORS.accent
  },
  fee: {
    label: "Adoption Fees",
    color: CHART_COLORS.info
  }
};

// Helper function to create pie chart using canvas
const createPieChart = (data, width = 200, height = 150) => {
  try {
    // Check if we're in a browser environment
    if (typeof document === 'undefined') {
      console.warn('Canvas not available in server environment, skipping chart generation');
      return null;
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 20;
    
    // Calculate total value
    const total = data.reduce((sum, item) => sum + item.value, 0);
    
    if (total === 0) return null;
    
    // Draw pie slices
    let currentAngle = 0;
    data.forEach((item, index) => {
      const sliceAngle = (item.value / total) * 2 * Math.PI;
      
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
      ctx.closePath();
      ctx.fillStyle = item.color || CHART_COLORS.primary;
      ctx.fill();
      
      // Draw label
      const labelAngle = currentAngle + sliceAngle / 2;
      const labelX = centerX + Math.cos(labelAngle) * (radius * 0.7);
      const labelY = centerY + Math.sin(labelAngle) * (radius * 0.7);
      
      ctx.fillStyle = '#333';
      ctx.font = '10px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.name, labelX, labelY);
      
      currentAngle += sliceAngle;
    });
    
    return canvas.toDataURL('image/png');
  } catch (error) {
    console.error('Error creating pie chart:', error);
    return null;
  }
};

// Helper function to create bar chart using canvas
const createBarChart = (data, width = 200, height = 150) => {
  try {
    // Check if we're in a browser environment
    if (typeof document === 'undefined') {
      console.warn('Canvas not available in server environment, skipping chart generation');
      return null;
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    
    const padding = 40;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;
    const barWidth = chartWidth / data.length;
    const maxValue = Math.max(...data.map(item => item.value));
    
    if (maxValue === 0) return null;
    
    // Draw bars
    data.forEach((item, index) => {
      const barHeight = (item.value / maxValue) * chartHeight;
      const x = padding + index * barWidth;
      const y = height - padding - barHeight;
      
      ctx.fillStyle = CHART_COLORS.primary;
      ctx.fillRect(x, y, barWidth - 2, barHeight);
      
      // Draw value label
      ctx.fillStyle = '#333';
      ctx.font = '8px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(item.value.toString(), x + barWidth / 2, y - 5);
      
      // Draw name label
      ctx.fillText(item.name, x + barWidth / 2, height - 5);
    });
    
    return canvas.toDataURL('image/png');
  } catch (error) {
    console.error('Error creating bar chart:', error);
    return null;
  }
};

// Helper function to create horizontal bar chart
const createHorizontalBarChart = (data, width = 200, height = 150) => {
  try {
    // Check if we're in a browser environment
    if (typeof document === 'undefined') {
      console.warn('Canvas not available in server environment, skipping chart generation');
      return null;
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    
    const padding = 60;
    const chartWidth = width - padding;
    const chartHeight = height - 20;
    const barHeight = chartHeight / data.length;
    const maxValue = Math.max(...data.map(item => item.value));
    
    if (maxValue === 0) return null;
    
    // Draw bars
    data.forEach((item, index) => {
      const barWidth = (item.value / maxValue) * chartWidth;
      const x = padding;
      const y = 10 + index * barHeight;
      
      ctx.fillStyle = CHART_COLORS.primary;
      ctx.fillRect(x, y, barWidth, barHeight - 2);
      
      // Draw value label
      ctx.fillStyle = '#333';
      ctx.font = '8px Arial';
      ctx.textAlign = 'left';
      ctx.fillText(item.value.toString(), x + barWidth + 5, y + barHeight / 2 + 3);
      
      // Draw name label
      ctx.textAlign = 'right';
      ctx.fillText(item.name, x - 5, y + barHeight / 2 + 3);
    });
    
    return canvas.toDataURL('image/png');
  } catch (error) {
    console.error('Error creating horizontal bar chart:', error);
    return null;
  }
};

// Generate pet statistics data
const generatePetStatistics = (petsData) => {
  const stats = {
    total: petsData.length,
    statusDistribution: {},
    typeDistribution: {},
    ageGroups: {},
    feeRanges: {},
    genderDistribution: {},
    specialNeeds: 0,
    averageAge: 0,
    averageFee: 0
  };

  let totalAge = 0;
  let totalFee = 0;

  petsData.forEach(pet => {
    // Status distribution
    stats.statusDistribution[pet.status] = (stats.statusDistribution[pet.status] || 0) + 1;
    
    // Type distribution
    stats.typeDistribution[pet.type] = (stats.typeDistribution[pet.type] || 0) + 1;
    
    // Age groups
    const ageGroup = pet.age < 1 ? 'Puppy/Kitten' : 
                    pet.age < 3 ? 'Young' : 
                    pet.age < 7 ? 'Adult' : 'Senior';
    stats.ageGroups[ageGroup] = (stats.ageGroups[ageGroup] || 0) + 1;
    
    // Fee ranges
    const fee = pet.adoptionFee || 0;
    const feeRange = fee === 0 ? 'Free' :
                    fee < 1000 ? 'Under LKR 1,000' :
                    fee < 5000 ? 'LKR 1,000-5,000' :
                    fee < 10000 ? 'LKR 5,000-10,000' : 'Over LKR 10,000';
    stats.feeRanges[feeRange] = (stats.feeRanges[feeRange] || 0) + 1;
    
    // Gender distribution
    stats.genderDistribution[pet.gender] = (stats.genderDistribution[pet.gender] || 0) + 1;
    
    // Special needs
    if (pet.specialNeeds) stats.specialNeeds++;
    
    // Averages
    totalAge += pet.age;
    totalFee += fee;
  });

  stats.averageAge = stats.total > 0 ? (totalAge / stats.total).toFixed(1) : 0;
  stats.averageFee = stats.total > 0 ? (totalFee / stats.total).toFixed(0) : 0;

  return stats;
};

// Create chart data for different visualizations
const createChartData = (stats) => {
  return {
    statusPie: Object.entries(stats.statusDistribution).map(([name, value]) => ({
      name,
      value,
      color: STATUS_COLORS[name] || CHART_COLORS.neutral
    })),
    typeBar: Object.entries(stats.typeDistribution).map(([name, value]) => ({
      name,
      value
    })),
    ageBar: Object.entries(stats.ageGroups).map(([name, value]) => ({
      name,
      value
    })),
    feeBar: Object.entries(stats.feeRanges).map(([name, value]) => ({
      name,
      value
    })),
    genderPie: Object.entries(stats.genderDistribution).map(([name, value]) => ({
      name,
      value,
      color: name === 'Male' ? CHART_COLORS.info : CHART_COLORS.accent
    }))
  };
};

// Enhanced PDF generation with charts
export async function generateEnhancedPetReport(petsData, filename = 'enhanced_pets_report.pdf') {
  try {
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 20;
    let currentY = margin;

    // Generate statistics
    const stats = generatePetStatistics(petsData);
    const chartData = createChartData(stats);

    // Header with clinic branding
    pdf.setFillColor(109, 152, 134); // #6D9886
    pdf.rect(0, 0, pageWidth, 50, 'F');
    
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(24);
    pdf.setFont('helvetica', 'bold');
    pdf.text('City Pet Animal Hospital', pageWidth / 2, 20, { align: 'center' });
    
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Professional Pet Management Report', pageWidth / 2, 30, { align: 'center' });
    
    pdf.setFontSize(10);
    pdf.text(`Generated on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`, pageWidth / 2, 40, { align: 'center' });

    currentY = 60;

    // Executive Summary
    pdf.setTextColor(28, 28, 28); // #1C1C1C
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Executive Summary', margin, currentY);
    currentY += 15;

    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    const summaryText = [
      `Total Pets in System: ${stats.total}`,
      `Average Age: ${stats.averageAge} years`,
      `Average Adoption Fee: LKR ${parseInt(stats.averageFee).toLocaleString()}`,
      `Pets with Special Needs: ${stats.specialNeeds} (${((stats.specialNeeds / stats.total) * 100).toFixed(1)}%)`,
      `Most Common Type: ${Object.entries(stats.typeDistribution).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A'}`,
      `Most Common Status: ${Object.entries(stats.statusDistribution).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A'}`
    ];

    summaryText.forEach(line => {
      pdf.text(`• ${line}`, margin + 5, currentY);
      currentY += 6;
    });

    currentY += 10;

    // Generate and add visual charts using text and shapes
    try {
      // Status Distribution Chart
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Pet Status Distribution', margin, currentY);
      currentY += 8;
      
      // Create visual bar representation
      const maxStatusValue = Math.max(...chartData.statusPie.map(item => item.value));
      chartData.statusPie.forEach(item => {
        const barWidth = (item.value / maxStatusValue) * 100;
        const percentage = ((item.value / stats.total) * 100).toFixed(1);
        
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`${item.name}: ${item.value} (${percentage}%)`, margin, currentY);
        
        // Draw simple bar representation
        pdf.setFillColor(STATUS_COLORS[item.name] || CHART_COLORS.primary);
        pdf.rect(margin + 80, currentY - 3, barWidth, 4, 'F');
        
        currentY += 6;
      });
      currentY += 10;

      // Type Distribution Chart
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Pet Types Distribution', margin, currentY);
      currentY += 8;
      
      chartData.typeBar.forEach(item => {
        const barWidth = (item.value / maxStatusValue) * 100;
        const percentage = ((item.value / stats.total) * 100).toFixed(1);
        
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`${item.name}: ${item.value} (${percentage}%)`, margin, currentY);
        
        // Draw simple bar representation
        pdf.setFillColor(CHART_COLORS.secondary);
        pdf.rect(margin + 80, currentY - 3, barWidth, 4, 'F');
        
        currentY += 6;
      });
      currentY += 10;

      // Check if we need a new page
      if (currentY > pageHeight - 100) {
        pdf.addPage();
        currentY = margin;
      }

      // Age Groups Chart
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Age Groups Distribution', margin, currentY);
      currentY += 8;
      
      chartData.ageBar.forEach(item => {
        const barWidth = (item.value / maxStatusValue) * 100;
        const percentage = ((item.value / stats.total) * 100).toFixed(1);
        
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`${item.name}: ${item.value} (${percentage}%)`, margin, currentY);
        
        // Draw simple bar representation
        pdf.setFillColor(CHART_COLORS.accent);
        pdf.rect(margin + 80, currentY - 3, barWidth, 4, 'F');
        
        currentY += 6;
      });
      currentY += 10;

      // Gender Distribution Chart
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Gender Distribution', margin, currentY);
      currentY += 8;
      
      chartData.genderPie.forEach(item => {
        const barWidth = (item.value / maxStatusValue) * 100;
        const percentage = ((item.value / stats.total) * 100).toFixed(1);
        
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`${item.name}: ${item.value} (${percentage}%)`, margin, currentY);
        
        // Draw simple bar representation
        pdf.setFillColor(item.name === 'Male' ? CHART_COLORS.info : CHART_COLORS.accent);
        pdf.rect(margin + 80, currentY - 3, barWidth, 4, 'F');
        
        currentY += 6;
      });
      currentY += 10;

      // Fee Ranges Chart
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Adoption Fee Ranges', margin, currentY);
      currentY += 8;
      
      chartData.feeBar.forEach(item => {
        const barWidth = (item.value / maxStatusValue) * 100;
        const percentage = ((item.value / stats.total) * 100).toFixed(1);
        
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`${item.name}: ${item.value} (${percentage}%)`, margin, currentY);
        
        // Draw simple bar representation
        pdf.setFillColor(CHART_COLORS.info);
        pdf.rect(margin + 80, currentY - 3, barWidth, 4, 'F');
        
        currentY += 6;
      });
      currentY += 10;

    } catch (chartError) {
      console.warn('Chart generation failed, continuing without charts:', chartError);
      // Continue without charts if there's an error
    }

    // Check if we need a new page for detailed data
    if (currentY > pageHeight - 50) {
      pdf.addPage();
      currentY = margin;
    }

    // Detailed Statistics Table
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Detailed Statistics', margin, currentY);
    currentY += 15;

    // Status breakdown table
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Status Breakdown:', margin, currentY);
    currentY += 8;

    Object.entries(stats.statusDistribution).forEach(([status, count]) => {
      const percentage = ((count / stats.total) * 100).toFixed(1);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`${status}: ${count} (${percentage}%)`, margin + 10, currentY);
      currentY += 6;
    });

    currentY += 10;

    // Type breakdown table
    pdf.setFont('helvetica', 'bold');
    pdf.text('Type Breakdown:', margin, currentY);
    currentY += 8;

    Object.entries(stats.typeDistribution).forEach(([type, count]) => {
      const percentage = ((count / stats.total) * 100).toFixed(1);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`${type}: ${count} (${percentage}%)`, margin + 10, currentY);
      currentY += 6;
    });

    currentY += 10;

    // Age groups breakdown
    pdf.setFont('helvetica', 'bold');
    pdf.text('Age Groups:', margin, currentY);
    currentY += 8;

    Object.entries(stats.ageGroups).forEach(([group, count]) => {
      const percentage = ((count / stats.total) * 100).toFixed(1);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`${group}: ${count} (${percentage}%)`, margin + 10, currentY);
      currentY += 6;
    });

    // Check if we need a new page for pet details
    if (currentY > pageHeight - 100) {
      pdf.addPage();
      currentY = margin;
    }

    // Individual Pet Details
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Individual Pet Records', margin, currentY);
    currentY += 15;

    petsData.forEach((pet, index) => {
      // Check if we need a new page
      if (currentY > pageHeight - 60) {
        pdf.addPage();
        currentY = margin;
      }

      // Pet header
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`${index + 1}. ${pet.name}`, margin, currentY);
      
      // Status badge
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'normal');
      pdf.setFillColor(STATUS_COLORS[pet.status] || CHART_COLORS.neutral);
      pdf.rect(pageWidth - 30, currentY - 5, 25, 8, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.text(pet.status, pageWidth - 28, currentY + 1);
      pdf.setTextColor(28, 28, 28);

      currentY += 10;

      // Basic info in two columns
      pdf.setFontSize(9);
      const leftColumn = [
        `Type: ${pet.type}`,
        `Breed: ${pet.breed}`,
        `Age: ${pet.age} years`,
        `Gender: ${pet.gender}`
      ];

      const rightColumn = [
        `Size: ${pet.size || 'Not specified'}`,
        `Color: ${pet.color || 'Not specified'}`,
        `Fee: LKR ${(pet.adoptionFee || 0).toLocaleString()}`,
        `Special Needs: ${pet.specialNeeds ? 'Yes' : 'No'}`
      ];

      leftColumn.forEach((line, i) => {
        pdf.text(line, margin, currentY);
        if (rightColumn[i]) {
          pdf.text(rightColumn[i], margin + 90, currentY);
        }
        currentY += 5;
      });

      // Medical info if available
      const medicalInfo = [];
      if (pet.vaccinations) medicalInfo.push(`Vaccinations: ${pet.vaccinations}`);
      if (pet.medicalConditions) medicalInfo.push(`Conditions: ${pet.medicalConditions}`);
      if (pet.medications) medicalInfo.push(`Medications: ${pet.medications}`);
      if (pet.medicalInfo) medicalInfo.push(`Notes: ${pet.medicalInfo}`);

      if (medicalInfo.length > 0) {
        currentY += 3;
        pdf.setFont('helvetica', 'bold');
        pdf.text('Medical Information:', margin, currentY);
        currentY += 5;
        pdf.setFont('helvetica', 'normal');
        medicalInfo.forEach(info => {
          const truncated = info.length > 80 ? info.substring(0, 80) + '...' : info;
          pdf.text(`• ${truncated}`, margin + 5, currentY);
          currentY += 4;
        });
      }

      currentY += 8;

      // Separator line
      pdf.setDrawColor(200, 200, 200);
      pdf.line(margin, currentY, pageWidth - margin, currentY);
      currentY += 5;
    });

    // Footer
    const totalPages = pdf.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      pdf.setPage(i);
      
      // Footer line
      pdf.setDrawColor(109, 152, 134);
      pdf.setLineWidth(0.5);
      pdf.line(15, pageHeight - 15, pageWidth - 15, pageHeight - 15);
      
      // Footer content
      pdf.setTextColor(109, 152, 134);
      pdf.setFontSize(8);
      pdf.text('City Pet Animal Hospital - Pet Management System', 15, pageHeight - 10);
      pdf.text(`Page ${i} of ${totalPages}`, pageWidth - 15, pageHeight - 10, { align: 'right' });
      pdf.text('Confidential Document', pageWidth / 2, pageHeight - 10, { align: 'center' });
    }

    // Save the PDF
    pdf.save(filename);
    
    return { success: true };
  } catch (error) {
    console.error('Enhanced PDF generation error:', error);
    return { success: false, error: error.message };
  }
}

// Fallback to basic PDF if enhanced version fails
export function generateBasicPetReport(petsData, filename = 'pets_report.pdf') {
  try {
    const pdf = new jsPDF();
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 20;
    let currentY = margin;

    // Header
    pdf.setFillColor(109, 152, 134);
    pdf.rect(0, 0, pageWidth, 40, 'F');
    
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text('City Pet Animal Hospital', pageWidth / 2, 15, { align: 'center' });
    
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Pet Management Report', pageWidth / 2, 25, { align: 'center' });
    
    pdf.setFontSize(10);
    pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, pageWidth / 2, 35, { align: 'center' });

    currentY = 50;

    // Summary
    pdf.setTextColor(28, 28, 28);
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`Total Pets: ${petsData.length}`, margin, currentY);
    currentY += 20;

    // Pet details
    petsData.forEach((pet, index) => {
      if (currentY > pageHeight - 80) {
        pdf.addPage();
        currentY = 20;
      }

      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`${index + 1}. ${pet.name}`, margin, currentY);
      
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Status: ${pet.status}`, margin + 80, currentY);
      currentY += 8;

      pdf.text(`Type: ${pet.type} | Breed: ${pet.breed}`, margin, currentY);
      pdf.text(`Age: ${pet.age} years | Gender: ${pet.gender}`, margin + 100, currentY);
      currentY += 8;

      pdf.text(`Adoption Fee: LKR ${(pet.adoptionFee || 0).toLocaleString()}`, margin, currentY);
      currentY += 15;

      pdf.setDrawColor(200, 200, 200);
      pdf.line(margin, currentY, pageWidth - margin, currentY);
      currentY += 5;
    });

    pdf.save(filename);
    return { success: true };
  } catch (error) {
    console.error('Basic PDF generation error:', error);
    return { success: false, error: error.message };
  }
}
