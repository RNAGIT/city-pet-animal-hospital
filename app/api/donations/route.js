
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]/route';
import connectToMongoose from '@/lib/mongoose';
import Donation from '@/lib/models/Donation';
import User from '@/lib/models/User'; // Import User model to register it
import { uploadMultipleDonationFiles } from '@/lib/cloudinary';

// POST - Create new donation
export async function POST(request) {
  try {
    // Check if user is authenticated
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    await connectToMongoose();

    // Parse form data
    const formData = await request.formData();
    
    // Extract donation data
    const donationData = {
      firstName: formData.get('firstName'),
      lastName: formData.get('lastName'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      category: formData.get('category'),
    };

    // Validate required fields
    if (!donationData.firstName || !donationData.lastName || !donationData.email || !donationData.category) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Category-specific data handling
    if (donationData.category === 'cash') {
      donationData.donationType = formData.get('donationType');
      donationData.amount = parseFloat(formData.get('amount'));
      donationData.currency = formData.get('currency') || 'LKR';

      // Validate cash donation fields
      if (!donationData.donationType || !donationData.amount || donationData.amount <= 0) {
        return NextResponse.json(
          { error: 'Invalid cash donation data' },
          { status: 400 }
        );
      }
    } else if (donationData.category === 'non-cash') {
      // Parse items from form data
      const itemsJson = formData.get('items');
      if (itemsJson) {
        try {
          donationData.items = JSON.parse(itemsJson);
        } catch (error) {
          return NextResponse.json(
            { error: 'Invalid items data format' },
            { status: 400 }
          );
        }
      }
      
      donationData.description = formData.get('description');
      donationData.deliveryMethod = formData.get('deliveryMethod');

      // Validate non-cash donation fields
      if (!donationData.items || donationData.items.length === 0) {
        return NextResponse.json(
          { error: 'At least one item is required for non-cash donation' },
          { status: 400 }
        );
      }

      if (!donationData.deliveryMethod) {
        return NextResponse.json(
          { error: 'Delivery method is required for non-cash donation' },
          { status: 400 }
        );
      }
    }

    // Handle file uploads (payment slips)
    const files = formData.getAll('files');
    let uploadedFiles = [];

    if (files && files.length > 0) {
      // Convert files to buffers for Cloudinary upload
      const fileBuffers = await Promise.all(
        files.map(async (file) => {
          const buffer = await file.arrayBuffer();
          return {
            buffer: `data:${file.type};base64,${Buffer.from(buffer).toString('base64')}`,
            originalName: file.name
          };
        })
      );

      // Upload to Cloudinary
      const uploadResult = await uploadMultipleDonationFiles(fileBuffers);
      
      if (uploadResult.success) {
        uploadedFiles = uploadResult.uploaded.map(upload => ({
          originalName: upload.originalName,
          cloudinaryUrl: upload.url,
          cloudinaryPublicId: upload.publicId,
          uploadedAt: upload.uploadedAt
        }));
      } else {
        console.error('File upload failed:', uploadResult.error);
        // Continue with donation creation even if file upload fails
        // Files can be uploaded later by admin if needed
      }
    }

    // Create donation in database
    const donation = new Donation({
      ...donationData,
      paymentSlips: uploadedFiles,
      status: 'pending'
    });

    await donation.save();

    return NextResponse.json({
      success: true,
      message: 'Donation submitted successfully',
      donationId: donation._id,
      data: {
        id: donation._id,
        category: donation.category,
        status: donation.status,
        submittedAt: donation.submittedAt,
        filesUploaded: uploadedFiles.length
      }
    }, { status: 201 });

  } catch (error) {
    console.error('Donation submission error:', error);
    return NextResponse.json(
      { error: 'Failed to submit donation', details: error.message },
      { status: 500 }
    );
  }
}

// GET - Retrieve donations (temporarily allowing all authenticated users)
export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    
    console.log('Session debug:', {
      hasSession: !!session,
      userEmail: session?.user?.email,
      userRole: session?.user?.role,
      fullUser: session?.user
    });
    
    if (!session) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }
    
    // Check for admin or superAdmin role
    if (!session.user.role || !['admin', 'superAdmin'].includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    await connectToMongoose();

    const { searchParams } = new URL(request.url);
    const filters = {
      status: searchParams.get('status'),
      category: searchParams.get('category'),
      dateFrom: searchParams.get('dateFrom'),
      dateTo: searchParams.get('dateTo')
    };

    // Remove null/undefined filters
    Object.keys(filters).forEach(key => {
      if (!filters[key]) delete filters[key];
    });

    const donations = await Donation.getFilteredDonations(filters);

    return NextResponse.json({
      success: true,
      donations: donations,
      total: donations.length
    });

  } catch (error) {
    console.error('Get donations error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve donations', details: error.message },
      { status: 500 }
    );
  }
}


