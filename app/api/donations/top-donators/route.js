import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import Donation from '@/lib/models/Donation';

export async function GET() {
  try {
    await connectToDatabase();

    // Aggregate donations by user to get top donators
    const topDonators = await Donation.aggregate([
      {
        $match: {
          category: 'cash',
          status: { $in: ['accepted', 'pending'] }
        }
      },
      {
        $group: {
          _id: {
            firstName: '$firstName',
            lastName: '$lastName',
            email: '$email'
          },
          totalAmount: { $sum: '$amount' },
          donationCount: { $sum: 1 },
          lastDonationDate: { $max: '$submittedAt' }
        }
      },
      {
        $sort: { totalAmount: -1 }
      },
      {
        $limit: 10
      },
      {
        $project: {
          firstName: '$_id.firstName',
          lastName: '$_id.lastName',
          email: '$_id.email',
          totalAmount: 1,
          donationCount: 1,
          lastDonationDate: 1,
          _id: 0
        }
      }
    ]);

    return NextResponse.json({
      success: true,
      data: topDonators
    });

  } catch (error) {
    console.error('Error fetching top donators:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch top donators' },
      { status: 500 }
    );
  }

}

}

