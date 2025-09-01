import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, ObjectId } from '@/lib/mongodb';
import { validatePetData, transformPetForDatabase } from '@/lib/pet-schema';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

// GET all pets
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const type = searchParams.get('type');
    const adminOnly = searchParams.get('adminOnly') === 'true';

    const { pets } = await connectToDatabase();
    
    let query = {};
    
    // If not admin request, only show available pets
    if (!adminOnly) {
      query.status = 'Available';
    } else {
      // Admin filters
      if (status && status !== 'all') {
        query.status = status;
      }
      if (type && type !== 'all') {
        query.type = type;
      }
    }

    const petList = await pets.find(query).sort({ createdAt: -1 }).toArray();
    
    return NextResponse.json({
      success: true,
      data: petList
    });
  } catch (error) {
    console.error('Error fetching pets:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch pets' },
      { status: 500 }
    );
  }
}

// POST create new pet
export async function POST(request) {
  try {
    // Check if user is admin
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'superAdmin') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const petData = await request.json();
    
    // Validate pet data
    const validation = validatePetData(petData);
    if (!validation.isValid) {
      return NextResponse.json(
        { success: false, error: 'Validation failed', details: validation.errors },
        { status: 400 }
      );
    }

    const { pets } = await connectToDatabase();
    
    // Transform and insert pet data
    const transformedPet = transformPetForDatabase(petData);
    const result = await pets.insertOne(transformedPet);
    
    // Get the created pet
    const newPet = await pets.findOne({ _id: result.insertedId });
    
    return NextResponse.json({
      success: true,
      data: newPet,
      message: 'Pet created successfully'
    });
  } catch (error) {
    console.error('Error creating pet:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create pet' },
      { status: 500 }
    );
  }
}

// PUT update multiple pets (bulk operations)
export async function PUT(request) {
  try {
    // Check if user is admin
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'superAdmin') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { petIds, updates } = await request.json();
    
    if (!Array.isArray(petIds) || petIds.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Pet IDs array is required' },
        { status: 400 }
      );
    }

    const { pets } = await connectToDatabase();
    
    // Convert string IDs to ObjectIds
    const objectIds = petIds.map(id => new ObjectId(id));
    
    // Update pets
    const result = await pets.updateMany(
      { _id: { $in: objectIds } },
      { 
        $set: { 
          ...updates,
          updatedAt: new Date()
        }
      }
    );
    
    return NextResponse.json({
      success: true,
      data: { 
        modifiedCount: result.modifiedCount,
        matchedCount: result.matchedCount 
      },
      message: `Updated ${result.modifiedCount} pets successfully`
    });
  } catch (error) {
    console.error('Error updating pets:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update pets' },
      { status: 500 }
    );
  }
}

// DELETE multiple pets
export async function DELETE(request) {
  try {
    // Check if user is admin
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'superAdmin') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { petIds } = await request.json();
    
    if (!Array.isArray(petIds) || petIds.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Pet IDs array is required' },
        { status: 400 }
      );
    }

    const { pets } = await connectToDatabase();
    
    // Convert string IDs to ObjectIds
    const objectIds = petIds.map(id => new ObjectId(id));
    
    // Delete pets
    const result = await pets.deleteMany({ _id: { $in: objectIds } });
    
    return NextResponse.json({
      success: true,
      data: { deletedCount: result.deletedCount },
      message: `Deleted ${result.deletedCount} pets successfully`
    });
  } catch (error) {
    console.error('Error deleting pets:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete pets' },
      { status: 500 }
    );
  }
}
