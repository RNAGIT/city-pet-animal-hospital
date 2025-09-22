import { NextResponse } from 'next/server';
import { connectToDatabase, ObjectId } from '@/lib/mongodb';
import { validatePetData, transformPetForDatabase } from '@/lib/pet-schema';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import connectToMongoose from '@/lib/mongoose';
import MedicalHistory from '@/lib/models/MedicalHistory';

// Helper function to create medical history entry
async function createMedicalHistoryEntry(petId, petName, oldData, newData, session) {
  try {
    await connectToMongoose();
    
    const medicalFields = [
      'vaccinations', 'medicalConditions', 'medications', 
      'lastVetVisit', 'veterinarian', 'medicalInfo'
    ];
    
    const changes = [];
    
    // Check for changes in medical fields
    medicalFields.forEach(field => {
      if (oldData[field] !== newData[field] && newData[field]) {
        changes.push({
          field,
          oldValue: oldData[field] || '',
          newValue: newData[field]
        });
      }
    });
    
    // Only create history entry if there are medical changes
    if (changes.length > 0) {
      const recordType = determineRecordType(changes);
      const title = generateRecordTitle(recordType, changes);
      const description = generateRecordDescription(changes);
      
      const medicalRecord = new MedicalHistory({
        petId,
        petName,
        recordType,
        title,
        description,
        veterinarian: newData.veterinarian || 'System Update',
        clinic: 'City Pet Animal Hospital',
        date: new Date(),
        status: 'completed',
        priority: 'medium',
        notes: `Medical information updated via pet management system`,
        createdBy: session.user.id,
        createdByName: session.user.name || 'System',
        createdByEmail: session.user.email || 'system@citypet.com'
      });
      
      await medicalRecord.save();
      console.log(`Created medical history entry for pet ${petName}: ${title}`);
    }
  } catch (error) {
    console.error('Error creating medical history entry:', error);
    // Don't throw error to avoid breaking pet update
  }
}

// Helper function to determine record type based on changes
function determineRecordType(changes) {
  const changeFields = changes.map(c => c.field);
  
  if (changeFields.includes('vaccinations')) return 'vaccination';
  if (changeFields.includes('medications')) return 'medication';
  if (changeFields.includes('medicalConditions')) return 'diagnosis';
  if (changeFields.includes('lastVetVisit')) return 'checkup';
  return 'other';
}

// Helper function to generate record title
function generateRecordTitle(recordType, changes) {
  const changeFields = changes.map(c => c.field);
  
  if (changeFields.includes('vaccinations')) return 'Vaccination Records Updated';
  if (changeFields.includes('medications')) return 'Medication Information Updated';
  if (changeFields.includes('medicalConditions')) return 'Medical Conditions Updated';
  if (changeFields.includes('lastVetVisit')) return 'Veterinary Visit Information Updated';
  return 'Medical Information Updated';
}

// Helper function to generate record description
function generateRecordDescription(changes) {
  return changes.map(change => {
    return `${change.field}: ${change.oldValue || 'None'} → ${change.newValue}`;
  }).join('\n');
}

// GET single pet
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid pet ID' },
        { status: 400 }
      );
    }

    const { pets } = await connectToDatabase();
    const pet = await pets.findOne({ _id: new ObjectId(id) });
    
    if (!pet) {
      return NextResponse.json(
        { success: false, error: 'Pet not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: pet
    });
  } catch (error) {
    console.error('Error fetching pet:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch pet' },
      { status: 500 }
    );
  }
}

// PUT update single pet
export async function PUT(request, { params }) {
  try {
    // Check if user is admin
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'superAdmin') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await params;
    
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid pet ID' },
        { status: 400 }
      );
    }

    const petData = await request.json();
    
    // Debug logging
    console.log('Pet update request data:', petData);
    
    // Get existing pet to merge with updates
    const { pets } = await connectToDatabase();
    const existingPet = await pets.findOne({ _id: new ObjectId(id) });
    
    if (!existingPet) {
      return NextResponse.json(
        { success: false, error: 'Pet not found' },
        { status: 404 }
      );
    }
    
    // Merge existing pet data with updates
    const mergedPetData = { ...existingPet, ...petData };
    
    // Debug logging
    console.log('Merged pet data:', mergedPetData);
    
    // Validate merged pet data (use partial update validation)
    const validation = validatePetData(mergedPetData, true);
    if (!validation.isValid) {
      console.log('Validation errors:', validation.errors);
      return NextResponse.json(
        { success: false, error: 'Validation failed', details: validation.errors },
        { status: 400 }
      );
    }

    // Transform pet data
    const transformedPet = transformPetForDatabase(mergedPetData);
    
    // Update pet
    const result = await pets.updateOne(
      { _id: new ObjectId(id) },
      { $set: transformedPet }
    );
    
    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'Pet not found' },
        { status: 404 }
      );
    }
    
    // Create medical history entry if medical information was updated
    await createMedicalHistoryEntry(
      id, 
      existingPet.name, 
      existingPet, 
      transformedPet, 
      session
    );
    
    // Get updated pet
    const updatedPet = await pets.findOne({ _id: new ObjectId(id) });
    
    return NextResponse.json({
      success: true,
      data: updatedPet,
      message: 'Pet updated successfully'
    });
  } catch (error) {
    console.error('Error updating pet:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update pet' },
      { status: 500 }
    );
  }
}

// DELETE single pet
export async function DELETE(request, { params }) {
  try {
    // Check if user is admin
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'superAdmin') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await params;
    
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid pet ID' },
        { status: 400 }
      );
    }

    const { pets } = await connectToDatabase();
    
    // Delete pet
    const result = await pets.deleteOne({ _id: new ObjectId(id) });
    
    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'Pet not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      message: 'Pet deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting pet:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete pet' },
      { status: 500 }
    );
  }
}
