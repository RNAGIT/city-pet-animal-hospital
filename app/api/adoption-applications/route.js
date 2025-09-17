import { NextResponse } from 'next/server';
import { connectToDatabase, ObjectId } from '@/lib/mongodb';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]/route';

// POST - Create new adoption application
export async function POST(request) {
  try {
    console.log('POST /api/adoption-applications called');
    
    // Check authentication
    const session = await getServerSession(authOptions);
    console.log('Session:', session ? { id: session.user?.id, email: session.user?.email } : 'No session');
    
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    const applicationData = await request.json();
    console.log('Application data received:', {
      ...applicationData,
      petId: applicationData.petId,
      userId: applicationData.userId,
      fieldsCount: Object.keys(applicationData).length
    });
    
    // Validate required fields
    const requiredFields = [
      'firstName', 'lastName', 'email', 'phone', 'age', 'occupation',
      'housingType', 'ownRent', 'hasYard', 'hadPetsNow', 'hoursAlone',
      'exercisePlan', 'whyAdopt', 'petId', 'userId'
    ];
    
    for (const field of requiredFields) {
      if (!applicationData[field]) {
        return NextResponse.json(
          { success: false, error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    // Connect to database
    const { adoptionApplications, pets } = await connectToDatabase();
    
    // Convert string IDs to ObjectId
    let petObjectId, userObjectId;
    try {
      petObjectId = new ObjectId(applicationData.petId);
      userObjectId = new ObjectId(applicationData.userId);
    } catch (error) {
      return NextResponse.json(
        { success: false, error: 'Invalid pet or user ID format' },
        { status: 400 }
      );
    }
    
    // Verify pet exists
    const pet = await pets.findOne({ _id: petObjectId });
    if (!pet) {
      return NextResponse.json(
        { success: false, error: 'Pet not found' },
        { status: 404 }
      );
    }

    // Check if user already has an application for this pet
    const existingApplication = await adoptionApplications.findOne({
      petId: petObjectId,
      userId: userObjectId
    });
    
    if (existingApplication) {
      return NextResponse.json(
        { success: false, error: 'You have already submitted an application for this pet' },
        { status: 400 }
      );
    }

    // Create adoption application
    const application = {
      ...applicationData,
      petId: petObjectId,
      userId: userObjectId,
      status: 'pending',
      submittedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await adoptionApplications.insertOne(application);
    
    if (!result.insertedId) {
      return NextResponse.json(
        { success: false, error: 'Failed to create adoption application' },
        { status: 500 }
      );
    }

    // Get the created application with pet details
    const createdApplication = await adoptionApplications.aggregate([
      { $match: { _id: result.insertedId } },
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
          hasYard: 1,
          yardFenced: 1,
          hadPetsNow: 1,
          currentPets: 1,
          hoursAlone: 1,
          exercisePlan: 1,
          whyAdopt: 1,
          status: 1,
          submittedAt: 1,
          'pet.name': 1,
          'pet.breed': 1,
          'pet.age': 1,
          'pet.type': 1,
          'pet.images': 1,
          'user.name': 1,
          'user.email': 1
        }
      }
    ]).toArray();

    return NextResponse.json({
      success: true,
      data: createdApplication[0],
      message: 'Adoption application submitted successfully'
    });
  } catch (error) {
    console.error('Error creating adoption application:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET - Retrieve adoption applications (admin only)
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
    const petId = searchParams.get('petId');
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 10;
    const skip = (page - 1) * limit;

    // Build query
    const query = {};
    if (status) query.status = status;
    if (petId) query.petId = petId;

    // Connect to database
    const { adoptionApplications } = await connectToDatabase();

    // Get total count for pagination
    const totalCount = await adoptionApplications.countDocuments(query);

    // Get applications with pet and user details
    const applications = await adoptionApplications.aggregate([
      { $match: query },
      { $sort: { submittedAt: -1 } },
      { $skip: skip },
      { $limit: limit },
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

    return NextResponse.json({
      success: true,
      data: applications,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit)
      }
    });
  } catch (error) {
    console.error('Error retrieving adoption applications:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
