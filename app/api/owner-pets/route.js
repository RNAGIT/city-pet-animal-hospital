import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]/route';
import dbConnect from '@/lib/mongoose';
import OwnerPet from '@/lib/models/OwnerPet';
import OwnerPetMedicalRecord from '@/lib/models/OwnerPetMedicalRecord';

// GET - Get all pets for logged-in user or all pets (admin)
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

    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const status = searchParams.get('status') || 'Active';
    const isAdmin = ['admin', 'superAdmin'].includes(session.user.role);

    let query = {};

    // If admin and userId is provided, get that user's pets
    // If admin and no userId, get all pets
    // If regular user, only get their own pets
    if (isAdmin && userId) {
      query.ownerId = userId;
    } else if (!isAdmin) {
      query.ownerId = session.user.id;
    }

    if (status !== 'all') {
      query.status = status;
    }

    const pets = await OwnerPet.find(query)
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ 
      success: true, 
      pets,
      count: pets.length 
    });
  } catch (error) {
    console.error('Error fetching owner pets:', error);
    return NextResponse.json(
      { error: 'Failed to fetch pets', details: error.message },
      { status: 500 }
    );
  }
}

// POST - Create a new pet
export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await dbConnect();

    const body = await req.json();
    const {
      petName,
      species,
      breed,
      age,
      ageUnit,
      dateOfBirth,
      gender,
      color,
      weight,
      weightUnit,
      microchipNumber,
      medicalConditions,
      allergies,
      currentMedications,
      isSpayedNeutered,
      lastVaccinationDate,
      nextVaccinationDue,
      specialNeeds,
      dietaryRequirements,
      behaviorNotes,
      petImage,
      emergencyContact,
      notes,
      initialMedicalRecord
    } = body;

    // Validate required fields
    if (!petName || !species || !breed || !age || !gender) {
      return NextResponse.json(
        { error: 'Missing required fields: petName, species, breed, age, gender' },
        { status: 400 }
      );
    }

    // Create new pet
    const newPet = new OwnerPet({
      ownerId: session.user.id,
      ownerName: session.user.name,
      ownerEmail: session.user.email,
      ownerPhone: session.user.phone,
      petName,
      species,
      breed,
      age,
      ageUnit: ageUnit || 'years',
      dateOfBirth,
      gender,
      color,
      weight,
      weightUnit: weightUnit || 'kg',
      microchipNumber,
      medicalConditions: medicalConditions || [],
      allergies: allergies || [],
      currentMedications: currentMedications || [],
      isSpayedNeutered: isSpayedNeutered || false,
      lastVaccinationDate,
      nextVaccinationDue,
      specialNeeds,
      dietaryRequirements,
      behaviorNotes,
      petImage,
      emergencyContact,
      notes,
      createdBy: session.user.id,
      status: 'Active'
    });

    await newPet.save();

    // If initial medical record is provided, create it
    if (initialMedicalRecord && initialMedicalRecord.reason) {
      const medicalRecord = new OwnerPetMedicalRecord({
        ownerPetId: newPet._id,
        petName: newPet.petName,
        ownerId: session.user.id,
        ownerName: session.user.name,
        ownerEmail: session.user.email,
        recordType: 'Initial Record',
        recordDate: new Date(),
        reason: initialMedicalRecord.reason,
        symptoms: initialMedicalRecord.symptoms || [],
        diagnosis: initialMedicalRecord.diagnosis || '',
        treatment: initialMedicalRecord.treatment || '',
        prescribedMedications: initialMedicalRecord.prescribedMedications || [],
        vitalSigns: initialMedicalRecord.vitalSigns || {},
        veterinarian: initialMedicalRecord.veterinarian || {
          name: session.user.name,
          clinic: 'City Pet Animal Hospital'
        },
        generalNotes: initialMedicalRecord.notes || '',
        status: 'Completed',
        priority: 'Routine',
        isInitialRecord: true,
        addedBy: {
          userId: session.user.id,
          userName: session.user.name,
          userEmail: session.user.email,
          userRole: session.user.role,
          addedAt: new Date()
        }
      });

      await medicalRecord.save();
    }

    return NextResponse.json({
      success: true,
      message: 'Pet registered successfully',
      pet: newPet
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating owner pet:', error);
    
    // Handle duplicate microchip number
    if (error.code === 11000 && error.keyPattern?.microchipNumber) {
      return NextResponse.json(
        { error: 'This microchip number is already registered' },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to register pet', details: error.message },
      { status: 500 }
    );
  }
}

