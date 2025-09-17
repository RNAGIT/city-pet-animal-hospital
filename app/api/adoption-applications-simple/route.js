import { NextResponse } from 'next/server';
import { connectToDatabase, ObjectId } from '@/lib/mongodb';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]/route';

// POST - Create new adoption application (simplified)
export async function POST(request) {
  try {
    console.log('POST /api/adoption-applications-simple called');
    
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
      petId: applicationData.petId,
      userId: applicationData.userId,
      firstName: applicationData.firstName,
      lastName: applicationData.lastName,
      email: applicationData.email
    });
    
    // Basic validation
    if (!applicationData.firstName || !applicationData.lastName || !applicationData.email) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (!applicationData.petId || !applicationData.userId) {
      return NextResponse.json(
        { success: false, error: 'Missing pet ID or user ID' },
        { status: 400 }
      );
    }

    // Connect to database
    const { adoptionApplications, pets } = await connectToDatabase();
    console.log('Database connected successfully');
    
    // Convert string IDs to ObjectId
    let petObjectId, userObjectId;
    try {
      petObjectId = new ObjectId(applicationData.petId);
      userObjectId = new ObjectId(applicationData.userId);
      console.log('ObjectIds created:', { petObjectId, userObjectId });
    } catch (error) {
      console.log('ObjectId conversion error:', error);
      return NextResponse.json(
        { success: false, error: 'Invalid pet or user ID format' },
        { status: 400 }
      );
    }
    
    // Verify pet exists
    const pet = await pets.findOne({ _id: petObjectId });
    console.log('Pet found:', pet ? { id: pet._id, name: pet.name } : 'No pet found');
    
    if (!pet) {
      return NextResponse.json(
        { success: false, error: 'Pet not found' },
        { status: 404 }
      );
    }

    // Create simple adoption application
    const application = {
      firstName: applicationData.firstName,
      lastName: applicationData.lastName,
      email: applicationData.email,
      phone: applicationData.phone,
      age: applicationData.age,
      occupation: applicationData.occupation,
      housingType: applicationData.housingType,
      ownRent: applicationData.ownRent,
      hasYard: applicationData.hasYard,
      hadPetsNow: applicationData.hadPetsNow,
      hoursAlone: applicationData.hoursAlone,
      exercisePlan: applicationData.exercisePlan,
      whyAdopt: applicationData.whyAdopt,
      petId: petObjectId,
      userId: userObjectId,
      status: 'pending',
      submittedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    console.log('Inserting application...');
    const result = await adoptionApplications.insertOne(application);
    console.log('Insert result:', result);
    
    if (!result.insertedId) {
      return NextResponse.json(
        { success: false, error: 'Failed to create adoption application' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: { _id: result.insertedId, ...application },
      message: 'Adoption application submitted successfully'
    });
  } catch (error) {
    console.error('Error creating adoption application:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error: ' + error.message },
      { status: 500 }
    );
  }
}

// GET - Retrieve adoption applications (simplified)
export async function GET(request) {
  try {
    console.log('GET /api/adoption-applications-simple called');
    
    // Check if user is admin
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'superAdmin') {
      return NextResponse.json(
        { success: false, error: 'Admin access required' },
        { status: 403 }
      );
    }

    // Connect to database
    const { adoptionApplications } = await connectToDatabase();

    // Get applications with pet information using aggregation
    const applications = await adoptionApplications.aggregate([
      { $sort: { submittedAt: -1 } },
      { $limit: 100 },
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
      }
    ]).toArray();
    
    console.log('Found applications with pet info:', applications.length);

    return NextResponse.json({
      success: true,
      data: applications,
      count: applications.length
    });
  } catch (error) {
    console.error('Error retrieving adoption applications:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error: ' + error.message },
      { status: 500 }
    );
  }
}
