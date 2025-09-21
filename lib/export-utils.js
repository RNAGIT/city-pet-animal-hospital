"use client";
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';

// Export pets data to Excel
export function exportToExcel(petsData, filename = 'pets_export.xlsx') {
  try {
    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(petsData);

    // Set column widths
    const colWidths = [
      { wch: 25 }, // Pet ID
      { wch: 15 }, // Name
      { wch: 10 }, // Type
      { wch: 20 }, // Breed
      { wch: 5 },  // Age
      { wch: 10 }, // Gender
      { wch: 12 }, // Size
      { wch: 15 }, // Color
      { wch: 15 }, // Status
      { wch: 12 }, // Adoption Fee
      { wch: 15 }, // Good with Kids
      { wch: 15 }, // Good with Pets
      { wch: 15 }, // House Trained
      { wch: 15 }, // Special Needs
      { wch: 12 }, // Energy Level
      { wch: 25 }, // Temperament
      { wch: 30 }, // Medical Info
      { wch: 50 }, // Story
      { wch: 12 }, // Date Added
      { wch: 12 }  // Last Updated
    ];
    ws['!cols'] = colWidths;

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Pets');

    // Save file
    XLSX.writeFile(wb, filename);
    
    return { success: true };
  } catch (error) {
    console.error('Excel export error:', error);
    return { success: false, error: error.message };
  }
}

