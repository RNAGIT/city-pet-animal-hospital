import { NextResponse } from 'next/server';
import { connectToDatabase, ObjectId } from '@/lib/mongodb';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

// GET export pets data
export async function GET(request) {
  try {
    // Check if user is admin
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'superAdmin') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format') || 'json'; // json, excel, pdf
    const petIds = searchParams.get('petIds'); // comma-separated IDs for selected pets
    const status = searchParams.get('status');
    const type = searchParams.get('type');

    const { db } = await connectToDatabase();
    const pets = db.collection('pets');
    
    let query = {};
    
    // If specific pet IDs are provided
    if (petIds) {
      const idsArray = petIds.split(',').filter(id => ObjectId.isValid(id));
      query._id = { $in: idsArray.map(id => new ObjectId(id)) };
    } else {
      // Apply filters
      if (status && status !== 'all') {
        query.status = status;
      }
      if (type && type !== 'all') {
        query.type = type;
      }
    }

    const petList = await pets.find(query).sort({ createdAt: -1 }).toArray();
    
    if (format === 'json') {
      return NextResponse.json({
        success: true,
        data: petList,
        count: petList.length
      });
    }

    // For Excel format, return structured data that can be processed on frontend
    if (format === 'excel') {
      const excelData = petList.map(pet => ({
        'Pet ID': pet._id.toString(),
        'Name': pet.name,
        'Type': pet.type,
        'Breed': pet.breed,
        'Age': pet.age,
        'Gender': pet.gender,
        'Size': pet.size,
        'Color': pet.color || '',
        'Status': pet.status,
        'Adoption Fee': pet.adoptionFee,
        'Good with Kids': pet.goodWithKids ? 'Yes' : 'No',
        'Good with Pets': pet.goodWithPets ? 'Yes' : 'No',
        'House Trained': pet.houseTrained ? 'Yes' : 'No',
        'Special Needs': pet.specialNeeds ? 'Yes' : 'No',
        'Energy Level': pet.energyLevel || '',
        'Temperament': pet.temperament || '',
        'Vaccinations': pet.vaccinations || '',
        'Medical Conditions': pet.medicalConditions || '',
        'Medications': pet.medications || '',
        'Last Vet Visit': pet.lastVetVisit ? new Date(pet.lastVetVisit).toLocaleDateString() : '',
        'Veterinarian': pet.veterinarian || '',
        'Medical Notes': pet.medicalInfo || '',
        'Story': pet.story || '',
        'Date Added': pet.createdAt ? new Date(pet.createdAt).toLocaleDateString() : '',
        'Last Updated': pet.updatedAt ? new Date(pet.updatedAt).toLocaleDateString() : ''
      }));

      return NextResponse.json({
        success: true,
        data: excelData,
        filename: `pets_export_${new Date().toISOString().split('T')[0]}.xlsx`,
        count: excelData.length
      });
    }

    // For PDF format, return data optimized for PDF generation
    if (format === 'pdf') {
      const pdfData = petList.map(pet => ({
        id: pet._id.toString(),
        name: pet.name,
        type: pet.type,
        breed: pet.breed,
        age: pet.age,
        gender: pet.gender,
        size: pet.size,
        color: pet.color || '',
        status: pet.status,
        adoptionFee: pet.adoptionFee,
        goodWithKids: pet.goodWithKids,
        goodWithPets: pet.goodWithPets,
        houseTrained: pet.houseTrained,
        specialNeeds: pet.specialNeeds,
        energyLevel: pet.energyLevel || '',
        temperament: pet.temperament || '',
        medicalInfo: pet.medicalInfo || '',
        vaccinations: pet.vaccinations || '',
        medicalConditions: pet.medicalConditions || '',
        medications: pet.medications || '',
        lastVetVisit: pet.lastVetVisit || '',
        veterinarian: pet.veterinarian || '',
        story: pet.story || '',
        mainImage: pet.images && pet.images.length > 0 ? pet.images[0] : null,
        dateAdded: pet.createdAt ? new Date(pet.createdAt).toLocaleDateString() : '',
        lastUpdated: pet.updatedAt ? new Date(pet.updatedAt).toLocaleDateString() : ''
      }));

      return NextResponse.json({
        success: true,
        data: pdfData,
        filename: `pets_export_${new Date().toISOString().split('T')[0]}.pdf`,
        count: pdfData.length
      });
    }

    return NextResponse.json(
      { success: false, error: 'Invalid export format' },
      { status: 400 }
    );
    
  } catch (error) {
    console.error('Error exporting pets:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to export pets' },
      { status: 500 }
    );
  }
}
