import { NextResponse } from 'next/server';
import { connectToDatabase, ObjectId } from '@/lib/mongodb';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';

// GET - Get specific adoption application
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid application ID' },
        { status: 400 }
      );
    }

    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Connect to database
    const { adoptionApplications } = await connectToDatabase();
    
    // Get application with pet and user details
    const application = await adoptionApplications.aggregate([
      { $match: { _id: new ObjectId(id) } },
      {
        $lookup: {
          from: 'pets',
          localField: 'petId',
          foreignField: '_id',
          as: 'pet'
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'user'
        }
      }
    ]).toArray();

    if (application.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Application not found' },
        { status: 404 }
      );
    }

    // Check if user can access this application (admin or owner)
    if (session.user.role !== 'superAdmin' && session.user.id !== application[0].userId.toString()) {
      return NextResponse.json(
        { success: false, error: 'Access denied' },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      data: application[0]
    });
  } catch (error) {
    console.error('Error fetching adoption application:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update adoption application status (admin only)
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid application ID' },
        { status: 400 }
      );
    }

    // Check if user is admin
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'superAdmin') {
      return NextResponse.json(
        { success: false, error: 'Admin access required' },
        { status: 403 }
      );
    }

    const updateData = await request.json();
    const { status, notes } = updateData;

    // Validate status
    const validStatuses = ['pending', 'under_review', 'approved', 'rejected', 'adopted'];
    if (status && !validStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, error: 'Invalid status' },
        { status: 400 }
      );
    }

    // Connect to database
    const { adoptionApplications } = await connectToDatabase();
    
    // Build update object
    const update = {
      updatedAt: new Date()
    };
    if (status) update.status = status;
    if (notes) update.notes = notes;
    if (status) update.statusUpdatedAt = new Date();
    if (status) update.statusUpdatedBy = session.user.id;

    // Update application
    const result = await adoptionApplications.updateOne(
      { _id: new ObjectId(id) },
      { $set: update }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'Application not found' },
        { status: 404 }
      );
    }

    // Get updated application with pet and user details
    const updatedApplication = await adoptionApplications.aggregate([
      { $match: { _id: new ObjectId(id) } },
      {
        $lookup: {
          from: 'pets',
          localField: 'petId',
          foreignField: '_id',
          as: 'pet'
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'user'
        }
      }
    ]).toArray();

    return NextResponse.json({
      success: true,
      data: updatedApplication[0],
      message: 'Application updated successfully'
    });
  } catch (error) {
    console.error('Error updating adoption application:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE - Delete adoption application (admin only)
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid application ID' },
        { status: 400 }
      );
    }

    // Check if user is admin
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'superAdmin') {
      return NextResponse.json(
        { success: false, error: 'Admin access required' },
        { status: 403 }
      );
    }

    // Connect to database
    const { adoptionApplications } = await connectToDatabase();
    
    // Delete application
    const result = await adoptionApplications.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'Application not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Application deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting adoption application:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
