import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import connectToMongoose from '@/lib/mongoose';
import Appointment from '@/lib/models/Appointments';

export async function GET(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is superAdmin
    if (session.user.role !== 'superAdmin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await connectToMongoose();
    
    const appointment = await Appointment.findById(params.id);
    
    if (!appointment) {
      return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
    }

    return NextResponse.json(appointment);
    
  } catch (error) {
    console.error('Error fetching appointment:', error);
    return NextResponse.json(
      { error: 'Failed to fetch appointment' }, 
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is superAdmin
    if (session.user.role !== 'superAdmin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await connectToMongoose();
    
    const appointment = await Appointment.findById(params.id);
    
    if (!appointment) {
      return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
    }

    const body = await request.json();
    const { status, notes, veterinarian, room, date, time } = body;
    
    // Only allow updating specific fields for admin
    const updateData = { updatedAt: new Date() };
    
    if (status) updateData.status = status;
    if (notes !== undefined) updateData.notes = notes;
    if (veterinarian) updateData.veterinarian = veterinarian;
    if (room) updateData.room = room;
    if (date) updateData.date = new Date(date);
    if (time) updateData.time = time;
    
    const updatedAppointment = await Appointment.findByIdAndUpdate(
      params.id,
      updateData,
      { new: true }
    );
    
    return NextResponse.json(updatedAppointment);
    
  } catch (error) {
    console.error('Error updating appointment:', error);
    return NextResponse.json(
      { error: 'Failed to update appointment' }, 
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is superAdmin
    if (session.user.role !== 'superAdmin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await connectToMongoose();
    
    const appointment = await Appointment.findById(params.id);
    
    if (!appointment) {
      return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
    }

    await Appointment.findByIdAndDelete(params.id);
    
    return NextResponse.json({ message: 'Appointment deleted successfully' });
    
  } catch (error) {
    console.error('Error deleting appointment:', error);
    return NextResponse.json(
      { error: 'Failed to delete appointment' }, 
      { status: 500 }
    );
  }
}