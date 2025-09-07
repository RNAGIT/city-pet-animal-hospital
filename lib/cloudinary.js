// Cloudinary configuration and utilities
import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary - these will need to be set in environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Upload image to Cloudinary
export async function uploadImageToCloudinary(imageFile, folder = 'petcare/pets') {
  try {
    const result = await cloudinary.uploader.upload(imageFile, {
      folder: folder,
      resource_type: 'image',
      transformation: [
        { width: 800, height: 600, crop: 'limit' },
        { quality: 'auto:good' },
        { format: 'webp' }
      ]
    });

    return {
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height
    };
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Delete image from Cloudinary
export async function deleteImageFromCloudinary(publicId) {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return {
      success: result.result === 'ok',
      result: result.result
    };
  } catch (error) {
    console.error('Cloudinary delete error:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Upload multiple images
export async function uploadMultipleImages(imageFiles, folder = 'petcare/pets') {
  try {
    const uploadPromises = imageFiles.map(file => uploadImageToCloudinary(file, folder));
    const results = await Promise.all(uploadPromises);
    
    const successfulUploads = results.filter(result => result.success);
    const failedUploads = results.filter(result => !result.success);
    
    return {
      success: failedUploads.length === 0,
      uploaded: successfulUploads,
      failed: failedUploads,
      urls: successfulUploads.map(upload => upload.url)
    };
  } catch (error) {
    console.error('Multiple upload error:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Generate optimized image URL with transformations
export function getOptimizedImageUrl(publicId, options = {}) {
  const {
    width = 400,
    height = 300,
    crop = 'fill',
    quality = 'auto:good',
    format = 'webp'
  } = options;

  return cloudinary.url(publicId, {
    transformation: [
      { width, height, crop },
      { quality },
      { format }
    ]
  });
}

// Upload donation receipt images to Cloudinary
export async function uploadDonationFile(fileBuffer, originalName, folder = 'petcare/receipts') {
  try {
    const result = await cloudinary.uploader.upload(fileBuffer, {
      folder: folder,
      resource_type: 'image', // Only allow images
      use_filename: true,
      unique_filename: true,
      overwrite: false,
      // For receipt images, optimize for readability and size
      transformation: [
        { width: 1200, height: 1600, crop: 'limit' }, // Limit max dimensions
        { quality: 'auto:good' },
        { format: 'auto' }
      ]
    });

    return {
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
      originalName: originalName,
      format: result.format,
      size: result.bytes,
      uploadedAt: new Date(result.created_at)
    };
  } catch (error) {
    console.error('Cloudinary receipt upload error:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Upload multiple donation files
export async function uploadMultipleDonationFiles(fileBuffers, folder = 'petcare/donations') {
  try {
    const uploadPromises = fileBuffers.map(({ buffer, originalName }) => 
      uploadDonationFile(buffer, originalName, folder)
    );
    const results = await Promise.all(uploadPromises);
    
    const successfulUploads = results.filter(result => result.success);
    const failedUploads = results.filter(result => !result.success);
    
    return {
      success: failedUploads.length === 0,
      uploaded: successfulUploads,
      failed: failedUploads,
      totalUploaded: successfulUploads.length,
      totalFailed: failedUploads.length
    };
  } catch (error) {
    console.error('Multiple donation files upload error:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Delete donation file from Cloudinary
export async function deleteDonationFile(publicId) {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return {
      success: result.result === 'ok',
      result: result.result
    };
  } catch (error) {
    console.error('Cloudinary donation file delete error:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Get file details from Cloudinary (useful for admin viewing)
export async function getDonationFileDetails(publicId) {
  try {
    const result = await cloudinary.api.resource(publicId);
    return {
      success: true,
      details: {
        publicId: result.public_id,
        format: result.format,
        size: result.bytes,
        url: result.secure_url,
        createdAt: result.created_at,
        width: result.width,
        height: result.height,
        resourceType: result.resource_type
      }
    };
  } catch (error) {
    console.error('Cloudinary get donation file details error:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

export default cloudinary;
