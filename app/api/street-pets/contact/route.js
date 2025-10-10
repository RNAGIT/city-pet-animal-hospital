import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';
import connectToMongoose from '@/lib/mongoose';
import StreetPet from '@/lib/models/StreetPet';
import { ObjectId } from 'mongodb';

// POST - Reveal contact information (increment counter)
export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { error: 'Authentication required to view contact information' },
        { status: 401 }
      );
    }

    await connectToMongoose();

    const { petId, streetDogId } = await request.json();

    if ((!petId && !streetDogId) || !ObjectId.isValid(petId || streetDogId)) {
      return NextResponse.json(
        { error: 'Invalid street dog ID' },
        { status: 400 }
      );
    }

    const id = petId || streetDogId;
    const streetPet = await StreetPet.findById(id);

    if (!streetPet) {
      return NextResponse.json(
        { error: 'Street dog listing not found' },
        { status: 404 }
      );
    }

    // Increment contact revealed counter
    streetPet.contactsRevealed += 1;
    await streetPet.save();

    // Return contact information
    return NextResponse.json({
      success: true,
      contactInfo: streetPet.postedBy
    });

  } catch (error) {
    console.error('Reveal contact error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve contact information', details: error.message },
      { status: 500 }
    );
  }
}

