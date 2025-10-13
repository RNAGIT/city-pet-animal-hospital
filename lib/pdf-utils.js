import jsPDF from 'jspdf';

// Function to convert image URL to base64
const imageUrlToBase64 = async (url) => {
  try {
    // Handle placeholder images
    if (url.includes('placeholder.svg')) {
      return null;
    }

    const response = await fetch(url);
    const blob = await response.blob();
    
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error('Error converting image to base64:', error);
    return null;
  }
};

// Function to load image and get dimensions
const loadImage = (base64Data) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = base64Data;
  });
};

export const generatePetProfilePDF = async (pet) => {
  try {
    const pdf = new jsPDF();
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 20;
    let currentY = margin;

    // Colors
    const primaryColor = [109, 152, 134]; // #6D9886
    const textColor = [28, 28, 28]; // #1C1C1C
    const grayColor = [102, 102, 102]; // #666666

    // Header with Hospital Name
    pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.rect(0, 0, pageWidth, 40, 'F');
    
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(24);
    pdf.setFont('helvetica', 'bold');
    pdf.text('City Pet Animal Hospital', margin, 25);
    
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Pet Adoption Profile', margin, 35);
    
    currentY = 55;

    // Pet Name and Status
    pdf.setTextColor(textColor[0], textColor[1], textColor[2]);
    pdf.setFontSize(28);
    pdf.setFont('helvetica', 'bold');
    pdf.text(pet.name, margin, currentY);
    
    // Add status badge if needed
    if (pet.status && pet.status !== 'Available') {
      pdf.setFontSize(10);
      pdf.setTextColor(255, 255, 255);
      pdf.setFillColor(255, 179, 68); // Orange for status
      pdf.roundedRect(pageWidth - 80, currentY - 15, 60, 15, 3, 3, 'F');
      pdf.text(pet.status, pageWidth - 75, currentY - 7);
    }
    
    currentY += 20;

    // Main Image
    let imageBase64 = null;
    if (pet.images && pet.images.length > 0) {
      imageBase64 = await imageUrlToBase64(pet.images[0]);
      if (imageBase64) {
        try {
          const img = await loadImage(imageBase64);
          const maxImageWidth = 100;
          const maxImageHeight = 80;
          
          // Calculate scaled dimensions
          const aspectRatio = img.width / img.height;
          let imageWidth = maxImageWidth;
          let imageHeight = maxImageWidth / aspectRatio;
          
          if (imageHeight > maxImageHeight) {
            imageHeight = maxImageHeight;
            imageWidth = maxImageHeight * aspectRatio;
          }
          
          pdf.addImage(imageBase64, 'JPEG', margin, currentY, imageWidth, imageHeight);
          
          // Basic Info next to image
          const infoX = margin + imageWidth + 15;
          const infoStartY = currentY + 10;
          
          pdf.setTextColor(textColor[0], textColor[1], textColor[2]);
          pdf.setFontSize(14);
          pdf.setFont('helvetica', 'bold');
          pdf.text('Basic Information', infoX, infoStartY);
          
          pdf.setFontSize(11);
          pdf.setFont('helvetica', 'normal');
          let infoY = infoStartY + 8;
          
          const basicInfo = [
            ['Type:', pet.type],
            ['Breed:', pet.breed],
            ['Age:', `${pet.age} year${pet.age !== 1 ? 's' : ''}`],
            ['Gender:', pet.gender],
            ['Size:', pet.size],
            ['Color:', pet.color || 'Not specified'],
            ['Energy Level:', pet.energyLevel || 'Not specified']
          ];
          
          basicInfo.forEach(([label, value]) => {
            pdf.setFont('helvetica', 'bold');
            pdf.text(label, infoX, infoY);
            pdf.setFont('helvetica', 'normal');
            pdf.text(value, infoX + 25, infoY);
            infoY += 8;
          });
          
          currentY += Math.max(imageHeight, infoY - infoStartY) + 20;
        } catch (imgError) {
          console.error('Error adding image to PDF:', imgError);
          currentY += 20;
        }
      } else {
        currentY += 20;
      }
    } else {
      currentY += 20;
    }

    // Adoption Fee Box
    pdf.setFillColor(249, 247, 244); // Light background
    pdf.rect(margin, currentY, pageWidth - 2 * margin, 25, 'F');
    
    pdf.setTextColor(textColor[0], textColor[1], textColor[2]);
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Adoption Fee', margin + 10, currentY + 10);
    
    pdf.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`LKR ${pet.adoptionFee?.toLocaleString() || 'Contact for details'}`, margin + 10, currentY + 20);
    
    currentY += 35;

    // Characteristics
    if (pet.goodWithKids || pet.goodWithPets || pet.houseTrained || pet.specialNeeds) {
      pdf.setTextColor(textColor[0], textColor[1], textColor[2]);
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Characteristics', margin, currentY);
      currentY += 12;
      
      const characteristics = [];
      if (pet.goodWithKids) characteristics.push('Good with Kids');
      if (pet.goodWithPets) characteristics.push('Good with Other Pets');
      if (pet.houseTrained) characteristics.push('House Trained');
      if (pet.specialNeeds) characteristics.push('Special Needs');
      
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'normal');
      
      let charX = margin;
      characteristics.forEach((char, index) => {
        const textWidth = pdf.getTextWidth(char);
        const badgeWidth = textWidth + 8;
        
        // Check if badge fits on current line
        if (charX + badgeWidth > pageWidth - margin) {
          charX = margin;
          currentY += 15;
        }
        
        // Draw badge
        const color = pet.specialNeeds && char === 'Special Needs' ? [255, 179, 68] : primaryColor;
        pdf.setFillColor(color[0], color[1], color[2]);
        pdf.roundedRect(charX, currentY - 8, badgeWidth, 12, 2, 2, 'F');
        
        pdf.setTextColor(255, 255, 255);
        pdf.text(char, charX + 4, currentY - 2);
        
        charX += badgeWidth + 5;
      });
      
      currentY += 20;
    }

    // Pet Story
    if (pet.story) {
      pdf.setTextColor(textColor[0], textColor[1], textColor[2]);
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`About ${pet.name}`, margin, currentY);
      currentY += 12;
      
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'normal');
      
      const storyLines = pdf.splitTextToSize(pet.story, pageWidth - 2 * margin);
      storyLines.forEach((line) => {
        if (currentY > pageHeight - 30) {
          pdf.addPage();
          currentY = margin;
        }
        pdf.text(line, margin, currentY);
        currentY += 6;
      });
      
      currentY += 10;
    }

    // Temperament
    if (pet.temperament) {
      if (currentY > pageHeight - 40) {
        pdf.addPage();
        currentY = margin;
      }
      
      pdf.setTextColor(textColor[0], textColor[1], textColor[2]);
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Temperament', margin, currentY);
      currentY += 12;
      
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'normal');
      const tempLines = pdf.splitTextToSize(pet.temperament, pageWidth - 2 * margin);
      tempLines.forEach((line) => {
        pdf.text(line, margin, currentY);
        currentY += 6;
      });
      
      currentY += 10;
    }

    // Medical Information
    const hasMedicalInfo = pet.medicalInfo || pet.vaccinations || pet.medicalConditions || pet.medications || pet.veterinarian || pet.lastVetVisit;
    if (hasMedicalInfo) {
      if (currentY > pageHeight - 60) {
        pdf.addPage();
        currentY = margin;
      }
      
      pdf.setTextColor(textColor[0], textColor[1], textColor[2]);
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Medical Information', margin, currentY);
      currentY += 12;
      
      // Medical Summary Box
      pdf.setFillColor(249, 247, 244); // Light background
      pdf.rect(margin, currentY, pageWidth - 2 * margin, 25, 'F');
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
      
      let summaryText = 'Medical Status: ';
      const medicalItems = [];
      if (pet.vaccinations) medicalItems.push('Vaccinated');
      if (pet.medicalConditions) medicalItems.push('Has Medical Conditions');
      if (pet.medications) medicalItems.push('On Medication');
      if (pet.lastVetVisit) medicalItems.push('Recent Vet Visit');
      
      if (medicalItems.length > 0) {
        summaryText += medicalItems.join(', ');
      } else {
        summaryText += 'Basic medical information available';
      }
      
      // Split long summary text to prevent overflow
      const summaryLines = pdf.splitTextToSize(summaryText, pageWidth - 2 * margin - 10);
      summaryLines.forEach((line, index) => {
        pdf.text(line, margin + 5, currentY + 8 + (index * 6));
      });
      
      pdf.text('See detailed information below', margin + 5, currentY + 18);
      
      currentY += 35;
      
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'normal');
      
      // Vaccinations
      if (pet.vaccinations) {
        pdf.setFont('helvetica', 'bold');
        pdf.text('Vaccinations:', margin, currentY);
        pdf.setFont('helvetica', 'normal');
        const vacLines = pdf.splitTextToSize(pet.vaccinations, pageWidth - 2 * margin - 50);
        vacLines.forEach((line) => {
          pdf.text(line, margin + 50, currentY);
          currentY += 6;
        });
        currentY += 10;
      }
      
      // Medical Conditions
      if (pet.medicalConditions) {
        pdf.setFont('helvetica', 'bold');
        pdf.text('Medical Conditions:', margin, currentY);
        pdf.setFont('helvetica', 'normal');
        const condLines = pdf.splitTextToSize(pet.medicalConditions, pageWidth - 2 * margin - 50);
        condLines.forEach((line) => {
          pdf.text(line, margin + 50, currentY);
          currentY += 6;
        });
        currentY += 10;
      }
      
      // Medications
      if (pet.medications) {
        pdf.setFont('helvetica', 'bold');
        pdf.text('Current Medications:', margin, currentY);
        pdf.setFont('helvetica', 'normal');
        const medLines = pdf.splitTextToSize(pet.medications, pageWidth - 2 * margin - 50);
        medLines.forEach((line) => {
          pdf.text(line, margin + 50, currentY);
          currentY += 6;
        });
        currentY += 10;
      }
      
      // Last Vet Visit and Veterinarian
      if (pet.lastVetVisit || pet.veterinarian) {
        if (pet.lastVetVisit) {
          pdf.setFont('helvetica', 'bold');
          pdf.text('Last Vet Visit:', margin, currentY);
          pdf.setFont('helvetica', 'normal');
          pdf.text(new Date(pet.lastVetVisit).toLocaleDateString(), margin + 50, currentY);
          currentY += 10;
        }
        if (pet.veterinarian) {
          pdf.setFont('helvetica', 'bold');
          pdf.text('Veterinarian:', margin, currentY);
          pdf.setFont('helvetica', 'normal');
          pdf.text(pet.veterinarian, margin + 50, currentY);
          currentY += 10;
        }
      }
      
      // Additional Medical Notes
      if (pet.medicalInfo) {
        pdf.setFont('helvetica', 'bold');
        pdf.text('Additional Medical Notes:', margin, currentY);
        pdf.setFont('helvetica', 'normal');
        const medLines = pdf.splitTextToSize(pet.medicalInfo, pageWidth - 2 * margin - 50);
        medLines.forEach((line) => {
          pdf.text(line, margin + 50, currentY);
          currentY += 6;
        });
        currentY += 10;
      }
      
      currentY += 10;
    } else {
      // No medical information available
      if (currentY > pageHeight - 40) {
        pdf.addPage();
        currentY = margin;
      }
      
      pdf.setTextColor(textColor[0], textColor[1], textColor[2]);
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Medical Information', margin, currentY);
      currentY += 12;
      
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
      pdf.text('No medical information available at this time.', margin, currentY);
      currentY += 20;
    }

    // Footer
    const footerY = pageHeight - 30;
    pdf.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.line(margin, footerY, pageWidth - margin, footerY);
    
    pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text('City Pet Animal Hospital', margin, footerY + 8);
    pdf.text('No. 133/2E, High level Road, Kottawa, Sri Lanka', margin, footerY + 15);
    pdf.text('Phone: 0777901213 | Emergency: 0718314202', margin, footerY + 22);
    
    pdf.setTextColor(textColor[0], textColor[1], textColor[2]);
    pdf.text(`Generated on ${new Date().toLocaleDateString()}`, pageWidth - 80, footerY + 8);

    // Additional images on new page if available
    if (pet.images && pet.images.length > 1) {
      pdf.addPage();
      currentY = margin;
      
      pdf.setTextColor(textColor[0], textColor[1], textColor[2]);
      pdf.setFontSize(18);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`${pet.name} - Additional Photos`, margin, currentY);
      currentY += 20;
      
      const additionalImages = pet.images.slice(1);
      let imagesPerRow = 2;
      let imageSize = (pageWidth - 2 * margin - 10) / imagesPerRow;
      
      for (let i = 0; i < additionalImages.length; i++) {
        const imageUrl = additionalImages[i];
        const imageBase64Additional = await imageUrlToBase64(imageUrl);
        
        if (imageBase64Additional) {
          try {
            const col = i % imagesPerRow;
            const row = Math.floor(i / imagesPerRow);
            
            const x = margin + col * (imageSize + 10);
            const y = currentY + row * (imageSize + 10);
            
            // Check if we need a new page
            if (y + imageSize > pageHeight - 20) {
              pdf.addPage();
              currentY = margin;
              const newY = currentY + Math.floor(i / imagesPerRow) * (imageSize + 10);
              pdf.addImage(imageBase64Additional, 'JPEG', x, newY, imageSize, imageSize * 0.8);
            } else {
              pdf.addImage(imageBase64Additional, 'JPEG', x, y, imageSize, imageSize * 0.8);
            }
          } catch (error) {
            console.error('Error adding additional image:', error);
          }
        }
      }
    }

    // Generate filename
    const fileName = `${pet.name.replace(/[^a-z0-9]/gi, '_')}_Profile.pdf`;
    
    // Save the PDF
    pdf.save(fileName);
    
    return { success: true, fileName };
  } catch (error) {
    console.error('Error generating PDF:', error);
    return { success: false, error: error.message };
  }
};

