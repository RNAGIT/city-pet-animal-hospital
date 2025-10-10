import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]/route';
import connectToMongoose from '@/lib/mongoose';
import StreetPet from '@/lib/models/StreetPet';

// GET - Get all street dogs (with filters)
export async function GET(request) {
  try {
    await connectToMongoose();

    const { searchParams } = new URL(request.url);
    const filters = {
      location: searchParams.get('location'),
      gender: searchParams.get('gender'),
      size: searchParams.get('size'),
      status: searchParams.get('status') || 'Available'
    };

    // Remove null/undefined filters
    Object.keys(filters).forEach(key => {
      if (!filters[key] || filters[key] === 'all') delete filters[key];
    });

    let query = {};
    if (filters.status) query.status = filters.status;
    if (filters.location) query.location = new RegExp(filters.location, 'i');
    if (filters.gender) query.gender = filters.gender;
    if (filters.size) query.size = filters.size;

    console.log('Street Pets Query:', query); // Debug log
    
    const streetPets = await StreetPet.find(query)
      .sort({ postedAt: -1 });
    
    console.log('Found street pets:', streetPets.length); // Debug log

    return NextResponse.json({
      success: true,
      streetPets,
      total: streetPets.length
    });

  } catch (error) {
    console.error('Get street dogs error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve street dogs', details: error.message },
      { status: 500 }
    );
  }
}

// POST - Create new street dog listing
export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { error: 'Authentication required. Please login to post a street dog listing.' },
        { status: 401 }
      );
    }

    await connectToMongoose();

    const formData = await request.formData();
    
    // Extract street pet data
    const streetPetData = {
      petName: formData.get('petName'),
      petType: formData.get('petType') || 'Dog',
      breed: formData.get('breed') || 'Mixed/Unknown',
      age: formData.get('age'),
      gender: formData.get('gender'),
      size: formData.get('size') || 'Medium',
      color: formData.get('color'),
      description: formData.get('description'),
      location: formData.get('location'),
      specialNeeds: formData.get('specialNeeds'),
      postedBy: {
        userId: session.user.id,
        name: formData.get('contactName') || session.user.name,
        email: formData.get('contactEmail') || session.user.email,
        phone: formData.get('contactPhone') || formData.get('phone') || ''
      }
    };

    // Validate required fields
    if (!streetPetData.petName || !streetPetData.gender || !streetPetData.description || !streetPetData.location) {
      return NextResponse.json(
        { error: 'Missing required fields: Pet name, gender, description, and location are required.' },
        { status: 400 }
      );
    }

    if (!streetPetData.postedBy.phone) {
      return NextResponse.json(
        { error: 'Contact phone number is required for potential adopters to reach you.' },
        { status: 400 }
      );
    }

    // Handle image uploads
    const imageFiles = formData.getAll('images');
    let uploadedImages = [];

    console.log('📸 Received images:', imageFiles.length); // Debug

    if (imageFiles && imageFiles.length > 0) {
      for (const imageFile of imageFiles) {
        console.log('Processing image:', imageFile.name, imageFile.size); // Debug
        if (imageFile && imageFile.name && imageFile.size > 0) {
          // Validate file type - AVIF not supported by Cloudinary in some cases
          const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
          if (!allowedTypes.includes(imageFile.type)) {
            console.log('⚠️ Unsupported image type:', imageFile.type, imageFile.name); // Debug
            console.log('   Supported: JPEG, PNG, GIF, WebP (AVIF not supported)'); // Debug
            continue; // Skip invalid files
          }

          // Validate file size (max 5MB)
          const maxSize = 5 * 1024 * 1024;
          if (imageFile.size > maxSize) {
            continue; // Skip large files
          }

          try {
            const buffer = await imageFile.arrayBuffer();
            const base64Buffer = `data:${imageFile.type};base64,${Buffer.from(buffer).toString('base64')}`;
            
            const { uploadDonationFile } = await import('@/lib/cloudinary');
            const uploadResult = await uploadDonationFile(base64Buffer, imageFile.name, 'petcare/street-pets');
            
            if (uploadResult.success) {
              uploadedImages.push({
                originalName: uploadResult.originalName,
                cloudinaryUrl: uploadResult.url,
                cloudinaryPublicId: uploadResult.publicId,
                uploadedAt: uploadResult.uploadedAt
              });
              console.log('✅ Image uploaded:', uploadResult.originalName); // Debug
            } else {
              console.log('❌ Image upload failed:', uploadResult); // Debug
            }
          } catch (error) {
            console.error('Error uploading image:', error);
          }
        }
      }
    }

    streetPetData.images = uploadedImages;
    console.log('📊 Total images to save:', uploadedImages.length); // Debug

    // Create street pet listing
    const streetPet = new StreetPet(streetPetData);
    await streetPet.save();

    console.log('✅ Street pet saved:', {
      id: streetPet._id,
      name: streetPet.petName,
      status: streetPet.status,
      images: streetPet.images?.length || 0,
      postedBy: streetPet.postedBy
    }); // Debug log

    return NextResponse.json({
      success: true,
      message: 'Street pet listing posted successfully',
      streetPet: {
        id: streetPet._id,
        petName: streetPet.petName,
        location: streetPet.location,
        postedAt: streetPet.postedAt
      }
    }, { status: 201 });

  } catch (error) {
    console.error('Street dog post error:', error);
    return NextResponse.json(
      { error: 'Failed to post street dog listing', details: error.message },
      { status: 500 }
    );
  }
}

