import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]/route';
import dbConnect from '@/lib/mongoose';
import OwnerPet from '@/lib/models/OwnerPet';
import OwnerPetMedicalRecord from '@/lib/models/OwnerPetMedicalRecord';

// GET - Get medical records for a pet or all records (admin)
export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await dbConnect();

    const { searchParams } = new URL(req.url);
    const ownerPetId = searchParams.get('ownerPetId');
    const ownerId = searchParams.get('ownerId');
    const recordType = searchParams.get('recordType');
    const limit = parseInt(searchParams.get('limit') || '50');
    const skip = parseInt(searchParams.get('skip') || '0');

    const isAdmin = ['admin', 'superAdmin'].includes(session.user.role);

    let query = {};

    // Build query based on parameters
    if (ownerPetId) {
      query.ownerPetId = ownerPetId;
      
      // Verify user owns this pet or is admin
      const pet = await OwnerPet.findById(ownerPetId);
      if (!pet) {
        return NextResponse.json(
          { error: 'Pet not found' },
          { status: 404 }
        );
      }
      
      if (!isAdmin && pet.ownerId.toString() !== session.user.id) {
        return NextResponse.json(
          { error: 'Forbidden - You can only view your own pet records' },
          { status: 403 }
        );
      }
    } else if (ownerId) {
      // Admin can query by ownerId, regular users can only see their own
      if (isAdmin) {
        query.ownerId = ownerId;
      } else if (ownerId === session.user.id) {
        query.ownerId = session.user.id;
      } else {
        return NextResponse.json(
          { error: 'Forbidden - You can only view your own records' },
          { status: 403 }
        );
      }
    } else if (!isAdmin) {
      // Regular users can only see their own records
      query.ownerId = session.user.id;
    }
    // If admin and no filters, show all records

    if (recordType && recordType !== 'all') {
      query.recordType = recordType;
    }

    const records = await OwnerPetMedicalRecord.find(query)
      .sort({ recordDate: -1 })
      .limit(limit)
      .skip(skip)
      .lean();

    const totalCount = await OwnerPetMedicalRecord.countDocuments(query);

    return NextResponse.json({
      success: true,
      records,
      count: records.length,
      totalCount,
      hasMore: (skip + limit) < totalCount
    });
  } catch (error) {
    console.error('Error fetching medical records:', error);
    return NextResponse.json(
      { error: 'Failed to fetch medical records', details: error.message },
      { status: 500 }
    );
  }
}

// POST - Create a new medical record
export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await dbConnect();

    const body = await req.json();
    const {
      ownerPetId,
      recordType,
      recordDate,
      reason,
      symptoms,
      diagnosis,
      treatment,
      prescribedMedications,
      vitalSigns,
      vaccination,
      labTests,
      procedure,
      veterinarian,
      followUpRequired,
      followUpDate,
      followUpNotes,
      cost,
      attachments,
      status,
      priority,
      generalNotes,
      privateNotes,
      isEmergency
    } = body;

    // Validate required fields
    if (!ownerPetId || !recordType || !reason) {
      return NextResponse.json(
        { error: 'Missing required fields: ownerPetId, recordType, reason' },
        { status: 400 }
      );
    }

    // Get pet details
    const pet = await OwnerPet.findById(ownerPetId);
    
    if (!pet) {
      return NextResponse.json(
        { error: 'Pet not found' },
        { status: 404 }
      );
    }

    const isAdmin = ['admin', 'superAdmin'].includes(session.user.role);
    const isOwner = pet.ownerId.toString() === session.user.id;

    // Check permissions
    if (!isAdmin && !isOwner) {
      return NextResponse.json(
        { error: 'Forbidden - You can only add records for your own pets' },
        { status: 403 }
      );
    }

    // Create new medical record
    const newRecord = new OwnerPetMedicalRecord({
      ownerPetId,
      petName: pet.petName,
      ownerId: pet.ownerId,
      ownerName: pet.ownerName,
      ownerEmail: pet.ownerEmail,
      recordType,
      recordDate: recordDate || new Date(),
      reason,
      symptoms: symptoms || [],
      diagnosis: diagnosis || '',
      treatment: treatment || '',
      prescribedMedications: prescribedMedications || [],
      vitalSigns: vitalSigns || {},
      vaccination: vaccination || {},
      labTests: labTests || [],
      procedure: procedure || {},
      veterinarian: veterinarian || {
        name: isAdmin ? session.user.name : 'Owner',
        clinic: 'City Pet Animal Hospital'
      },
      followUpRequired: followUpRequired || false,
      followUpDate,
      followUpNotes,
      cost: cost || {},
      attachments: attachments || [],
      status: status || 'Completed',
      priority: priority || 'Routine',
      generalNotes: generalNotes || '',
      privateNotes: isAdmin ? (privateNotes || '') : '',
      isEmergency: isEmergency || false,
      addedBy: {
        userId: session.user.id,
        userName: session.user.name,
        userEmail: session.user.email,
        userRole: session.user.role,
        addedAt: new Date()
      }
    });

    await newRecord.save();

    // Update pet's last vaccination date if this is a vaccination record
    if (recordType === 'Vaccination' && vaccination?.nextDueDate) {
      pet.lastVaccinationDate = recordDate || new Date();
      pet.nextVaccinationDue = vaccination.nextDueDate;
      await pet.save();
    }

    return NextResponse.json({
      success: true,
      message: 'Medical record added successfully',
      record: newRecord
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating medical record:', error);
    return NextResponse.json(
      { error: 'Failed to create medical record', details: error.message },
      { status: 500 }
    );
  }
}

