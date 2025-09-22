import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';
import connectToMongoose from '@/lib/mongoose';
import User from '@/lib/models/User';

// POST - Ban a user
export async function POST(request) {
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

    const { email, reason } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    // Find user by email
    const user = await User.findByEmail(email);
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Check if user is already banned
    if (user.status === 'Banned') {
      return NextResponse.json(
        { error: 'User is already banned' },
        { status: 400 }
      );
    }

    // Update user status to banned
    user.status = 'Banned';
    user.bannedAt = new Date();
    user.banReason = reason || 'Banned by admin';
    
    await user.save();

    return NextResponse.json({
      success: true,
      message: 'User has been banned successfully',
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        status: user.status,
        bannedAt: user.bannedAt,
        banReason: user.banReason
      }
    });

  } catch (error) {
    console.error('Ban user error:', error);
    return NextResponse.json(
      { error: 'Failed to ban user', details: error.message },
      { status: 500 }
    );
  }
}
