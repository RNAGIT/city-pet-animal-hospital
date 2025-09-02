import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';
import connectToMongoose from '@/lib/mongoose';
import Donation from '@/lib/models/Donation';
import User from '@/lib/models/User'; // Import User model to register it
import { deleteDonationFile } from '@/lib/cloudinary';
import mongoose from 'mongoose';

// GET - Get single donation by ID (temporarily allowing authenticated users)
export async function GET(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }
    // Temporarily disabled admin check
    // if (session.user.role !== 'admin') {
    //   return NextResponse.json(
    //     { error: 'Admin access required' },
    //     { status: 403 }
    //   );
    // }

    await connectToMongoose();

    const { id } = await params;

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'Invalid donation ID' },
        { status: 400 }
      );
    }

    const donation = await Donation.findById(id)
      .populate('reviewedBy', 'name email');

    if (!donation) {
      return NextResponse.json(
        { error: 'Donation not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      donation
    });

  } catch (error) {
    console.error('Get donation error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve donation', details: error.message },
      { status: 500 }
    );
  }
}

// PATCH - Update donation status, category, or admin notes (admin only)
export async function PATCH(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !['admin', 'superAdmin'].includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    await connectToMongoose();

    const { id } = await params;
    const updateData = await request.json();

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'Invalid donation ID' },
        { status: 400 }
      );
    }

    // Find the donation
    const donation = await Donation.findById(id);
    if (!donation) {
      return NextResponse.json(
        { error: 'Donation not found' },
        { status: 404 }
      );
    }

    // Prepare allowed update fields
    const allowedUpdates = {};

    // Status update
    if (updateData.status) {
      if (!['pending', 'accepted', 'rejected'].includes(updateData.status)) {
        return NextResponse.json(
          { error: 'Invalid status value' },
          { status: 400 }
        );
      }
      allowedUpdates.status = updateData.status;
      
      // Set review information when status changes
      if (updateData.status !== 'pending') {
        allowedUpdates.reviewedBy = session.user.id;
        allowedUpdates.reviewedAt = new Date();
      }
    }

    // Category update (rare, but allowed)
    if (updateData.category) {
      if (!['cash', 'non-cash'].includes(updateData.category)) {
        return NextResponse.json(
          { error: 'Invalid category value' },
          { status: 400 }
        );
      }
      allowedUpdates.category = updateData.category;
    }

    // Admin notes update
    if (updateData.adminNotes !== undefined) {
      allowedUpdates.adminNotes = updateData.adminNotes;
    }

    // Update the donation
    const updatedDonation = await Donation.findByIdAndUpdate(
      id,
      { $set: allowedUpdates },
      { new: true, runValidators: true }
    ).populate('reviewedBy', 'name email');

    return NextResponse.json({
      success: true,
      message: 'Donation updated successfully',
      donation: updatedDonation
    });

  } catch (error) {
    console.error('Update donation error:', error);
    return NextResponse.json(
      { error: 'Failed to update donation', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE - Delete donation (admin only)
export async function DELETE(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !['admin', 'superAdmin'].includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    await connectToMongoose();

    const { id } = await params;

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'Invalid donation ID' },
        { status: 400 }
      );
    }

    // Find the donation first to get file references
    const donation = await Donation.findById(id);
    if (!donation) {
      return NextResponse.json(
        { error: 'Donation not found' },
        { status: 404 }
      );
    }

    // Delete associated files from Cloudinary
    if (donation.paymentSlips && donation.paymentSlips.length > 0) {
      const deletePromises = donation.paymentSlips.map(slip => 
        deleteDonationFile(slip.cloudinaryPublicId)
      );
      
      try {
        await Promise.all(deletePromises);
      } catch (fileDeleteError) {
        console.error('Error deleting files from Cloudinary:', fileDeleteError);
        // Continue with donation deletion even if file deletion fails
      }
    }

    // Delete the donation from database
    await Donation.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: 'Donation deleted successfully'
    });

  } catch (error) {
    console.error('Delete donation error:', error);
    return NextResponse.json(
      { error: 'Failed to delete donation', details: error.message },
      { status: 500 }
    );
  }
}

// PUT - Replace entire donation (not recommended, but included for completeness)
export async function PUT(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !['admin', 'superAdmin'].includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { error: 'Full donation replacement not allowed. Use PATCH for updates.' },
      { status: 405 }
    );

  } catch (error) {
    console.error('PUT donation error:', error);
    return NextResponse.json(
      { error: 'Method not implemented', details: error.message },
      { status: 500 }
    );
  }
}