// Export pets data to PDF
export function exportToPDF(petsData, filename = 'pets_export.pdf') {
  try {
    const pdf = new jsPDF();
    
    // Set title
    pdf.setFontSize(20);
    pdf.text('Pet Management Report', 20, 20);
    
    // Add generation date
    pdf.setFontSize(12);
    pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 35);
    pdf.text(`Total Pets: ${petsData.length}`, 20, 45);
    
    let yPosition = 60;
    const pageHeight = pdf.internal.pageSize.height;
    const margin = 20;
    
    petsData.forEach((pet, index) => {
      // Check if we need a new page
      if (yPosition > pageHeight - 80) {
        pdf.addPage();
        yPosition = 20;
      }
      
      // Pet header
      pdf.setFontSize(14);
      pdf.setFont(undefined, 'bold');
      pdf.text(`${index + 1}. ${pet.name}`, margin, yPosition);
      
      // Status badge simulation
      pdf.setFontSize(10);
      pdf.setFont(undefined, 'normal');
      pdf.text(`[${pet.status}]`, margin + 80, yPosition);
      
      yPosition += 10;
      
      // Basic info
      pdf.setFontSize(10);
      pdf.text(`Type: ${pet.type}`, margin, yPosition);
      pdf.text(`Breed: ${pet.breed}`, margin + 60, yPosition);
      yPosition += 8;
      
      pdf.text(`Age: ${pet.age} years`, margin, yPosition);
      pdf.text(`Gender: ${pet.gender}`, margin + 60, yPosition);
      pdf.text(`Size: ${pet.size}`, margin + 120, yPosition);
      yPosition += 8;
      
      pdf.text(`Color: ${pet.color || 'Not specified'}`, margin, yPosition);
      pdf.text(`Fee: LKR ${pet.adoptionFee?.toLocaleString()}`, margin + 100, yPosition);
      yPosition += 8;
      
      // Characteristics
      const characteristics = [];
      if (pet.goodWithKids) characteristics.push('Good with Kids');
      if (pet.goodWithPets) characteristics.push('Good with Pets');
      if (pet.houseTrained) characteristics.push('House Trained');
      if (pet.specialNeeds) characteristics.push('Special Needs');
      
      if (characteristics.length > 0) {
        pdf.text(`Traits: ${characteristics.join(', ')}`, margin, yPosition);
        yPosition += 8;
      }
      
      // Story (truncated if too long)
      if (pet.story) {
        const maxStoryLength = 150;
        const story = pet.story.length > maxStoryLength 
          ? pet.story.substring(0, maxStoryLength) + '...'
          : pet.story;
        
        pdf.text(`Story: ${story}`, margin, yPosition, { maxWidth: 170 });
        yPosition += 15;
      }
      
      // Medical information section
      const hasMedicalInfo = pet.medicalInfo || pet.vaccinations || pet.medicalConditions || pet.medications || pet.veterinarian;
      if (hasMedicalInfo) {
        pdf.setFontSize(10);
        pdf.setFont(undefined, 'bold');
        pdf.text('Medical Information:', margin, yPosition);
        yPosition += 8;
        pdf.setFont(undefined, 'normal');
        
        if (pet.vaccinations) {
          const maxLength = 80;
          const vaccinations = pet.vaccinations.length > maxLength
            ? pet.vaccinations.substring(0, maxLength) + '...'
            : pet.vaccinations;
          pdf.text(`Vaccinations: ${vaccinations}`, margin + 5, yPosition, { maxWidth: 165 });
          yPosition += 8;
        }
        
        if (pet.medicalConditions) {
          const maxLength = 80;
          const conditions = pet.medicalConditions.length > maxLength
            ? pet.medicalConditions.substring(0, maxLength) + '...'
            : pet.medicalConditions;
          pdf.text(`Conditions: ${conditions}`, margin + 5, yPosition, { maxWidth: 165 });
          yPosition += 8;
        }
        
        if (pet.medications) {
          const maxLength = 80;
          const medications = pet.medications.length > maxLength
            ? pet.medications.substring(0, maxLength) + '...'
            : pet.medications;
          pdf.text(`Medications: ${medications}`, margin + 5, yPosition, { maxWidth: 165 });
          yPosition += 8;
        }
        
        if (pet.lastVetVisit) {
          pdf.text(`Last Vet Visit: ${new Date(pet.lastVetVisit).toLocaleDateString()}`, margin + 5, yPosition);
          yPosition += 8;
        }
        
        if (pet.veterinarian) {
          pdf.text(`Veterinarian: ${pet.veterinarian}`, margin + 5, yPosition, { maxWidth: 165 });
          yPosition += 8;
        }
        
        if (pet.medicalInfo) {
          const maxLength = 80;
          const medical = pet.medicalInfo.length > maxLength
            ? pet.medicalInfo.substring(0, maxLength) + '...'
            : pet.medicalInfo;
          pdf.text(`Notes: ${medical}`, margin + 5, yPosition, { maxWidth: 165 });
          yPosition += 8;
        }
        
        yPosition += 5;
      }
      
      // Dates
      pdf.text(`Added: ${pet.dateAdded}`, margin, yPosition);
      if (pet.lastUpdated) {
        pdf.text(`Updated: ${pet.lastUpdated}`, margin + 80, yPosition);
      }
      
      yPosition += 20;
      
      // Add separator line
      pdf.line(margin, yPosition - 5, 190, yPosition - 5);
      yPosition += 5;
    });
    
    // Save PDF
    pdf.save(filename);
    
    return { success: true };
  } catch (error) {
    console.error('PDF export error:', error);
    return { success: false, error: error.message };
  }
}

// Download file from API endpoint
export async function downloadExport(format, filters = {}, selectedPetIds = []) {
  try {
    const params = new URLSearchParams({
      format,
      ...filters
    });
    
    if (selectedPetIds.length > 0) {
      params.set('petIds', selectedPetIds.join(','));
    }
    
    const response = await fetch(`/api/pets/export?${params}`);
    const result = await response.json();
    
    if (!result.success) {
      throw new Error(result.error);
    }
    
    if (format === 'excel') {
      exportToExcel(result.data, result.filename);
    } else if (format === 'pdf') {
      exportToPDF(result.data, result.filename);
    }
    
    return { success: true, count: result.count };
  } catch (error) {
    console.error('Download export error:', error);
    return { success: false, error: error.message };
  }
}
