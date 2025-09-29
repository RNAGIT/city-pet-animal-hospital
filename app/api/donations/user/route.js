import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';
import connectToMongoose from '@/lib/mongoose';
import Donation from '@/lib/models/Donation';

// GET - Retrieve user's donation status and history
export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    await connectToMongoose();

    const userEmail = session.user.email;

    // Get all donations for the user
    const userDonations = await Donation.find({ email: userEmail }).sort({ submittedAt: -1 });

    // Calculate totals by status
    const completedDonations = userDonations.filter(d => d.status === 'accepted');
    const pendingDonations = userDonations.filter(d => d.status === 'pending');
    const rejectedDonations = userDonations.filter(d => d.status === 'rejected');

    const completedAmount = completedDonations.reduce((sum, d) => sum + (d.amount || 0), 0);
    const pendingAmount = pendingDonations.reduce((sum, d) => sum + (d.amount || 0), 0);
    const rejectedAmount = rejectedDonations.reduce((sum, d) => sum + (d.amount || 0), 0);
    const totalAmount = userDonations.reduce((sum, d) => sum + (d.amount || 0), 0);

    // Get last 10 donations
    const recentDonations = userDonations.slice(0, 10);

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          completedAmount,
          pendingAmount,
          rejectedAmount,
          totalAmount,
          completedCount: completedDonations.length,
          pendingCount: pendingDonations.length,
          rejectedCount: rejectedDonations.length,
          totalCount: userDonations.length
        },
        recentDonations: recentDonations.map(donation => ({
          id: donation._id,
          firstName: donation.firstName,
          lastName: donation.lastName,
          email: donation.email,
          amount: donation.amount,
          category: donation.category,
          status: donation.status,
          submittedAt: donation.submittedAt,
          donationType: donation.donationType,
          items: donation.items
        }))
      }
    });

  } catch (error) {
    console.error('Get user donations error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve user donations', details: error.message },
      { status: 500 }
    );
  }
}