// Generate adoption records PDF
export const generateAdoptionRecordsPDF = async (applications) => {
  try {
    const pdf = new jsPDF();
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 20;
    let currentY = margin;

    // Colors
    const primaryColor = [109, 152, 134]; // #6D9886
    const textColor = [28, 28, 28]; // #1C1C1C
    const grayColor = [102, 102, 102]; // #666666

    // Header
    pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.rect(0, 0, pageWidth, 40, 'F');
    
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(24);
    pdf.setFont('helvetica', 'bold');
    pdf.text('City Pet Animal Hospital', margin, 25);
    
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Adoption Records Report', margin, 35);
    
    currentY = 55;

    // Report summary
    pdf.setTextColor(textColor[0], textColor[1], textColor[2]);
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Adoption Applications Summary', margin, currentY);
    currentY += 15;

    // Summary statistics
    const totalApplications = applications.length;
    const statusCounts = applications.reduce((acc, app) => {
      acc[app.status] = (acc[app.status] || 0) + 1;
      return acc;
    }, {});

    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Total Applications: ${totalApplications}`, margin, currentY);
    currentY += 8;
    pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, margin, currentY);
    currentY += 8;
    pdf.text(`Generated at: ${new Date().toLocaleTimeString()}`, margin, currentY);
    currentY += 15;

    // Status breakdown
    pdf.setFont('helvetica', 'bold');
    pdf.text('Status Breakdown:', margin, currentY);
    currentY += 8;
    pdf.setFont('helvetica', 'normal');
    
    const statusLabels = {
      'pending': 'Pending',
      'under_review': 'Under Review',
      'approved': 'Approved',
      'rejected': 'Rejected',
      'adopted': 'Adopted'
    };

    Object.entries(statusCounts).forEach(([status, count]) => {
      const label = statusLabels[status] || status;
      pdf.text(`• ${label}: ${count}`, margin + 10, currentY);
      currentY += 6;
    });

    currentY += 15;

    // Applications list
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Application Details', margin, currentY);
    currentY += 15;

    applications.forEach((application, index) => {
      // Check if we need a new page
      if (currentY > pageHeight - 100) {
        pdf.addPage();
        currentY = margin;
      }

      // Application header
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`${index + 1}. ${application.firstName} ${application.lastName}`, margin, currentY);
      
      // Status badge
      const statusColor = getStatusColor(application.status);
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`[${application.status.replace('_', ' ').toUpperCase()}]`, margin + 120, currentY);
      
      currentY += 8;

      // Basic information
      pdf.setFontSize(10);
      pdf.text(`Email: ${application.email}`, margin, currentY);
      pdf.text(`Phone: ${application.phone}`, margin + 100, currentY);
      currentY += 6;

      pdf.text(`Age: ${application.age}`, margin, currentY);
      pdf.text(`Occupation: ${application.occupation}`, margin + 50, currentY);
      pdf.text(`Submitted: ${new Date(application.submittedAt).toLocaleDateString()}`, margin + 100, currentY);
      currentY += 6;

      // Pet information
      if (application.pet && application.pet[0]) {
        const pet = application.pet[0];
        pdf.text(`Pet: ${pet.name} (${pet.breed}, ${pet.age} years, ${pet.gender})`, margin, currentY);
        currentY += 6;
      }

      // Housing information
      pdf.text(`Housing: ${application.housingType} (${application.ownRent})`, margin, currentY);
      pdf.text(`Has Yard: ${application.hasYard}`, margin + 100, currentY);
      currentY += 6;

      // Pet experience
      const petExperience = application.hadPetsNow === 'yes-current' ? 'Currently has pets' : 
                           application.hadPetsNow === 'yes-past' ? 'Had pets in the past' : 'First pet';
      pdf.text(`Pet Experience: ${petExperience}`, margin, currentY);
      pdf.text(`Hours Alone: ${application.hoursAlone} hrs/day`, margin + 100, currentY);
      currentY += 6;

      // Why adopt this pet (truncated)
      if (application.whyAdopt) {
        const maxLength = 80;
        const whyAdopt = application.whyAdopt.length > maxLength 
          ? application.whyAdopt.substring(0, maxLength) + '...'
          : application.whyAdopt;
        pdf.text(`Reason: ${whyAdopt}`, margin, currentY, { maxWidth: 170 });
        currentY += 8;
      }

      // Exercise plan (truncated)
      if (application.exercisePlan) {
        const maxLength = 80;
        const exercisePlan = application.exercisePlan.length > maxLength 
          ? application.exercisePlan.substring(0, maxLength) + '...'
          : application.exercisePlan;
        pdf.text(`Exercise Plan: ${exercisePlan}`, margin, currentY, { maxWidth: 170 });
        currentY += 8;
      }

      // Notes (if any)
      if (application.notes) {
        const maxLength = 80;
        const notes = application.notes.length > maxLength 
          ? application.notes.substring(0, maxLength) + '...'
          : application.notes;
        pdf.text(`Notes: ${notes}`, margin, currentY, { maxWidth: 170 });
        currentY += 8;
      }

      currentY += 10;

      // Add separator line
      pdf.setDrawColor(200, 200, 200);
      pdf.line(margin, currentY - 5, pageWidth - margin, currentY - 5);
      currentY += 5;
    });

    // Footer
    const footerY = pageHeight - 30;
    pdf.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.line(margin, footerY, pageWidth - margin, footerY);
    
    pdf.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text('City Pet Animal Hospital', margin, footerY + 8);
    pdf.text('No. 133/2E, High level Road, Kottawa, Sri Lanka', margin, footerY + 15);
    pdf.text('Phone: 0777901213 | Emergency: 0718314202', margin, footerY + 22);
    
    pdf.setTextColor(textColor[0], textColor[1], textColor[2]);
    pdf.text(`Report generated on ${new Date().toLocaleDateString()}`, pageWidth - 80, footerY + 8);

    // Generate filename
    const fileName = `Adoption_Records_${new Date().toISOString().split('T')[0]}.pdf`;
    
    // Save the PDF
    pdf.save(fileName);
    
    return { success: true, fileName };
  } catch (error) {
    console.error('Error generating adoption records PDF:', error);
    return { success: false, error: error.message };
  }
};

// Helper function to get status color
const getStatusColor = (status) => {
  switch (status) {
    case 'pending':
      return 'YELLOW';
    case 'under_review':
      return 'BLUE';
    case 'approved':
      return 'GREEN';
    case 'rejected':
      return 'RED';
    case 'adopted':
      return 'PURPLE';
    default:
      return 'GRAY';
  }
};

// Share functionality
export const sharePetProfile = async (pet) => {
  try {
    const currentUrl = window.location.origin;
    const petUrl = `${currentUrl}/pets?pet=${pet.id || pet._id}`;
    
    const shareData = {
      title: `Meet ${pet.name} - Available for Adoption`,
      text: `${pet.name} is a ${pet.age} year old ${pet.breed} looking for a loving home! ${pet.story?.substring(0, 100)}...`,
      url: petUrl
    };

    // Check if native sharing is supported
    if (navigator.share && navigator.canShare(shareData)) {
      await navigator.share(shareData);
      return { success: true, method: 'native' };
    } else {
      // Fallback to copying to clipboard
      await navigator.clipboard.writeText(petUrl);
      return { success: true, method: 'clipboard', url: petUrl };
    }
  } catch (error) {
    console.error('Error sharing pet profile:', error);
    return { success: false, error: error.message };
  }
};
