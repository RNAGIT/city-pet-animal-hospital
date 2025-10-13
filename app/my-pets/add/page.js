"use client";

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, PawPrint, Upload, Plus, X, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { validatePhone, sanitizePhoneInput } from '@/lib/validation-utils';

export default function AddPetPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [emergencyPhoneError, setEmergencyPhoneError] = useState('');

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  // Pet Details State
  const [petData, setPetData] = useState({
    petName: '',
    species: 'Dog',
    breed: '',
    age: '',
    ageUnit: 'years',
    dateOfBirth: '',
    gender: 'Male',
    color: '',
    weight: '',
    weightUnit: 'kg',
    microchipNumber: '',
    isSpayedNeutered: false,
    lastVaccinationDate: '',
    nextVaccinationDue: '',
    specialNeeds: '',
    dietaryRequirements: '',
    behaviorNotes: '',
    petImage: '',
    emergencyContact: {
      name: '',
      phone: '',
      relationship: ''
    },
    notes: ''
  });

  // Medical Conditions & Allergies
  const [medicalConditions, setMedicalConditions] = useState([]);
  const [currentCondition, setCurrentCondition] = useState('');
  const [allergies, setAllergies] = useState([]);
  const [currentAllergy, setCurrentAllergy] = useState('');

  // Current Medications
  const [currentMedications, setCurrentMedications] = useState([]);
  const [newMedication, setNewMedication] = useState({
    name: '',
    dosage: '',
    frequency: '',
    startDate: '',
    notes: ''
  });

  // Initial Medical Record
  const [initialRecord, setInitialRecord] = useState({
    reason: '',
    symptoms: [],
    diagnosis: '',
    treatment: '',
    vitalSigns: {
      temperature: '',
      weight: '',
      heartRate: '',
      respiratoryRate: ''
    },
    notes: ''
  });

  const [currentSymptom, setCurrentSymptom] = useState('');

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setPetData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleEmergencyContactChange = (e) => {
    const { name, value } = e.target;
    setPetData(prev => ({
      ...prev,
      emergencyContact: {
        ...prev.emergencyContact,
        [name]: value
      }
    }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size should be less than 5MB');
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);

    // Upload to cloudinary
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', 'your_preset'); // You'll need to configure this

      // For now, we'll use the preview as base64
      setPetData(prev => ({ ...prev, petImage: reader.result }));
    } catch (error) {
      console.error('Error uploading image:', error);
      setError('Failed to upload image');
    }
  };

  // Medical Conditions handlers
  const addMedicalCondition = () => {
    if (currentCondition.trim()) {
      setMedicalConditions(prev => [...prev, currentCondition.trim()]);
      setCurrentCondition('');
    }
  };

  const removeMedicalCondition = (index) => {
    setMedicalConditions(prev => prev.filter((_, i) => i !== index));
  };

  // Allergies handlers
  const addAllergy = () => {
    if (currentAllergy.trim()) {
      setAllergies(prev => [...prev, currentAllergy.trim()]);
      setCurrentAllergy('');
    }
  };

  const removeAllergy = (index) => {
    setAllergies(prev => prev.filter((_, i) => i !== index));
  };

  // Current Medications handlers
  const addCurrentMedication = () => {
    if (newMedication.name.trim() && newMedication.dosage.trim()) {
      setCurrentMedications(prev => [...prev, newMedication]);
      setNewMedication({
        name: '',
        dosage: '',
        frequency: '',
        startDate: '',
        notes: ''
      });
    }
  };

  const removeCurrentMedication = (index) => {
    setCurrentMedications(prev => prev.filter((_, i) => i !== index));
  };

  // Symptoms handlers
  const addSymptom = () => {
    if (currentSymptom.trim()) {
      setInitialRecord(prev => ({
        ...prev,
        symptoms: [...prev.symptoms, currentSymptom.trim()]
      }));
      setCurrentSymptom('');
    }
  };

  const removeSymptom = (index) => {
    setInitialRecord(prev => ({
      ...prev,
      symptoms: prev.symptoms.filter((_, i) => i !== index)
    }));
  };

  const handleInitialRecordChange = (e) => {
    const { name, value } = e.target;
    setInitialRecord(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleVitalSignsChange = (e) => {
    const { name, value } = e.target;
    setInitialRecord(prev => ({
      ...prev,
      vitalSigns: {
        ...prev.vitalSigns,
        [name]: value
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Validate required fields
      if (!petData.petName || !petData.breed || !petData.age) {
        throw new Error('Please fill in all required fields');
      }

      // Validate emergency contact phone if provided
      if (petData.emergencyContact.phone) {
        const phoneValidation = validatePhone(petData.emergencyContact.phone);
        if (!phoneValidation.isValid) {
          throw new Error(`Emergency Contact Phone: ${phoneValidation.message}`);
        }
      }

      // Prepare data for submission
      const submitData = {
        ...petData,
        medicalConditions,
        allergies,
        currentMedications,
        initialMedicalRecord: initialRecord.reason ? initialRecord : null
      };

      const response = await fetch('/api/owner-pets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(submitData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to register pet');
      }

      // Clear session storage flag so modal doesn't show again
      sessionStorage.removeItem('petPromptDismissed');

      // Redirect to my pets page
      router.push('/my-pets');
    } catch (error) {
      console.error('Error registering pet:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-amber-500 mx-auto"></div>
          <p className="mt-4 text-amber-700 font-semibold font-['Poppins']">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/my-pets"
            className="inline-flex items-center text-amber-600 hover:text-amber-700 mb-4 font-semibold transition-all hover:translate-x-1"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to My Pets
          </Link>
          <div className="flex items-center space-x-4 bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border-2 border-amber-200">
            <div className="bg-gradient-to-br from-amber-400 via-yellow-500 to-orange-400 p-4 rounded-2xl shadow-xl">
              <PawPrint className="h-10 w-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-amber-700 to-orange-600 bg-clip-text text-transparent font-['Poppins']">
                Register Your Pet
              </h1>
              <p className="text-gray-700 mt-1 font-medium">
                Add your pet's information and initial medical records
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border-2 border-red-300 text-red-700 px-4 py-3 rounded-xl mb-6 shadow-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Owner Information (Read-only) */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 border-2 border-amber-200 hover:shadow-2xl transition-all">
            <h2 className="text-xl font-bold text-amber-800 mb-4 flex items-center font-['Poppins']">
              <span className="bg-gradient-to-br from-amber-500 to-orange-500 text-white rounded-full w-10 h-10 flex items-center justify-center mr-3 text-sm shadow-lg">
                1
              </span>
              Owner Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Owner Name
                </label>
                <input
                  type="text"
                  value={session?.user?.name || ''}
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={session?.user?.email || ''}
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                />
              </div>
            </div>
          </div>

          {/* Pet Basic Information */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 border-2 border-amber-200 hover:shadow-2xl transition-all">
            <h2 className="text-xl font-bold text-amber-800 mb-4 flex items-center font-['Poppins']">
              <span className="bg-gradient-to-br from-amber-500 to-orange-500 text-white rounded-full w-10 h-10 flex items-center justify-center mr-3 text-sm shadow-lg">
                2
              </span>
              Pet Basic Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pet Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="petName"
                  value={petData.petName}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border-2 border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 bg-white/50 hover:bg-white transition-all"
                  placeholder="e.g., Max"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Species <span className="text-red-500">*</span>
                </label>
                <select
                  name="species"
                  value={petData.species}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border-2 border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 bg-white/50 hover:bg-white transition-all"
                >
                  <option value="Dog">Dog</option>
                  <option value="Cat">Cat</option>
                  <option value="Bird">Bird</option>
                  <option value="Rabbit">Rabbit</option>
                  <option value="Hamster">Hamster</option>
                  <option value="Guinea Pig">Guinea Pig</option>
                  <option value="Fish">Fish</option>
                  <option value="Turtle">Turtle</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Breed <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="breed"
                  value={petData.breed}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border-2 border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 bg-white/50 hover:bg-white transition-all"
                  placeholder="e.g., Golden Retriever"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gender <span className="text-red-500">*</span>
                </label>
                <select
                  name="gender"
                  value={petData.gender}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border-2 border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 bg-white/50 hover:bg-white transition-all"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Unknown">Unknown</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Age <span className="text-red-500">*</span>
                </label>
                <div className="flex space-x-2">
                  <input
                    type="number"
                    name="age"
                    value={petData.age}
                    onChange={handleInputChange}
                    required
                    min="0"
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#6D9886] focus:border-transparent"
                    placeholder="e.g., 2"
                  />
                  <select
                    name="ageUnit"
                    value={petData.ageUnit}
                    onChange={handleInputChange}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#6D9886] focus:border-transparent"
                  >
                    <option value="months">Months</option>
                    <option value="years">Years</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date of Birth
                </label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={petData.dateOfBirth}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border-2 border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 bg-white/50 hover:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Color/Markings
                </label>
                <input
                  type="text"
                  name="color"
                  value={petData.color}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border-2 border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 bg-white/50 hover:bg-white transition-all"
                  placeholder="e.g., Golden, White with brown spots"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Weight
                </label>
                <div className="flex space-x-2">
                  <input
                    type="number"
                    name="weight"
                    value={petData.weight}
                    onChange={handleInputChange}
                    min="0"
                    step="0.1"
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#6D9886] focus:border-transparent"
                    placeholder="e.g., 25"
                  />
                  <select
                    name="weightUnit"
                    value={petData.weightUnit}
                    onChange={handleInputChange}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#6D9886] focus:border-transparent"
                  >
                    <option value="kg">kg</option>
                    <option value="lbs">lbs</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Microchip Number
                </label>
                <input
                  type="text"
                  name="microchipNumber"
                  value={petData.microchipNumber}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border-2 border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 bg-white/50 hover:bg-white transition-all"
                  placeholder="e.g., 123456789012345"
                />
              </div>

              <div className="md:col-span-2">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="isSpayedNeutered"
                    checked={petData.isSpayedNeutered}
                    onChange={handleInputChange}
                    className="w-5 h-5 text-[#6D9886] border-gray-300 rounded focus:ring-[#6D9886]"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    Spayed/Neutered
                  </span>
                </label>
              </div>
            </div>

            {/* Pet Image Upload */}
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Pet Photo
              </label>
              <div className="flex items-center space-x-4">
                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Pet preview"
                    className="w-24 h-24 object-cover rounded-lg"
                  />
                )}
                <label className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg cursor-pointer hover:bg-gray-200 transition-colors">
                  <Upload className="h-5 w-5" />
                  <span>Upload Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Medical Information */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 border-2 border-amber-200 hover:shadow-2xl transition-all">
            <h2 className="text-xl font-bold text-amber-800 mb-4 flex items-center font-['Poppins']">
              <span className="bg-gradient-to-br from-amber-500 to-orange-500 text-white rounded-full w-10 h-10 flex items-center justify-center mr-3 text-sm shadow-lg">
                3
              </span>
              Medical Information
            </h2>

            {/* Medical Conditions */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Medical Conditions
              </label>
              <div className="flex space-x-2 mb-2">
                <input
                  type="text"
                  value={currentCondition}
                  onChange={(e) => setCurrentCondition(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addMedicalCondition())}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#6D9886] focus:border-transparent"
                  placeholder="e.g., Diabetes, Arthritis"
                />
                <button
                  type="button"
                  onClick={addMedicalCondition}
                  className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg hover:from-amber-600 hover:to-orange-600 transition-all shadow-md hover:shadow-lg"
                >
                  <Plus className="h-5 w-5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {medicalConditions.map((condition, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                  >
                    {condition}
                    <button
                      type="button"
                      onClick={() => removeMedicalCondition(index)}
                      className="ml-2 text-blue-600 hover:text-blue-800"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Allergies */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Allergies
              </label>
              <div className="flex space-x-2 mb-2">
                <input
                  type="text"
                  value={currentAllergy}
                  onChange={(e) => setCurrentAllergy(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addAllergy())}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#6D9886] focus:border-transparent"
                  placeholder="e.g., Penicillin, Chicken"
                />
                <button
                  type="button"
                  onClick={addAllergy}
                  className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg hover:from-amber-600 hover:to-orange-600 transition-all shadow-md hover:shadow-lg"
                >
                  <Plus className="h-5 w-5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {allergies.map((allergy, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm"
                  >
                    {allergy}
                    <button
                      type="button"
                      onClick={() => removeAllergy(index)}
                      className="ml-2 text-red-600 hover:text-red-800"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Current Medications */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current Medications
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-2">
                <input
                  type="text"
                  value={newMedication.name}
                  onChange={(e) => setNewMedication(prev => ({ ...prev, name: e.target.value }))}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#6D9886] focus:border-transparent"
                  placeholder="Medication name"
                />
                <input
                  type="text"
                  value={newMedication.dosage}
                  onChange={(e) => setNewMedication(prev => ({ ...prev, dosage: e.target.value }))}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#6D9886] focus:border-transparent"
                  placeholder="Dosage"
                />
                <input
                  type="text"
                  value={newMedication.frequency}
                  onChange={(e) => setNewMedication(prev => ({ ...prev, frequency: e.target.value }))}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#6D9886] focus:border-transparent"
                  placeholder="Frequency (e.g., twice daily)"
                />
                <button
                  type="button"
                  onClick={addCurrentMedication}
                  className="px-4 py-2 bg-[#6D9886] text-white rounded-lg hover:bg-[#5a8070] transition-colors flex items-center justify-center"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Add Medication
                </button>
              </div>
              <div className="space-y-2">
                {currentMedications.map((med, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between bg-green-50 p-3 rounded-lg"
                  >
                    <div>
                      <p className="font-medium text-green-900">{med.name}</p>
                      <p className="text-sm text-green-700">
                        {med.dosage} - {med.frequency}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeCurrentMedication(index)}
                      className="text-green-600 hover:text-green-800"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Vaccination Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Last Vaccination Date
                </label>
                <input
                  type="date"
                  name="lastVaccinationDate"
                  value={petData.lastVaccinationDate}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border-2 border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 bg-white/50 hover:bg-white transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Next Vaccination Due
                </label>
                <input
                  type="date"
                  name="nextVaccinationDue"
                  value={petData.nextVaccinationDue}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border-2 border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 bg-white/50 hover:bg-white transition-all"
                />
              </div>
            </div>

            {/* Additional Medical Info */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Special Needs
                </label>
                <textarea
                  name="specialNeeds"
                  value={petData.specialNeeds}
                  onChange={handleInputChange}
                  rows="2"
                  className="w-full px-4 py-2 border-2 border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 bg-white/50 hover:bg-white transition-all"
                  placeholder="Any special needs or considerations"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dietary Requirements
                </label>
                <textarea
                  name="dietaryRequirements"
                  value={petData.dietaryRequirements}
                  onChange={handleInputChange}
                  rows="2"
                  className="w-full px-4 py-2 border-2 border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 bg-white/50 hover:bg-white transition-all"
                  placeholder="Special diet or feeding instructions"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Behavior Notes
                </label>
                <textarea
                  name="behaviorNotes"
                  value={petData.behaviorNotes}
                  onChange={handleInputChange}
                  rows="2"
                  className="w-full px-4 py-2 border-2 border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 bg-white/50 hover:bg-white transition-all"
                  placeholder="Behavioral traits, temperament, etc."
                />
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 border-2 border-amber-200 hover:shadow-2xl transition-all">
            <h2 className="text-xl font-bold text-amber-800 mb-4 flex items-center font-['Poppins']">
              <span className="bg-gradient-to-br from-amber-500 to-orange-500 text-white rounded-full w-10 h-10 flex items-center justify-center mr-3 text-sm shadow-lg">
                4
              </span>
              Emergency Contact
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contact Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={petData.emergencyContact.name}
                  onChange={handleEmergencyContactChange}
                  className="w-full px-4 py-2 border-2 border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 bg-white/50 hover:bg-white transition-all"
                  placeholder="Full name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={petData.emergencyContact.phone}
                  onChange={(e) => {
                    const sanitized = sanitizePhoneInput(e.target.value);
                    setPetData(prev => ({
                      ...prev,
                      emergencyContact: {
                        ...prev.emergencyContact,
                        phone: sanitized
                      }
                    }));
                    if (sanitized) {
                      const validation = validatePhone(sanitized);
                      setEmergencyPhoneError(validation.isValid ? '' : validation.message);
                    } else {
                      setEmergencyPhoneError('');
                    }
                  }}
                  onBlur={(e) => {
                    if (e.target.value) {
                      const validation = validatePhone(e.target.value);
                      setEmergencyPhoneError(validation.isValid ? '' : validation.message);
                    }
                  }}
                  maxLength={12}
                  className={`w-full px-4 py-2 border-2 rounded-lg focus:ring-2 bg-white/50 hover:bg-white transition-all ${
                    emergencyPhoneError ? 'border-red-300 focus:border-red-500 focus:ring-red-400' : 'border-amber-200 focus:ring-amber-400 focus:border-amber-400'
                  }`}
                  placeholder="+94771234567 (9 digits after +94)"
                />
                {emergencyPhoneError && (
                  <p className="mt-1 text-xs text-red-600 flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    {emergencyPhoneError}
                  </p>
                )}
                {!emergencyPhoneError && petData.emergencyContact.phone && petData.emergencyContact.phone.length === 12 && (
                  <p className="mt-1 text-xs text-green-600">✓ Valid Sri Lankan phone number</p>
                )}
                {(!petData.emergencyContact.phone || petData.emergencyContact.phone.length < 12) && !emergencyPhoneError && (
                  <p className="mt-1 text-xs text-gray-500">
                    Required format: +94 followed by 9 digits (e.g., +94771234567)
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Relationship
                </label>
                <input
                  type="text"
                  name="relationship"
                  value={petData.emergencyContact.relationship}
                  onChange={handleEmergencyContactChange}
                  className="w-full px-4 py-2 border-2 border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 bg-white/50 hover:bg-white transition-all"
                  placeholder="e.g., Family member, Friend"
                />
              </div>
            </div>
          </div>

          {/* Initial Medical Record (Optional) */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 border-2 border-amber-200 hover:shadow-2xl transition-all">
            <h2 className="text-xl font-bold text-amber-800 mb-4 flex items-center font-['Poppins']">
              <span className="bg-gradient-to-br from-amber-500 to-orange-500 text-white rounded-full w-10 h-10 flex items-center justify-center mr-3 text-sm shadow-lg">
                5
              </span>
              Current Medical Record (Optional)
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              Add the current medical condition or recent visit information for your pet
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for Record
                </label>
                <input
                  type="text"
                  name="reason"
                  value={initialRecord.reason}
                  onChange={handleInitialRecordChange}
                  className="w-full px-4 py-2 border-2 border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 bg-white/50 hover:bg-white transition-all"
                  placeholder="e.g., Regular checkup, Current health status"
                />
              </div>

              {/* Symptoms */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Symptoms (if any)
                </label>
                <div className="flex space-x-2 mb-2">
                  <input
                    type="text"
                    value={currentSymptom}
                    onChange={(e) => setCurrentSymptom(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSymptom())}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#6D9886] focus:border-transparent"
                    placeholder="e.g., Coughing, Lethargy"
                  />
                  <button
                    type="button"
                    onClick={addSymptom}
                    className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg hover:from-amber-600 hover:to-orange-600 transition-all shadow-md hover:shadow-lg"
                  >
                    <Plus className="h-5 w-5" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {initialRecord.symptoms.map((symptom, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm"
                    >
                      {symptom}
                      <button
                        type="button"
                        onClick={() => removeSymptom(index)}
                        className="ml-2 text-yellow-600 hover:text-yellow-800"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Diagnosis
                </label>
                <textarea
                  name="diagnosis"
                  value={initialRecord.diagnosis}
                  onChange={handleInitialRecordChange}
                  rows="2"
                  className="w-full px-4 py-2 border-2 border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 bg-white/50 hover:bg-white transition-all"
                  placeholder="Current diagnosis or health assessment"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Treatment
                </label>
                <textarea
                  name="treatment"
                  value={initialRecord.treatment}
                  onChange={handleInitialRecordChange}
                  rows="2"
                  className="w-full px-4 py-2 border-2 border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 bg-white/50 hover:bg-white transition-all"
                  placeholder="Current treatment or care plan"
                />
              </div>

              {/* Vital Signs */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Vital Signs (if available)
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <input
                    type="text"
                    name="temperature"
                    value={initialRecord.vitalSigns.temperature}
                    onChange={handleVitalSignsChange}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#6D9886] focus:border-transparent"
                    placeholder="Temperature (°F)"
                  />
                  <input
                    type="text"
                    name="weight"
                    value={initialRecord.vitalSigns.weight}
                    onChange={handleVitalSignsChange}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#6D9886] focus:border-transparent"
                    placeholder="Weight"
                  />
                  <input
                    type="text"
                    name="heartRate"
                    value={initialRecord.vitalSigns.heartRate}
                    onChange={handleVitalSignsChange}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#6D9886] focus:border-transparent"
                    placeholder="Heart Rate (bpm)"
                  />
                  <input
                    type="text"
                    name="respiratoryRate"
                    value={initialRecord.vitalSigns.respiratoryRate}
                    onChange={handleVitalSignsChange}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#6D9886] focus:border-transparent"
                    placeholder="Respiratory Rate"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Additional Notes
                </label>
                <textarea
                  name="notes"
                  value={initialRecord.notes}
                  onChange={handleInitialRecordChange}
                  rows="3"
                  className="w-full px-4 py-2 border-2 border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 bg-white/50 hover:bg-white transition-all"
                  placeholder="Any other relevant information"
                />
              </div>
            </div>
          </div>

          {/* Additional Notes */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 border-2 border-amber-200 hover:shadow-2xl transition-all">
            <h2 className="text-xl font-bold text-amber-800 mb-4 flex items-center font-['Poppins']">
              <span className="bg-gradient-to-br from-amber-500 to-orange-500 text-white rounded-full w-10 h-10 flex items-center justify-center mr-3 text-sm shadow-lg">
                6
              </span>
              Additional Notes
            </h2>
            <textarea
              name="notes"
              value={petData.notes}
              onChange={handleInputChange}
              rows="4"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#6D9886] focus:border-transparent"
              placeholder="Any other information about your pet"
            />
          </div>

          {/* Submit Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500 text-white px-6 py-4 rounded-xl font-bold hover:from-amber-600 hover:via-yellow-600 hover:to-orange-600 transition-all shadow-xl hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-1 font-['Poppins'] text-lg"
            >
              {loading ? '🐕 Registering Pet...' : '🐕 Register Pet'}
            </button>
            <Link
              href="/my-pets"
              className="flex-1 text-center bg-white/80 backdrop-blur-sm text-gray-700 px-6 py-4 rounded-xl font-semibold hover:bg-white transition-all shadow-md hover:shadow-lg border-2 border-amber-200 hover:border-amber-300 font-['Roboto']"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

