import { NextResponse } from 'next/server';
import { uploadImageToCloudinary, uploadMultipleImages } from '@/lib/cloudinary';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

export async function POST(request) {
  try {
    // Check if user is admin
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'superAdmin') {
      console.log('Upload authorization failed:', { session: !!session, userRole: session?.user?.role });
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const files = formData.getAll('images');
    
    if (!files || files.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No images provided' },
        { status: 400 }
      );
    }

    // Convert files to base64 for Cloudinary upload
    const imagePromises = files.map(async (file) => {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const base64 = `data:${file.type};base64,${buffer.toString('base64')}`;
      return base64;
    });

    const base64Images = await Promise.all(imagePromises);
    
    // Upload to Cloudinary
    if (base64Images.length === 1) {
      const result = await uploadImageToCloudinary(base64Images[0], 'petcare/pets');
      
      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        data: {
          url: result.url,
          publicId: result.publicId
        }
      });
    } else {
      const result = await uploadMultipleImages(base64Images, 'petcare/pets');
      
      if (!result.success) {
        return NextResponse.json(
          { success: false, error: 'Some uploads failed', details: result.failed },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        data: {
          urls: result.urls,
          uploaded: result.uploaded
        }
      });
    }
    
  } catch (error) {
    console.error('Error uploading images:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to upload images' },
      { status: 500 }
    );
  }
}
