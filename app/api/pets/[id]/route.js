import { NextResponse } from 'next/server';
import { connectToDatabase, ObjectId } from '@/lib/mongodb';
import { validatePetData, transformPetForDatabase } from '@/lib/pet-schema';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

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
