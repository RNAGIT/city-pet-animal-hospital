import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';
import dbConnect from '@/lib/mongoose';
import OwnerPet from '@/lib/models/OwnerPet';

// GET - Check if user has added any pets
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

    const hasPets = await OwnerPet.hasUserAddedPets(session.user.id);

    return NextResponse.json({
      success: true,
      hasPets,
      userId: session.user.id
    });
  } catch (error) {
    console.error('Error checking user pets:', error);
    return NextResponse.json(
      { error: 'Failed to check pets', details: error.message },
      { status: 500 }
    );
  }
}

