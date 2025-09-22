import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';
import connectToMongoose from '@/lib/mongoose';
import User from '@/lib/models/User';

// GET - Get all banned users
export async function GET(request) {
  try {
    // Check if user is authenticated and is admin
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Check for admin or superAdmin role
    if (!session.user.role || !['admin', 'superAdmin'].includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    await connectToMongoose();

    // Find all banned users
    const bannedUsers = await User.find({ status: 'Banned' })
      .select('name email phone role status bannedAt banReason createdAt updatedAt')
      .sort({ bannedAt: -1 });

    return NextResponse.json({
      success: true,
      users: bannedUsers,
      total: bannedUsers.length
    });

  } catch (error) {
    console.error('Get banned users error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch banned users', details: error.message },
      { status: 500 }
    );
  }
}
