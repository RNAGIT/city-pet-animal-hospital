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

export default cloudinary;
