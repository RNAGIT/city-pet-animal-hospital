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

// Import enhanced PDF utilities
import { generateEnhancedPetReport, generateBasicPetReport } from './enhanced-pdf-utils';

// Export pets data to PDF with enhanced charts and professional formatting
export async function exportToPDF(petsData, filename = 'pets_export.pdf') {
  try {
    // Try enhanced PDF generation first
    const result = await generateEnhancedPetReport(petsData, filename);
    
    if (result.success) {
      return result;
    } else {
      console.warn('Enhanced PDF generation failed, falling back to basic PDF:', result.error);
      // Fallback to basic PDF generation
      return generateBasicPetReport(petsData, filename);
    }
  } catch (error) {
    console.error('PDF export error:', error);
    // Fallback to basic PDF generation
    return generateBasicPetReport(petsData, filename);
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
      await exportToPDF(result.data, result.filename);
    }
    
    return { success: true, count: result.count };
  } catch (error) {
    console.error('Download export error:', error);
    return { success: false, error: error.message };
  }
}
