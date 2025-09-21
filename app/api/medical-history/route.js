import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import connectToMongoose from '@/lib/mongoose';
import MedicalHistory from '@/lib/models/MedicalHistory';

// GET medical history for a specific pet
export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToMongoose();
    
    const { searchParams } = new URL(request.url);
    const petId = searchParams.get('petId');
    const limit = parseInt(searchParams.get('limit')) || 50;
    const skip = parseInt(searchParams.get('skip')) || 0;
    const recordType = searchParams.get('recordType');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const sortBy = searchParams.get('sortBy') || 'date';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    if (!petId) {
      return NextResponse.json({ error: 'Pet ID is required' }, { status: 400 });
    }

    const options = {
      limit,
      skip,
      recordType,
      startDate,
      endDate,
      sortBy,
      sortOrder
    };

    const medicalHistory = await MedicalHistory.getPetHistory(petId, options);
    const stats = await MedicalHistory.getPetMedicalStats(petId);

    return NextResponse.json({
      success: true,
      data: medicalHistory,
      stats,
      pagination: {
        limit,
        skip,
        total: medicalHistory.length
      }
    });
    
  } catch (error) {
    console.error('Error fetching medical history:', error);
    return NextResponse.json(
      { error: 'Failed to fetch medical history' }, 
      { status: 500 }
    );
  }
}

// POST create new medical history record
export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToMongoose();
    
    const body = await request.json();
    
    // Validate required fields
    const requiredFields = ['petId', 'petName', 'recordType', 'title', 'description', 'veterinarian'];
    const missingFields = requiredFields.filter(field => !body[field]);
    
    if (missingFields.length > 0) {
      return NextResponse.json(
        { error: `Missing required fields: ${missingFields.join(', ')}` }, 
        { status: 400 }
      );
    }

    const medicalRecord = new MedicalHistory({
      ...body,
      createdBy: session.user.id,
      createdByName: session.user.name || 'Unknown',
      createdByEmail: session.user.email || 'unknown@citypet.com',
      date: body.date ? new Date(body.date) : new Date()
    });

    await medicalRecord.save();

    return NextResponse.json({
      success: true,
      data: medicalRecord
    }, { status: 201 });
    
  } catch (error) {
    console.error('Error creating medical history record:', error);
    return NextResponse.json(
      { error: 'Failed to create medical history record' }, 
      { status: 500 }
    );
  }
}
