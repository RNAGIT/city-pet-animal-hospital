import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]/route';
import connectToMongoose from '@/lib/mongoose';
import Appointment from '@/lib/models/Appointments'; 

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToMongoose();
    
    const { searchParams } = new URL(request.url);
    const filter = searchParams.get('filter');
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let query = { ownerId: session.user.id };

    if (filter === 'upcoming') {
      query.date = { $gte: today };
    } else if (filter === 'past') {
      query.date = { $lt: today };
    }

    const appointments = await Appointment.find(query).sort({ date: 1, time: 1 });
    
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

    await connectToMongoose();
    
    const body = await request.json();
    
    const appointmentData = {
      ...body,
      ownerId: session.user.id,
      ownerName: session.user.name,
      ownerEmail: session.user.email,
      status: 'pending'
    };

    const appointment = new Appointment(appointmentData);
    await appointment.save();

    return NextResponse.json(appointment, { status: 201 });
    
  } catch (error) {
    console.error('Error creating appointment:', error);
    
    // Provide more specific error messages
    let errorMessage = 'Failed to create appointment';
    if (error.message.includes('IP')) {
      errorMessage = 'Database connection failed. Please check network access.';
    } else if (error.message.includes('authentication')) {
      errorMessage = 'Database authentication failed. Please check credentials.';
    }
    
    return NextResponse.json(
      { error: errorMessage }, 
      { status: 500 }
    );
  }
}
