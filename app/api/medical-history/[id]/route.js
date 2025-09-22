import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import connectToMongoose from '@/lib/mongoose';
import MedicalHistory from '@/lib/models/MedicalHistory';

// GET specific medical history record
export async function GET(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToMongoose();
    
    const medicalRecord = await MedicalHistory.findById(params.id);

    if (!medicalRecord) {
      return NextResponse.json({ error: 'Medical record not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: medicalRecord
    });
    
  } catch (error) {
    console.error('Error fetching medical record:', error);
    return NextResponse.json(
      { error: 'Failed to fetch medical record' }, 
      { status: 500 }
    );
  }
}

// PUT update medical history record
export async function PUT(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToMongoose();
    
    const body = await request.json();
    
    const medicalRecord = await MedicalHistory.findById(params.id);

    if (!medicalRecord) {
      return NextResponse.json({ error: 'Medical record not found' }, { status: 404 });
    }

    // Update the record
    Object.keys(body).forEach(key => {
      if (body[key] !== undefined) {
        medicalRecord[key] = body[key];
      }
    });

    medicalRecord.updatedBy = session.user.id;
    medicalRecord.updatedByName = session.user.name || 'Unknown';
    medicalRecord.updatedByEmail = session.user.email || 'unknown@citypet.com';
    medicalRecord.updatedAt = new Date();

    await medicalRecord.save();

    return NextResponse.json({
      success: true,
      data: medicalRecord
    });
    
  } catch (error) {
    console.error('Error updating medical record:', error);
    return NextResponse.json(
      { error: 'Failed to update medical record' }, 
      { status: 500 }
    );
  }
}

// DELETE medical history record
export async function DELETE(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToMongoose();
    
    const medicalRecord = await MedicalHistory.findById(params.id);

    if (!medicalRecord) {
      return NextResponse.json({ error: 'Medical record not found' }, { status: 404 });
    }

    await MedicalHistory.findByIdAndDelete(params.id);

    return NextResponse.json({
      success: true,
      message: 'Medical record deleted successfully'
    });
    
  } catch (error) {
    console.error('Error deleting medical record:', error);
    return NextResponse.json(
      { error: 'Failed to delete medical record' }, 
      { status: 500 }
    );
  }
}
