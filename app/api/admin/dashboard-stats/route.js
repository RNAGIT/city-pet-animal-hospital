import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';
import { connectToDatabase } from '@/lib/mongodb';
import connectToMongoose from '@/lib/mongoose';
import Appointment from '@/lib/models/Appointments';
import Donation from '@/lib/models/Donation';

export async function GET(request) {
  try {
    // Check if user is admin
    const session = await getServerSession(authOptions);
    if (!session || (session.user.role !== 'superAdmin' && session.user.role !== 'admin')) {
      return NextResponse.json(
        { success: false, error: 'Admin access required' },
        { status: 403 }
      );
    }

    // Connect to both databases
    const { pets, adoptionApplications, users } = await connectToDatabase();
    await connectToMongoose();

    // Get current date for filtering
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    // Fetch all statistics in parallel
    const [
      totalPets,
      pendingAdoptions,
      todayAppointments,
      monthlyDonations,
      activeUsers,
      adoptionTrends,
      petDistribution,
      recentActivity
    ] = await Promise.all([
      // Total pets count
      pets.countDocuments({}).catch(() => 0),
      
      // Pending adoptions count
      adoptionApplications.countDocuments({ status: 'pending' }).catch(() => 0),
      
      // Today's appointments count
      Appointment.countDocuments({
        date: {
          $gte: today,
          $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
        }
      }).catch(() => 0),
      
      // Monthly donations (cash only) - try accepted first, then pending if no accepted
      Donation.aggregate([
        {
          $match: {
            category: 'cash',
            submittedAt: { $gte: thisMonth },
            status: { $in: ['accepted', 'pending'] }
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$amount' }
          }
        }
      ]).catch(() => []),
      
      // Active users (logged in within last 30 days)
      users.countDocuments({
        lastLogin: { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) }
      }).catch(() => 0),
      
      // Adoption trends for last 6 months
      getAdoptionTrends(adoptionApplications).catch(() => []),
      
      // Pet distribution by type
      getPetDistribution(pets).catch(() => []),
      
      // Recent activity
      getRecentActivity(adoptionApplications, pets, users, Appointment, Donation).catch(() => [])
    ]);

    // Process monthly donations
    const monthlyDonationsTotal = monthlyDonations.length > 0 ? (monthlyDonations[0].total || 0) : 0;

    // Calculate previous month's donations for comparison
    const previousMonthDonations = await Donation.aggregate([
      {
        $match: {
          category: 'cash',
          submittedAt: { 
            $gte: lastMonth,
            $lt: thisMonth
          },
          status: { $in: ['accepted', 'pending'] }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' }
        }
      }
    ]);

    const previousMonthTotal = previousMonthDonations.length > 0 ? (previousMonthDonations[0].total || 0) : 0;
    const donationGrowth = previousMonthTotal > 0 
      ? Math.round(((monthlyDonationsTotal - previousMonthTotal) / previousMonthTotal) * 100)
      : 0;

    // Calculate pet growth (compare with last month)
    const lastMonthPets = await pets.countDocuments({
      createdAt: { $lt: thisMonth }
    });
    const petGrowth = lastMonthPets > 0 
      ? Math.round(((totalPets - lastMonthPets) / lastMonthPets) * 100)
      : 0;

    // Calculate appointment change (compare with yesterday)
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    const yesterdayAppointments = await Appointment.countDocuments({
      date: {
        $gte: yesterday,
        $lt: today
      }
    });
    const appointmentChange = yesterdayAppointments > 0 
      ? todayAppointments - yesterdayAppointments
      : 0;

    return NextResponse.json({
      success: true,
      data: {
        stats: {
          totalPets,
          pendingAdoptions,
          todayAppointments,
          monthlyDonations: monthlyDonationsTotal,
          activeUsers,
          petGrowth,
          donationGrowth,
          appointmentChange
        },
        adoptionTrends,
        petDistribution,
        recentActivity
      }
    });

  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch dashboard statistics' },
      { status: 500 }
    );
  }
}

