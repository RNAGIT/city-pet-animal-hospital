import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';
import dbConnect from '@/lib/mongoose';
import OwnerPet from '@/lib/models/OwnerPet';
import OwnerPetMedicalRecord from '@/lib/models/OwnerPetMedicalRecord';
import mongoose from 'mongoose';

// GET - Get specific pet by ID
export async function GET(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await dbConnect();

    const { id } = params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'Invalid pet ID' },
        { status: 400 }
      );
    }

    const pet = await OwnerPet.findById(id).lean();

    if (!pet) {
      return NextResponse.json(
        { error: 'Pet not found' },
        { status: 404 }
      );
    }

    // Check if user owns this pet or is admin
    const isAdmin = ['admin', 'superAdmin'].includes(session.user.role);
    const isOwner = pet.ownerId.toString() === session.user.id;

    if (!isAdmin && !isOwner) {
      return NextResponse.json(
        { error: 'Forbidden - You can only view your own pets' },
        { status: 403 }
      );
    }

    // Get medical records count
    const medicalRecordsCount = await OwnerPetMedicalRecord.countDocuments({
      ownerPetId: id
    });

    // Get latest medical record
    const latestMedicalRecord = await OwnerPetMedicalRecord.findOne({
      ownerPetId: id
    })
    .sort({ recordDate: -1 })
    .lean();

    return NextResponse.json({
      success: true,
      pet: {
        ...pet,
        medicalRecordsCount,
        latestMedicalRecord
      }
    });
  } catch (error) {
    console.error('Error fetching pet:', error);
    return NextResponse.json(
      { error: 'Failed to fetch pet', details: error.message },
      { status: 500 }
    );
  }
}

// PUT - Update pet (admin only for now as per requirements)
export async function PUT(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await dbConnect();

    const { id } = params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'Invalid pet ID' },
        { status: 400 }
      );
    }

    const pet = await OwnerPet.findById(id);

    if (!pet) {
      return NextResponse.json(
        { error: 'Pet not found' },
        { status: 404 }
      );
    }

    // Only admins can update pet details (as per requirements)
    const isAdmin = ['admin', 'superAdmin'].includes(session.user.role);

    if (!isAdmin) {
      return NextResponse.json(
        { error: 'Forbidden - Only administrators can update pet records' },
        { status: 403 }
      );
    }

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
      status
    } = body;

    // Update pet fields
    if (petName !== undefined) pet.petName = petName;
    if (species !== undefined) pet.species = species;
    if (breed !== undefined) pet.breed = breed;
    if (age !== undefined) pet.age = age;
    if (ageUnit !== undefined) pet.ageUnit = ageUnit;
    if (dateOfBirth !== undefined) pet.dateOfBirth = dateOfBirth;
    if (gender !== undefined) pet.gender = gender;
    if (color !== undefined) pet.color = color;
    if (weight !== undefined) pet.weight = weight;
    if (weightUnit !== undefined) pet.weightUnit = weightUnit;
    if (microchipNumber !== undefined) pet.microchipNumber = microchipNumber;
    if (medicalConditions !== undefined) pet.medicalConditions = medicalConditions;
    if (allergies !== undefined) pet.allergies = allergies;
    if (currentMedications !== undefined) pet.currentMedications = currentMedications;
    if (isSpayedNeutered !== undefined) pet.isSpayedNeutered = isSpayedNeutered;
    if (lastVaccinationDate !== undefined) pet.lastVaccinationDate = lastVaccinationDate;
    if (nextVaccinationDue !== undefined) pet.nextVaccinationDue = nextVaccinationDue;
    if (specialNeeds !== undefined) pet.specialNeeds = specialNeeds;
    if (dietaryRequirements !== undefined) pet.dietaryRequirements = dietaryRequirements;
    if (behaviorNotes !== undefined) pet.behaviorNotes = behaviorNotes;
    if (petImage !== undefined) pet.petImage = petImage;
    if (emergencyContact !== undefined) pet.emergencyContact = emergencyContact;
    if (notes !== undefined) pet.notes = notes;
    if (status !== undefined) pet.status = status;

    pet.updatedBy = session.user.id;
    pet.lastUpdatedByAdmin = true;

    await pet.save();

    return NextResponse.json({
      success: true,
      message: 'Pet updated successfully',
      pet
    });
  } catch (error) {
    console.error('Error updating pet:', error);
    
    if (error.code === 11000 && error.keyPattern?.microchipNumber) {
      return NextResponse.json(
        { error: 'This microchip number is already registered' },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to update pet', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE - Delete pet (admin only)
export async function DELETE(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const isAdmin = ['admin', 'superAdmin'].includes(session.user.role);

    if (!isAdmin) {
      return NextResponse.json(
        { error: 'Forbidden - Only administrators can delete pet records' },
        { status: 403 }
      );
    }

    await dbConnect();

    const { id } = params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'Invalid pet ID' },
        { status: 400 }
      );
    }

    const pet = await OwnerPet.findById(id);

    if (!pet) {
      return NextResponse.json(
        { error: 'Pet not found' },
        { status: 404 }
      );
    }

    // Delete pet
    await OwnerPet.findByIdAndDelete(id);

    // Also delete all medical records for this pet
    await OwnerPetMedicalRecord.deleteMany({ ownerPetId: id });

    return NextResponse.json({
      success: true,
      message: 'Pet and all associated medical records deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting pet:', error);
    return NextResponse.json(
      { error: 'Failed to delete pet', details: error.message },
      { status: 500 }
    );
  }
}

