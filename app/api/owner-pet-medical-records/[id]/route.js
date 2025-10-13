import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';
import dbConnect from '@/lib/mongoose';
import OwnerPet from '@/lib/models/OwnerPet';
import OwnerPetMedicalRecord from '@/lib/models/OwnerPetMedicalRecord';
import mongoose from 'mongoose';

// GET - Get specific medical record by ID
export async function GET(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await dbConnect();

    const { id } = params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'Invalid record ID' },
        { status: 400 }
      );
    }

    const record = await OwnerPetMedicalRecord.findById(id).lean();

    if (!record) {
      return NextResponse.json(
        { error: 'Medical record not found' },
        { status: 404 }
      );
    }

    const isAdmin = ['admin', 'superAdmin'].includes(session.user.role);
    const isOwner = record.ownerId.toString() === session.user.id;

    if (!isAdmin && !isOwner) {
      return NextResponse.json(
        { error: 'Forbidden - You can only view your own pet records' },
        { status: 403 }
      );
    }

    // Hide private notes from non-admin users
    if (!isAdmin) {
      delete record.privateNotes;
    }

    // Get pet details
    const pet = await OwnerPet.findById(record.ownerPetId).lean();

    return NextResponse.json({
      success: true,
      record: {
        ...record,
        petDetails: pet
      }
    });
  } catch (error) {
    console.error('Error fetching medical record:', error);
    return NextResponse.json(
      { error: 'Failed to fetch medical record', details: error.message },
      { status: 500 }
    );
  }
}

// PUT - Update medical record
export async function PUT(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await dbConnect();

    const { id } = params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'Invalid record ID' },
        { status: 400 }
      );
    }

    const record = await OwnerPetMedicalRecord.findById(id);

    if (!record) {
      return NextResponse.json(
        { error: 'Medical record not found' },
        { status: 404 }
      );
    }

    const isAdmin = ['admin', 'superAdmin'].includes(session.user.role);

    // Only admins can update medical records (as per requirements)
    if (!isAdmin) {
      return NextResponse.json(
        { error: 'Forbidden - Only administrators can update medical records' },
        { status: 403 }
      );
    }

    const body = await req.json();
    
    // Store changes for history
    const changes = [];
    
    // Update all provided fields
    Object.keys(body).forEach(key => {
      if (body[key] !== undefined && key !== 'id' && key !== '_id') {
        if (JSON.stringify(record[key]) !== JSON.stringify(body[key])) {
          changes.push(`${key}: ${JSON.stringify(record[key])} -> ${JSON.stringify(body[key])}`);
          record[key] = body[key];
        }
      }
    });

    // Update tracking information
    record.lastUpdatedBy = {
      userId: session.user.id,
      userName: session.user.name,
      userEmail: session.user.email,
      userRole: session.user.role,
      updatedAt: new Date()
    };

    // Add to update history
    if (changes.length > 0) {
      record.updateHistory.push({
        updatedBy: {
          userId: session.user.id,
          userName: session.user.name,
          userRole: session.user.role
        },
        updatedAt: new Date(),
        changes: changes.join('; ')
      });
    }

    await record.save();

    // If vaccination record updated, update pet's vaccination dates
    if (record.recordType === 'Vaccination' && body.vaccination?.nextDueDate) {
      const pet = await OwnerPet.findById(record.ownerPetId);
      if (pet) {
        pet.lastVaccinationDate = record.recordDate;
        pet.nextVaccinationDue = body.vaccination.nextDueDate;
        await pet.save();
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Medical record updated successfully',
      record
    });
  } catch (error) {
    console.error('Error updating medical record:', error);
    return NextResponse.json(
      { error: 'Failed to update medical record', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE - Delete medical record (admin only)
export async function DELETE(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const isAdmin = ['admin', 'superAdmin'].includes(session.user.role);

    if (!isAdmin) {
      return NextResponse.json(
        { error: 'Forbidden - Only administrators can delete medical records' },
        { status: 403 }
      );
    }

    await dbConnect();

    const { id } = params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'Invalid record ID' },
        { status: 400 }
      );
    }

    const record = await OwnerPetMedicalRecord.findById(id);

    if (!record) {
      return NextResponse.json(
        { error: 'Medical record not found' },
        { status: 404 }
      );
    }

    await OwnerPetMedicalRecord.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: 'Medical record deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting medical record:', error);
    return NextResponse.json(
      { error: 'Failed to delete medical record', details: error.message },
      { status: 500 }
    );
  }
}

