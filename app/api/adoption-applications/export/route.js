import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';

// GET - Export adoption applications to PDF (admin only)
export async function GET(request) {
  try {
    // Check if user is admin
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'superAdmin') {
      return NextResponse.json(
        { success: false, error: 'Admin access required' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const searchTerm = searchParams.get('search');

    // Build query
    const query = {};
    if (status) query.status = status;

    // Connect to database
    const { adoptionApplications } = await connectToDatabase();

    // Get all applications with pet and user details (no pagination for export)
    let applications = await adoptionApplications.aggregate([
      { $match: query },
      { $sort: { submittedAt: -1 } },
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
        $project: {
          _id: 1,
          firstName: 1,
          lastName: 1,
          email: 1,
          phone: 1,
          age: 1,
          occupation: 1,
          housingType: 1,
          ownRent: 1,
          landlordPermission: 1,
          hasYard: 1,
          yardFenced: 1,
          hadPetsNow: 1,
          currentPets: 1,
          hoursAlone: 1,
          exercisePlan: 1,
          whyAdopt: 1,
          status: 1,
          submittedAt: 1,
          createdAt: 1,
          updatedAt: 1,
          notes: 1,
          'pet._id': 1,
          'pet.name': 1,
          'pet.breed': 1,
          'pet.age': 1,
          'pet.type': 1,
          'pet.gender': 1,
          'pet.size': 1,
          'pet.images': 1,
          'pet.adoptionFee': 1,
          'user._id': 1,
          'user.name': 1,
          'user.email': 1
        }
      }
    ]).toArray();

    // Apply search filter if provided
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      applications = applications.filter(app => 
        app.firstName.toLowerCase().includes(searchLower) ||
        app.lastName.toLowerCase().includes(searchLower) ||
        app.email.toLowerCase().includes(searchLower) ||
        (app.pet && app.pet[0]?.name.toLowerCase().includes(searchLower))
      );
    }

    return NextResponse.json({
      success: true,
      data: applications,
      count: applications.length,
      filters: {
        status: status || 'all',
        search: searchTerm || ''
      }
    });
  } catch (error) {
    console.error('Error exporting adoption applications:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