// Helper function to get adoption trends for last 6 months
async function getAdoptionTrends(adoptionApplications) {
  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  
  const trends = await adoptionApplications.aggregate([
    {
      $match: {
        status: 'approved',
        submittedAt: { $gte: sixMonthsAgo }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$submittedAt' },
          month: { $month: '$submittedAt' }
        },
        count: { $sum: 1 }
      }
    },
    {
      $sort: { '_id.year': 1, '_id.month': 1 }
    }
  ]).toArray();

  // Create array with all 6 months, filling in missing months with 0
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const result = [];
  
  for (let i = 0; i < 6; i++) {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    const monthData = trends.find(t => 
      t._id.year === date.getFullYear() && t._id.month === date.getMonth() + 1
    );
    
    result.push({
      month: monthNames[date.getMonth()],
      adoptions: monthData ? monthData.count : 0
    });
  }
  
  return result;
}

// Helper function to get pet distribution by type
async function getPetDistribution(pets) {
  const distribution = await pets.aggregate([
    {
      $group: {
        _id: '$type',
        count: { $sum: 1 }
      }
    }
  ]).toArray();

  const colors = ['#6D9886', '#FFB344', '#8B5CF6', '#EF4444', '#10B981', '#F59E0B'];
  let colorIndex = 0;

  return distribution.map(item => ({
    type: item._id || 'Unknown',
    count: item.count,
    color: colors[colorIndex++ % colors.length]
  }));
}

// Helper function to get recent activity
async function getRecentActivity(adoptionApplications, pets, users, Appointment, Donation) {
  const now = new Date();
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const activities = [];

  // Recent adoptions
  const recentAdoptions = await adoptionApplications.aggregate([
    {
      $match: {
        status: 'approved',
        submittedAt: { $gte: oneWeekAgo }
      }
    },
    {
      $lookup: {
        from: 'pets',
        localField: 'petId',
        foreignField: '_id',
        as: 'pet'
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: 'userId',
        foreignField: '_id',
        as: 'user'
      }
    },
    {
      $sort: { submittedAt: -1 }
    },
    {
      $limit: 5
    }
  ]);

  recentAdoptions.forEach(adoption => {
    const pet = adoption.pet[0];
    const user = adoption.user[0];
    if (pet && user) {
      activities.push({
        id: `adoption_${adoption._id}`,
        type: 'adoption',
        message: `${pet.name} was adopted by ${user.name}`,
        time: getTimeAgo(adoption.submittedAt),
        timestamp: adoption.submittedAt
      });
    }
  });

  // Recent appointments
  const recentAppointments = await Appointment.find({
    date: { $gte: oneWeekAgo }
  }).sort({ date: -1 }).limit(3);

  recentAppointments.forEach(appointment => {
    activities.push({
      id: `appointment_${appointment._id}`,
      type: 'appointment',
      message: `New appointment scheduled for ${appointment.petName}`,
      time: getTimeAgo(appointment.date),
      timestamp: appointment.date
    });
  });

  // Recent donations
  const recentDonations = await Donation.find({
    submittedAt: { $gte: oneWeekAgo },
    status: { $in: ['accepted', 'pending'] }
  }).sort({ submittedAt: -1 }).limit(3);

  recentDonations.forEach(donation => {
    const amount = donation.amount ? `LKR ${donation.amount.toLocaleString()}` : 'items';
    activities.push({
      id: `donation_${donation._id}`,
      type: 'donation',
      message: `Received ${amount} donation from ${donation.firstName} ${donation.lastName}`,
      time: getTimeAgo(donation.submittedAt),
      timestamp: donation.submittedAt
    });
  });

  // Recent user registrations
  const recentUsers = await users.find({
    createdAt: { $gte: oneWeekAgo }
  }).sort({ createdAt: -1 }).limit(3);

  recentUsers.forEach(user => {
    activities.push({
      id: `user_${user._id}`,
      type: 'user',
      message: `New user registration: ${user.name}`,
      time: getTimeAgo(user.createdAt),
      timestamp: user.createdAt
    });
  });

  // Sort all activities by timestamp and return top 5
  return activities
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 5);
}

// Helper function to get time ago string
function getTimeAgo(date) {
  const now = new Date();
  const diffInSeconds = Math.floor((now - new Date(date)) / 1000);
  
  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
  if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)} days ago`;
  return `${Math.floor(diffInSeconds / 2592000)} months ago`;
}
