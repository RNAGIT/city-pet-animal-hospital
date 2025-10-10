"use client";
import { SessionProvider } from "next-auth/react";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Dog, MapPin, Phone, Mail, Upload, AlertCircle, ArrowLeft, Save, Trash2,
  Home, ChevronRight, User, Activity, Info
} from "lucide-react";

export default function EditStreetDogPage() {
  return (
    <SessionProvider>
      <EditStreetDogContent />
    </SessionProvider>
  );
}

function EditStreetDogContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [streetDog, setStreetDog] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [formData, setFormData] = useState({
    petName: '',
    petType: 'Dog',
    breed: '',
    age: '',
    gender: '',
    size: '',
    color: '',
    description: '',
    location: '',
    specialNeeds: '',
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    status: 'Available'
  });

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push('/login');
    } else if (status === "authenticated") {
      fetchStreetDog();
    }
  }, [status]);

  const fetchStreetDog = async () => {
    try {
      const response = await fetch(`/api/street-pets/${params.id}`);
      const data = await response.json();

      if (data.success) {
        const dog = data.streetDog;
        
        // Check if user owns this listing or is admin
        const isOwner = dog.postedBy.userId.toString() === session.user.id;
        const isAdmin = session.user.role === 'admin' || session.user.role === 'superAdmin';
        
        if (!isOwner && !isAdmin) {
          setErrorMessage('You can only edit your own listings');
          setShowErrorModal(true);
          router.push('/street-pets/browse');
          return;
        }

        setStreetDog(dog);
        setFormData({
          petName: dog.petName || dog.dogName,
          petType: dog.petType || 'Dog',
          breed: dog.breed,
          age: dog.age || '',
          gender: dog.gender,
          size: dog.size,
          color: dog.color || '',
          description: dog.description,
          location: dog.location,
          specialNeeds: dog.specialNeeds || '',
          contactName: dog.postedBy.name,
          contactEmail: dog.postedBy.email,
          contactPhone: dog.postedBy.phone,
          status: dog.status
        });
      } else {
        setErrorMessage('Street pet listing not found');
        setShowErrorModal(true);
        router.push('/street-pets/browse');
      }
    } catch (error) {
      console.error('Error fetching street pet:', error);
      setErrorMessage('Failed to load street pet listing');
      setShowErrorModal(true);
      router.push('/street-pets/browse');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const response = await fetch(`/api/street-pets/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (data.success) {
        setSuccessMessage('Street pet listing updated successfully! ✅');
        setShowSuccessModal(true);
        // Redirect after 2 seconds
        setTimeout(() => {
          router.push('/street-pets/browse');
        }, 2000);
      } else {
        setErrorMessage(data.error || 'Failed to update listing');
        setShowErrorModal(true);
      }
    } catch (error) {
      console.error('Error updating street pet:', error);
      setErrorMessage('An error occurred while updating the listing');
      setShowErrorModal(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      const response = await fetch(`/api/street-pets/${params.id}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (data.success) {
        setShowDeleteConfirm(false);
        setSuccessMessage('Street pet listing deleted successfully! 🗑️');
        setShowSuccessModal(true);
        // Redirect after 2 seconds
        setTimeout(() => {
          router.push('/street-pets/browse');
        }, 2000);
      } else {
        setShowDeleteConfirm(false);
        setErrorMessage(data.error || 'Failed to delete listing');
        setShowErrorModal(true);
      }
    } catch (error) {
      console.error('Error deleting street pet:', error);
      setShowDeleteConfirm(false);
      setErrorMessage('An error occurred while deleting the listing');
      setShowErrorModal(true);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#6D9886]"></div>
      </div>
    );
  }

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
            <span>Edit Listing</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black mb-2 sm:mb-3 font-['Poppins']">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-yellow-50 to-white">
                  Edit Pet Listing
                </span>
              </h1>
              <p className="text-sm sm:text-base md:text-lg text-yellow-100 font-semibold">
                ✏️ Update your pet's information
              </p>
            </div>
            
            <button
              onClick={handleDelete}
              className="flex items-center justify-center space-x-2 bg-red-600 hover:bg-red-700 px-4 py-2 sm:py-3 rounded-xl transition-all font-semibold text-sm sm:text-base touch-manipulation min-h-[48px]"
            >
              <Trash2 className="h-5 w-5" />
              <span>Delete Listing</span>
            </button>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-4xl mx-auto px-3 sm:px-4 md:px-6 py-6 sm:py-8 md:py-12">
        <form onSubmit={handleSubmit} className="bg-white rounded-xl sm:rounded-2xl shadow-xl p-4 sm:p-6 md:p-8">
          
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
                  className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm sm:text-base touch-manipulation bg-white font-medium"
                />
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
                  className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm sm:text-base touch-manipulation bg-white font-medium"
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
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-[#6D9886] text-sm sm:text-base touch-manipulation min-h-[48px]"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Unknown">Unknown</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Size
                </label>
                <select
                  name="size"
                  value={formData.size}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-[#6D9886] text-sm sm:text-base touch-manipulation min-h-[48px]"
                >
                  <option value="Small">Small</option>
                  <option value="Medium">Medium</option>
                  <option value="Large">Large</option>
                  <option value="Extra Large">Extra Large</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Age
                </label>
                <input
                  type="text"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm sm:text-base touch-manipulation bg-white font-medium"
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
                  className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm sm:text-base touch-manipulation bg-white font-medium"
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
                  className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm sm:text-base touch-manipulation bg-white font-medium"
                />
              </div>
            </div>
          </div>

          {/* Status & Additional Info */}
          <div className="mb-8">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 flex items-center font-['Poppins']">
              <Info className="h-6 w-6 sm:h-7 sm:w-7 mr-2 sm:mr-3 text-[#6D9886]" />
              Status & Additional Information
            </h2>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Listing Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-[#6D9886] text-sm sm:text-base touch-manipulation min-h-[48px]"
                >
                  <option value="Available">Available for Adoption</option>
                  <option value="Adopted">Adopted</option>
                  <option value="Removed">Remove from Listings</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Special Needs / Notes
                </label>
                <textarea
                  name="specialNeeds"
                  value={formData.specialNeeds}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-[#6D9886] text-sm sm:text-base resize-none touch-manipulation"
                  placeholder="Any special needs or important notes..."
                />
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="mb-8">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 flex items-center font-['Poppins']">
              <Info className="h-6 w-6 sm:h-7 sm:w-7 mr-2 sm:mr-3 text-[#6D9886]" />
              Description
            </h2>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows={5}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-[#6D9886] text-sm sm:text-base resize-none touch-manipulation"
            />
          </div>

          {/* Contact Information */}
          <div className="mb-8">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 flex items-center font-['Poppins']">
              <User className="h-6 w-6 sm:h-7 sm:w-7 mr-2 sm:mr-3 text-[#6D9886]" />
              Contact Information
            </h2>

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
                  className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm sm:text-base touch-manipulation bg-white font-medium"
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
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm sm:text-base touch-manipulation bg-white font-medium"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Contact Email
                </label>
                <input
                  type="email"
                  name="contactEmail"
                  value={formData.contactEmail}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-amber-200 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm sm:text-base touch-manipulation bg-white font-medium"
                />
              </div>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-6 border-t">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white py-3 sm:py-4 rounded-xl font-bold hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center space-x-2 touch-manipulation min-h-[48px] text-sm sm:text-base"
            >
              {submitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Updating...</span>
                </>
              ) : (
                <>
                  <Save className="h-5 w-5 sm:h-6 sm:w-6" />
                  <span>Save Changes</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className="flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white py-3 sm:py-4 rounded-xl font-bold hover:shadow-lg transition-all flex items-center justify-center space-x-2 touch-manipulation min-h-[48px] text-sm sm:text-base"
            >
              <Trash2 className="h-5 w-5 sm:h-6 sm:w-6" />
              <span>Delete Listing</span>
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

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full transform transition-all animate-in fade-in zoom-in duration-300">
            {/* Warning Icon */}
            <div className="flex justify-center pt-8">
              <div className="bg-gradient-to-br from-red-400 to-red-500 rounded-full p-6 shadow-lg">
                <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
            </div>

            {/* Content */}
            <div className="p-8 text-center">
              <h3 className="text-2xl font-bold text-gray-900 mb-3 font-['Poppins']">
                Delete Pet Listing?
              </h3>
              <p className="text-gray-600 mb-2">
                Are you sure you want to delete this listing?
              </p>
              <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 mb-6">
                <p className="text-sm text-red-800 font-semibold">
                  ⚠️ This action cannot be undone!
                </p>
                <p className="text-xs text-red-600 mt-1">
                  All photos and information will be permanently deleted.
                </p>
              </div>

              {/* Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl hover:bg-gray-200 transition-all font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white py-3 rounded-xl hover:shadow-xl transition-all font-bold"
                >
                  Delete Forever
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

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
                Success!
              </h3>
              <p className="text-gray-600 text-lg mb-2">
                {successMessage}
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

