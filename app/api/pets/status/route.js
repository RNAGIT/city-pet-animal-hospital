import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';
import { petStatuses } from '@/lib/pet-schema';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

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

    const { petIds, status } = await request.json();

    // Validate input
    if (!petIds || !Array.isArray(petIds) || petIds.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Pet IDs are required' },
        { status: 400 }
      );
    }

    if (!status || !petStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, error: 'Valid status is required' },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();

    // Convert string IDs to ObjectIds
    const objectIds = petIds.map(id => new ObjectId(id));

    // Update pets with new status
    const result = await db.collection('pets').updateMany(
      { _id: { $in: objectIds } },
      { 
        $set: { 
          status: status,
          updatedAt: new Date()
        }
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'No pets found with provided IDs' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Updated ${result.modifiedCount} pet(s) to ${status} status`,
      modifiedCount: result.modifiedCount,
      matchedCount: result.matchedCount
    });

  } catch (error) {
    console.error('Error updating pet status:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update pet status' },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    // Check if user is admin
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'superAdmin') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { petId, status } = await request.json();

    // Validate input
    if (!petId) {
      return NextResponse.json(
        { success: false, error: 'Pet ID is required' },
        { status: 400 }
      );
    }

    if (!status || !petStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, error: 'Valid status is required' },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();

    // Update single pet status
    const result = await db.collection('pets').updateOne(
      { _id: new ObjectId(petId) },
      { 
        $set: { 
          status: status,
          updatedAt: new Date()
        }
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'Pet not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Pet status updated to ${status}`,
      modifiedCount: result.modifiedCount
    });

  } catch (error) {
    console.error('Error updating pet status:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update pet status' },
      { status: 500 }
    );
  }
}
