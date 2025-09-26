import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import connectToMongoose from '@/lib/mongoose';
import Appointment from '@/lib/models/Appointments';

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is superAdmin (based on your admin protected component)
    if (session.user.role !== 'superAdmin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await connectToMongoose();
    
    const { searchParams } = new URL(request.url);
    const filter = searchParams.get('filter');
    const status = searchParams.get('status');
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let query = {};

    // Filter by date
    if (filter === 'upcoming') {
      query.date = { $gte: today };
    } else if (filter === 'past') {
      query.date = { $lt: today };
    }

    // Filter by status
    if (status && status !== 'all') {
      query.status = status;
    }

    const appointments = await Appointment.find(query)
      .sort({ date: 1, time: 1 });
    
    return NextResponse.json(appointments);
    
  } catch (error) {
    console.error('Error fetching appointments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch appointments' }, 
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (session.user.role !== 'superAdmin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await connectToMongoose();

    const body = await request.json();
    const {
      petName,
      ownerName,
      ownerEmail,
      ownerPhone,
      serviceType,
      date,
      time,
      duration,
      veterinarian,
      room,
      notes,
      status
    } = body;

    // Validate required fields
    if (!petName || !ownerName || !ownerEmail || !serviceType || !date || !time) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate status against model's enum
    const validStatuses = ['pending', 'confirmed', 'cancelled', 'completed', 'rejected'];
    if (status && !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status value' },
        { status: 400 }
      );
    }

    const appointmentData = {
      petName,
      ownerName,
      ownerEmail,
      ownerPhone: ownerPhone || '',
      serviceType,
      date: new Date(date),
      time,
      duration: duration || 30,
      veterinarian: veterinarian || '',
      room: room || '',
      notes: notes || '',
      status: status || 'pending',
      ownerId: session.user.id,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const appointment = new Appointment(appointmentData);
    await appointment.save();

    return NextResponse.json(appointment, { status: 201 });
  } catch (error) {
    console.error('Error creating appointment:', error);
    return NextResponse.json(
      { error: 'Failed to create appointment' },
      { status: 500 }
    );
  }
}