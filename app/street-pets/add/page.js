"use client";
import { SessionProvider } from "next-auth/react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import {
  Dog, MapPin, Phone, Mail, Upload, AlertCircle, ArrowLeft, Save,
  Home, ChevronRight, User, Activity, Info, X
} from "lucide-react";
import { validateEmail, validatePhone, sanitizePhoneInput } from '@/lib/validation-utils';

export default function AddStreetDogPage() {
  return (
    <SessionProvider>
      <AddStreetDogContent />
    </SessionProvider>
  );
}

function AddStreetDogContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [formData, setFormData] = useState({
    petName: '',
    petType: 'Dog',
    breed: 'Mixed/Unknown',
    age: '',
    gender: '',
    size: 'Medium',
    color: '',
    description: '',
    location: '',
    specialNeeds: '',
    contactName: '',
    contactEmail: '',
    contactPhone: ''
  });
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  // Redirect if not logged in
  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#6D9886]"></div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    router.push('/login');
    return null;
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length + images.length > 4) {
      setErrorMessage('Maximum 4 images allowed');
      setShowErrorModal(true);
      return;
    }

    setImages(prev => [...prev, ...files]);

    // Create previews
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews(prev => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.petName || !formData.gender || !formData.description || !formData.location) {
      setErrorMessage('Please fill in all required fields: Pet Name, Gender, Description, and Location');
      setShowErrorModal(true);
      return;
    }

    if (!formData.contactPhone) {
      setErrorMessage('Contact phone number is required for potential adopters to reach you');
      setShowErrorModal(true);
      return;
    }

    // Validate phone number
    const phoneValidation = validatePhone(formData.contactPhone);
    if (!phoneValidation.isValid) {
      setErrorMessage(phoneValidation.message);
      setShowErrorModal(true);
      return;
    }

    // Validate email if provided
    if (formData.contactEmail) {
      const emailValidation = validateEmail(formData.contactEmail);
      if (!emailValidation.isValid) {
        setErrorMessage(emailValidation.message);
        setShowErrorModal(true);
        return;
      }
    }

    if (images.length < 2) {
      setErrorMessage('Please upload at least 2 images');
      setShowErrorModal(true);
      return;
    }

    if (images.length > 4) {
      setErrorMessage('Maximum 4 images allowed');
      setShowErrorModal(true);
      return;
    }

    setSubmitting(true);

    try {
      const submitData = new FormData();
      
      // Add all form fields
      Object.keys(formData).forEach(key => {
        submitData.append(key, formData[key]);
      });

      // Add images
      images.forEach((image) => {
        submitData.append('images', image);
      });

      const response = await fetch('/api/street-pets', {
        method: 'POST',
        body: submitData
      });

      const data = await response.json();

      if (data.success) {
        setShowSuccessModal(true);
        // Redirect after 2 seconds
        setTimeout(() => {
          router.push('/street-pets/browse');
        }, 2000);
      } else {
        setErrorMessage(data.error || 'Failed to post listing');
        setShowErrorModal(true);
      }
    } catch (error) {
      console.error('Error posting street pet:', error);
      setErrorMessage('An error occurred while posting the listing');
      setShowErrorModal(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-amber-50 to-orange-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500 text-gray-900">
        <div className="max-w-4xl mx-auto px-3 sm:px-4 md:px-6 py-6 sm:py-8 md:py-12">
          {/* Breadcrumb */}
          <div className="flex items-center space-x-2 text-sm mb-4">
            <Link href="/" className="hover:underline flex items-center">
              <Home className="h-4 w-4 mr-1" />
              Home
            </Link>
            <ChevronRight className="h-4 w-4" />
            <Link href="/street-pets" className="hover:underline">
              Street Pets
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span>Post a Pet</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black mb-2 sm:mb-3 font-['Poppins']">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-yellow-50 to-white">
                  Post a Street Pet
                </span>
              </h1>
              <p className="text-sm sm:text-base md:text-lg text-yellow-100 font-semibold">
                🐾 Help a precious pet find their forever home
              </p>
            </div>
            <Link
              href="/street-pets/browse"
              className="flex items-center space-x-2 bg-white text-amber-600 hover:bg-yellow-50 px-4 sm:px-5 py-2 sm:py-3 rounded-xl sm:rounded-2xl transition-all text-sm sm:text-base font-semibold shadow-lg hover:shadow-xl touch-manipulation min-h-[44px]"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>Back</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-4xl mx-auto px-3 sm:px-4 md:px-6 py-6 sm:py-8 md:py-12">
        <form onSubmit={handleSubmit} className="bg-white rounded-xl sm:rounded-2xl shadow-xl p-4 sm:p-6 md:p-8">
          {/* Disclaimer */}
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6 sm:mb-8 rounded">
            <div className="flex items-start">
              <AlertCircle className="h-5 w-5 text-yellow-700 flex-shrink-0 mt-0.5" />
              <div className="ml-3">
                <p className="text-sm text-yellow-800">
                  <strong>Important:</strong> By posting this listing, you agree to respond to inquiries 
                  and facilitate responsible adoption. City Pet Animal Hospital is not responsible for 
                  the adoption process or any issues that may arise.
                </p>
              </div>
            </div>
          </div>

          {/* Pet Information */}
          <div className="mb-8">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 flex items-center font-['Poppins']">
              <Dog className="h-6 w-6 sm:h-7 sm:w-7 mr-2 sm:mr-3 text-[#6D9886]" />
                  Pet Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Pet Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="petName"
                  value={formData.petName}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm sm:text-base touch-manipulation bg-white"
                  placeholder="e.g., Max, Bella, Whiskers, Fluffy"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Pet Type <span className="text-red-500">*</span>
                </label>
                <select
                  name="petType"
                  value={formData.petType}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm sm:text-base touch-manipulation bg-white"
                >
                  <option value="Dog">Dog</option>
                  <option value="Cat">Cat</option>
                  <option value="Rabbit">Rabbit</option>
                  <option value="Bird">Bird</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Breed
                </label>
                <input
                  type="text"
                  name="breed"
                  value={formData.breed}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm sm:text-base touch-manipulation bg-white"
                  placeholder="e.g., Mixed, Labrador, Unknown"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Gender <span className="text-red-500">*</span>
                </label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886]/20 text-sm sm:text-base touch-manipulation min-h-[48px]"
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Unknown">Unknown</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Size <span className="text-red-500">*</span>
                </label>
                <select
                  name="size"
                  value={formData.size}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886]/20 text-sm sm:text-base touch-manipulation min-h-[48px]"
                >
                  <option value="Small">Small (0-10 kg)</option>
                  <option value="Medium">Medium (10-25 kg)</option>
                  <option value="Large">Large (25-40 kg)</option>
                  <option value="Extra Large">Extra Large (40+ kg)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Age (Approximate)
                </label>
                <input
                  type="text"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm sm:text-base touch-manipulation bg-white"
                  placeholder="e.g., 2 years, 6 months, Puppy"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Color
                </label>
                <input
                  type="text"
                  name="color"
                  value={formData.color}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm sm:text-base touch-manipulation bg-white"
                  placeholder="e.g., Brown, Black, White"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Location <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm sm:text-base touch-manipulation bg-white"
                  placeholder="e.g., Colombo 07, Near Galle Fort"
                />
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div className="mb-8">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 flex items-center font-['Poppins']">
              <Info className="h-6 w-6 sm:h-7 sm:w-7 mr-2 sm:mr-3 text-[#6D9886]" />
              Additional Information
            </h2>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Special Needs / Notes
              </label>
              <textarea
                name="specialNeeds"
                value={formData.specialNeeds}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm sm:text-base resize-none touch-manipulation bg-white"
                placeholder="Any special needs or important notes potential adopters should know about..."
              />
            </div>
          </div>

          {/* Description */}
          <div className="mb-8">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 flex items-center font-['Poppins']">
              <Info className="h-6 w-6 sm:h-7 sm:w-7 mr-2 sm:mr-3 text-[#6D9886]" />
              Description <span className="text-red-500">*</span>
            </h2>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows={5}
              className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm sm:text-base resize-none touch-manipulation bg-white"
              placeholder="Describe the pet's temperament, behavior, how you found them, why they need a home, etc. Be detailed and honest to help potential adopters make informed decisions."
            />
            <p className="text-xs text-gray-500 mt-2">
              Be detailed and honest. This helps potential adopters make informed decisions.
            </p>
          </div>

          {/* Photos */}
          <div className="mb-8">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 flex items-center font-['Poppins']">
              <Upload className="h-6 w-6 sm:h-7 sm:w-7 mr-2 sm:mr-3 text-[#6D9886]" />
              Photos (2-4 Required)
            </h2>

            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-4 rounded">
              <p className="text-sm text-blue-800">
                <strong>Supported formats:</strong> JPEG, PNG, GIF, WebP, AVIF, BMP, SVG
              </p>
              <p className="text-xs text-blue-600 mt-1">
                ⚠️ AVIF format is not supported. Please convert AVIF images to JPEG, PNG, GIF, WebP before uploading.
              </p>
            </div>

            <div className="space-y-4">
              {/* Image Previews */}
              {imagePreviews.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={preview}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-24 sm:h-32 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-1 right-1 bg-red-500 text-white p-1.5 rounded-full hover:bg-red-600 transition-all opacity-0 group-hover:opacity-100"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Upload Button */}
              {images.length < 4 && (
                <label className="flex flex-col items-center justify-center w-full h-32 sm:h-40 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-[#6D9886] hover:bg-gray-50 transition-all touch-manipulation">
                  <Upload className="h-8 w-8 sm:h-10 sm:w-10 text-gray-400 mb-2" />
                  <span className="text-sm sm:text-base text-gray-600">Click to upload photos</span>
                  <span className="text-xs text-gray-500 mt-1">{4 - images.length} remaining</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {/* Contact Information */}
          <div className="mb-8">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 flex items-center font-['Poppins']">
              <User className="h-6 w-6 sm:h-7 sm:w-7 mr-2 sm:mr-3 text-[#6D9886]" />
              Your Contact Information
            </h2>

            <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-6 rounded">
              <p className="text-sm text-blue-800">
                Your contact information will be shared with interested adopters. You can use your account details or provide different contact information.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Contact Name
                </label>
                <input
                  type="text"
                  name="contactName"
                  value={formData.contactName}
                  onChange={handleChange}
                  placeholder={session?.user?.name || 'Your name'}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-[#6D9886] text-sm sm:text-base touch-manipulation"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Contact Phone <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  name="contactPhone"
                  value={formData.contactPhone}
                  onChange={(e) => {
                    const sanitized = sanitizePhoneInput(e.target.value);
                    setFormData(prev => ({ ...prev, contactPhone: sanitized }));
                    if (sanitized) {
                      const validation = validatePhone(sanitized);
                      setPhoneError(validation.isValid ? '' : validation.message);
                    } else {
                      setPhoneError('');
                    }
                  }}
                  onBlur={(e) => {
                    if (e.target.value) {
                      const validation = validatePhone(e.target.value);
                      setPhoneError(validation.isValid ? '' : validation.message);
                    }
                  }}
                  required
                  maxLength={12}
                  className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none text-sm sm:text-base touch-manipulation ${
                    phoneError ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-[#6D9886]'
                  }`}
                  placeholder="+94771234567 (9 digits after +94)"
                />
                {phoneError && (
                  <p className="mt-1 text-xs text-red-600 flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    {phoneError}
                  </p>
                )}
                {!phoneError && formData.contactPhone && formData.contactPhone.length === 12 && (
                  <p className="mt-1 text-xs text-green-600">✓ Valid Sri Lankan phone number</p>
                )}
                {(!formData.contactPhone || formData.contactPhone.length < 12) && !phoneError && (
                  <p className="mt-1 text-xs text-gray-500">
                    Required format: +94 followed by 9 digits (e.g., +94771234567)
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Contact Email
                </label>
                <input
                  type="email"
                  name="contactEmail"
                  value={formData.contactEmail}
                  onChange={(e) => {
                    handleChange(e);
                    if (e.target.value) {
                      const validation = validateEmail(e.target.value);
                      setEmailError(validation.isValid ? '' : validation.message);
                    } else {
                      setEmailError('');
                    }
                  }}
                  onBlur={(e) => {
                    if (e.target.value) {
                      const validation = validateEmail(e.target.value);
                      setEmailError(validation.isValid ? '' : validation.message);
                    }
                  }}
                  placeholder={session?.user?.email || 'your.email@example.com'}
                  className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none text-sm sm:text-base touch-manipulation ${
                    emailError ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-[#6D9886]'
                  }`}
                />
                {emailError && (
                  <p className="mt-1 text-xs text-red-600 flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    {emailError}
                  </p>
                )}
                {!emailError && formData.contactEmail && (
                  <p className="mt-1 text-xs text-green-600">✓ Valid email format</p>
                )}
              </div>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-6 border-t">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white py-3 sm:py-4 rounded-xl font-bold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 touch-manipulation min-h-[48px] text-sm sm:text-base"
            >
              {submitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Posting...</span>
                </>
              ) : (
                <>
                  <Save className="h-5 w-5 sm:h-6 sm:w-6" />
                  <span>Post Street Pet Listing</span>
                </>
              )}
            </button>
            
            <Link
              href="/street-pets/browse"
              className="flex-1 bg-gray-200 text-gray-800 py-3 sm:py-4 rounded-xl font-bold hover:bg-gray-300 transition-all flex items-center justify-center space-x-2 touch-manipulation min-h-[48px] text-sm sm:text-base"
            >
              <ArrowLeft className="h-5 w-5 sm:h-6 sm:w-6" />
              <span>Cancel</span>
            </Link>
          </div>
        </form>
      </div>

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full transform transition-all animate-in fade-in zoom-in duration-300">
            {/* Success Icon */}
            <div className="flex justify-center pt-8">
              <div className="bg-gradient-to-br from-green-400 to-emerald-500 rounded-full p-6 shadow-lg animate-bounce">
                <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>

            {/* Content */}
            <div className="p-8 text-center">
              <h3 className="text-2xl font-bold text-gray-900 mb-3 font-['Poppins']">
                🎉 Posted Successfully!
              </h3>
              <p className="text-gray-600 text-lg mb-2">
                Your pet listing has been published!
              </p>
              <p className="text-sm text-gray-500">
                Redirecting to browse page...
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error Modal */}
      {showErrorModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full transform transition-all animate-in fade-in zoom-in duration-300">
            {/* Error Icon */}
            <div className="flex justify-center pt-8">
              <div className="bg-gradient-to-br from-red-400 to-red-500 rounded-full p-6 shadow-lg">
                <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
            </div>

            {/* Content */}
            <div className="p-8 text-center">
              <h3 className="text-2xl font-bold text-gray-900 mb-3 font-['Poppins']">
                Oops!
              </h3>
              <p className="text-gray-600 text-lg mb-6">
                {errorMessage}
              </p>

              {/* OK Button */}
              <button
                onClick={() => setShowErrorModal(false)}
                className="w-full bg-gradient-to-r from-red-500 to-red-600 text-white py-3 rounded-xl hover:shadow-xl transition-all font-bold text-lg"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

