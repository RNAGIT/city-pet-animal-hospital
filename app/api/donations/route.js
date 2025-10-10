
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

    // Check if user is banned from making donations (check both user account and donor ban list)
    const User = (await import('@/lib/models/User')).default;
    const user = await User.findOne({ email: session.user.email });
    
    if (user && user.status === 'Banned') {
      return NextResponse.json(
        { error: 'You are banned from making donations. Please contact support if you believe this is an error.' },
        { status: 403 }
      );
    }

    // Parse form data
    const formData = await request.formData();

    // Check if donor email is in banned donors list
    const { db } = await import('@/lib/mongodb').then(m => m.connectToDatabase());
    const donorEmail = formData.get('email');
    
    const bannedDonor = await db.collection("bannedDonors").findOne({ email: donorEmail });
    if (bannedDonor) {
      return NextResponse.json(
        { error: `You are banned from making donations. Reason: ${bannedDonor.reason}. Please contact support if you believe this is an error.` },
        { status: 403 }
      );
    }
    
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

    // Handle single receipt file upload
    const receiptFile = formData.get('files'); // Get single file
    let uploadedReceipt = null;

    if (receiptFile && receiptFile.name) {
      // Validate file type - only allow images
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(receiptFile.type)) {
        return NextResponse.json(
          { error: 'Only image files are allowed for receipts (JPEG, PNG, GIF, WEBP)' },
          { status: 400 }
        );
      }

      // Validate file size (max 5MB)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (receiptFile.size > maxSize) {
        return NextResponse.json(
          { error: 'Receipt file size must be less than 5MB' },
          { status: 400 }
        );
      }

      try {
        // Convert file to buffer for Cloudinary upload
        const buffer = await receiptFile.arrayBuffer();
        const base64Buffer = `data:${receiptFile.type};base64,${Buffer.from(buffer).toString('base64')}`;
        
        // Upload single file to Cloudinary
        const { uploadDonationFile } = await import('@/lib/cloudinary');
        const uploadResult = await uploadDonationFile(base64Buffer, receiptFile.name, 'petcare/receipts');
        
        if (uploadResult.success) {
          uploadedReceipt = {
            originalName: uploadResult.originalName,
            cloudinaryUrl: uploadResult.url,
            cloudinaryPublicId: uploadResult.publicId,
            uploadedAt: uploadResult.uploadedAt
          };
        } else {
          console.error('Receipt upload failed:', uploadResult.error);
          // Continue with donation creation even if file upload fails
          // Receipt can be uploaded later by admin if needed
        }
      } catch (error) {
        console.error('Error processing receipt file:', error);
        // Continue with donation creation
      }
    }

    // Create donation in database
    const donation = new Donation({
      ...donationData,
      receipt: uploadedReceipt,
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
        receiptUploaded: !!uploadedReceipt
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

// GET - Retrieve donations (allow users to see their own donations, admins see all)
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

    // If user is admin/superAdmin, show all donations
    // If user is regular user, only show their own donations
    if (session.user.role === 'admin' || session.user.role === 'superAdmin') {
      const donations = await Donation.getFilteredDonations(filters);

      // Get ban status from bannedDonors collection for each donation
      const { db } = await import('@/lib/mongodb').then(m => m.connectToDatabase());
      const donationsWithBanStatus = await Promise.all(
        donations.map(async (donation) => {
          try {
            // Check if donor email is in bannedDonors collection
            const bannedDonor = await db.collection("bannedDonors").findOne({ email: donation.email });
            
            return {
              ...donation.toObject(),
              isBanned: !!bannedDonor,
              banReason: bannedDonor ? bannedDonor.reason : null,
              bannedAt: bannedDonor ? bannedDonor.bannedAt : null
            };
          } catch (error) {
            console.error(`Error checking ban status for ${donation.email}:`, error);
            return {
              ...donation.toObject(),
              isBanned: false,
              banReason: null,
              bannedAt: null
            };
          }
        })
      );

      return NextResponse.json({
        success: true,
        donations: donationsWithBanStatus,
        total: donationsWithBanStatus.length
      });
    } else {
      // Regular user - only show their own donations
      const userEmail = session.user.email;
      const userDonations = await Donation.find({ email: userEmail }).sort({ submittedAt: -1 });
      
      return NextResponse.json({
        success: true,
        donations: userDonations,
        total: userDonations.length
      });
    }

  } catch (error) {
    console.error('Get donations error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve donations', details: error.message },
      { status: 500 }
    );
  }
}


