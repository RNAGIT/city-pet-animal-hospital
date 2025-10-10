import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';
import connectToMongoose from '@/lib/mongoose';
import StreetPet from '@/lib/models/StreetPet';
import { ObjectId } from 'mongodb';

// GET - Get single street dog by ID
export async function GET(request, { params }) {
  try {
    await connectToMongoose();

    const { id } = await params;
    
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'Invalid street dog ID' },
        { status: 400 }
      );
    }

    const streetPet = await StreetPet.findById(id);

    if (!streetPet) {
      return NextResponse.json(
        { error: 'Street dog listing not found' },
        { status: 404 }
      );
    }

    // Increment views
    streetPet.views += 1;
    await streetPet.save();

    return NextResponse.json({
      success: true,
      streetPet,
      streetDog: streetPet // backwards compatibility
    });

  } catch (error) {
    console.error('Get street dog error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve street dog', details: error.message },
      { status: 500 }
    );
  }
}

// PUT - Update street dog listing
export async function PUT(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    await connectToMongoose();

    const { id } = await params;
    
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'Invalid street dog ID' },
        { status: 400 }
      );
    }

    const streetPet = await StreetPet.findById(id);

    if (!streetPet) {
      return NextResponse.json(
        { error: 'Street dog listing not found' },
        { status: 404 }
      );
    }

    // Check if user owns this listing or is admin
    const isOwner = streetPet.postedBy.userId.toString() === session.user.id;
    const isAdmin = session.user.role === 'admin' || session.user.role === 'superAdmin';
    
    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { error: 'You can only edit your own listings' },
        { status: 403 }
      );
    }

    const body = await request.json();

    // Update fields
    const allowedUpdates = ['petName', 'dogName', 'petType', 'breed', 'age', 'gender', 'size', 'color', 'description', 
                           'location', 'specialNeeds', 'status'];
    
    allowedUpdates.forEach(field => {
      if (body[field] !== undefined) {
        streetPet[field] = body[field];
      }
    });

    // Update contact info if provided
    if (body.contactName) streetPet.postedBy.name = body.contactName;
    if (body.contactEmail) streetPet.postedBy.email = body.contactEmail;
    if (body.contactPhone) streetPet.postedBy.phone = body.contactPhone;

    // If marking as adopted, set adoptedAt
    if (body.status === 'Adopted' && streetPet.status !== 'Adopted') {
      streetPet.adoptedAt = new Date();
    }

    await streetPet.save();

    return NextResponse.json({
      success: true,
      message: 'Street pet listing updated successfully',
      streetPet,
      streetDog: streetPet // backwards compatibility
    });

  } catch (error) {
    console.error('Update street dog error:', error);
    return NextResponse.json(
      { error: 'Failed to update street dog listing', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE - Delete street dog listing
export async function DELETE(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    await connectToMongoose();

    const { id } = await params;
    
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'Invalid street dog ID' },
        { status: 400 }
      );
    }

    const streetPet = await StreetPet.findById(id);

    if (!streetPet) {
      return NextResponse.json(
        { error: 'Street dog listing not found' },
        { status: 404 }
      );
    }

    // Check if user owns this listing or is admin
    const isOwner = streetPet.postedBy.userId.toString() === session.user.id;
    const isAdmin = session.user.role === 'admin' || session.user.role === 'superAdmin';

    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { error: 'You can only delete your own listings' },
        { status: 403 }
      );
    }

    // Delete images from Cloudinary if any
    if (streetPet.images && streetPet.images.length > 0) {
      try {
        const { deleteFile } = await import('@/lib/cloudinary');
        for (const image of streetPet.images) {
          if (image.cloudinaryPublicId) {
            await deleteFile(image.cloudinaryPublicId);
          }
        }
      } catch (error) {
        console.error('Error deleting images:', error);
        // Continue with deletion even if image deletion fails
      }
    }

    await StreetPet.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: 'Street dog listing deleted successfully'
    });

  } catch (error) {
    console.error('Delete street dog error:', error);
    return NextResponse.json(
      { error: 'Failed to delete street dog listing', details: error.message },
      { status: 500 }
    );
  }
}

