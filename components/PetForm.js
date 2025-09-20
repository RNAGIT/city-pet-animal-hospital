"use client";
import { useState, useRef, useEffect } from "react";
import { X, Upload, Trash2, Camera } from "lucide-react";
import Image from "next/image";
import { petTypes, petSizes, energyLevels, petStatuses } from "@/lib/pet-schema";

export default function PetForm({ pet = null, onSave, onCancel, isOpen }) {
  const [formData, setFormData] = useState({
    name: "",
    type: "",
    breed: "",
    age: "",
    gender: "",
    size: "",
    color: "",
    status: "Available",
    adoptionFee: "",
    goodWithKids: false,
    goodWithPets: false,
    specialNeeds: false,
    houseTrained: false,
    energyLevel: "",
    temperament: "",
    story: "",
    medicalInfo: "",
    vaccinations: "",
    medicalConditions: "",
    medications: "",
    lastVetVisit: "",
    veterinarian: "",
    images: []
  });

  // Update form data when pet prop changes
  useEffect(() => {
    if (pet) {
      setFormData({
        name: pet.name || "",
        type: pet.type || "",
        breed: pet.breed || "",
        age: pet.age || "",
        gender: pet.gender || "",
        size: pet.size || "",
        color: pet.color || "",
        status: pet.status || "Available",
        adoptionFee: pet.adoptionFee || "",
        goodWithKids: pet.goodWithKids || false,
        goodWithPets: pet.goodWithPets || false,
        specialNeeds: pet.specialNeeds || false,
        houseTrained: pet.houseTrained || false,
        energyLevel: pet.energyLevel || "",
        temperament: pet.temperament || "",
        story: pet.story || "",
        medicalInfo: pet.medicalInfo || "",
        vaccinations: pet.vaccinations || "",
        medicalConditions: pet.medicalConditions || "",
        medications: pet.medications || "",
        lastVetVisit: pet.lastVetVisit || "",
        veterinarian: pet.veterinarian || "",
        images: pet.images || []
      });
    } else {
      // Reset form for new pet
      setFormData({
        name: "",
        type: "",
        breed: "",
        age: "",
        gender: "",
        size: "",
        color: "",
        status: "Available",
        adoptionFee: "",
        goodWithKids: false,
        goodWithPets: false,
        specialNeeds: false,
        houseTrained: false,
        energyLevel: "",
        temperament: "",
        story: "",
        medicalInfo: "",
        vaccinations: "",
        medicalConditions: "",
        medications: "",
        lastVetVisit: "",
        veterinarian: "",
        images: []
      });
    }
  }, [pet]);

  const [uploadedImages, setUploadedImages] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef(null);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleImageUpload = async (files) => {
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      const formDataObj = new FormData();
      Array.from(files).forEach(file => {
        formDataObj.append('images', file);
      });

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formDataObj,
      });

      const result = await response.json();
      
      if (result.success) {
        const newImages = Array.isArray(result.data.urls) 
          ? result.data.urls 
          : [result.data.url];
        
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, ...newImages]
        }));
        setUploadedImages(prev => [...prev, ...newImages]);
      } else {
        alert('Failed to upload images: ' + result.error);
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload images');
    } finally {
      setIsUploading(false);
    }
  };

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      // Validate required fields
      if (!formData.name || !formData.type || !formData.breed || !formData.age || !formData.gender || !formData.size) {
        alert('Please fill in all required fields');
        return;
      }

      await onSave(formData);
    } catch (error) {
      console.error('Save error:', error);
      alert('Failed to save pet');
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-[#E5E5E5]">
          <h2 className="text-2xl font-bold text-[#1C1C1C] font-['Poppins']">
            {pet ? "Edit Pet" : "Add New Pet"}
          </h2>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins']">Basic Information</h3>
              
              <div>
                <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                  Pet Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                  placeholder="Enter pet name"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                    Type *
                  </label>
                  <select
                    required
                    value={formData.type}
                    onChange={(e) => handleInputChange("type", e.target.value)}
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                  >
                    <option value="">Select type</option>
                    {petTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                    Breed *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.breed}
                    onChange={(e) => handleInputChange("breed", e.target.value)}
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                    placeholder="Enter breed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                    Age *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    max="30"
                    value={formData.age}
                    onChange={(e) => handleInputChange("age", parseInt(e.target.value))}
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                    Gender *
                  </label>
                  <select
                    required
                    value={formData.gender}
                    onChange={(e) => handleInputChange("gender", e.target.value)}
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                  >
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                    Size *
                  </label>
                  <select
                    required
                    value={formData.size}
                    onChange={(e) => handleInputChange("size", e.target.value)}
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                  >
                    <option value="">Select</option>
                    {petSizes.map(size => (
                      <option key={size} value={size}>{size}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                    Color
                  </label>
                  <input
                    type="text"
                    value={formData.color}
                    onChange={(e) => handleInputChange("color", e.target.value)}
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                    placeholder="Enter color"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                    Status *
                  </label>
                  <select
                    required
                    value={formData.status}
                    onChange={(e) => handleInputChange("status", e.target.value)}
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                  >
                    {petStatuses.map(status => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                    Adoption Fee *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.adoptionFee}
                    onChange={(e) => handleInputChange("adoptionFee", parseFloat(e.target.value))}
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                    placeholder="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                    Energy Level
                  </label>
                  <select
                    value={formData.energyLevel}
                    onChange={(e) => handleInputChange("energyLevel", e.target.value)}
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                  >
                    <option value="">Select level</option>
                    {energyLevels.map(level => (
                      <option key={level} value={level}>{level}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Checkboxes */}
              <div className="space-y-3">
                <h4 className="text-md font-semibold text-[#1C1C1C] font-['Poppins']">Characteristics</h4>
                <div className="grid grid-cols-2 gap-4">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.goodWithKids}
                      onChange={(e) => handleInputChange("goodWithKids", e.target.checked)}
                      className="mr-2 text-[#6D9886] focus:ring-[#6D9886]"
                    />
                    <span className="text-[#333333] font-['Roboto']">Good with Kids</span>
                  </label>

                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.goodWithPets}
                      onChange={(e) => handleInputChange("goodWithPets", e.target.checked)}
                      className="mr-2 text-[#6D9886] focus:ring-[#6D9886]"
                    />
                    <span className="text-[#333333] font-['Roboto']">Good with Other Pets</span>
                  </label>

                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.houseTrained}
                      onChange={(e) => handleInputChange("houseTrained", e.target.checked)}
                      className="mr-2 text-[#6D9886] focus:ring-[#6D9886]"
                    />
                    <span className="text-[#333333] font-['Roboto']">House Trained</span>
                  </label>

                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.specialNeeds}
                      onChange={(e) => handleInputChange("specialNeeds", e.target.checked)}
                      className="mr-2 text-[#6D9886] focus:ring-[#6D9886]"
                    />
                    <span className="text-[#333333] font-['Roboto']">Special Needs</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Images and Additional Info */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins']">Images</h3>
              
              {/* Image Upload */}
              <div className="border-2 border-dashed border-[#E5E5E5] rounded-lg p-6 text-center">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e.target.files)}
                  className="hidden"
                />
                
                {isUploading ? (
                  <div className="flex flex-col items-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#6D9886]"></div>
                    <p className="mt-2 text-[#666666]">Uploading...</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <Camera className="h-12 w-12 text-[#666666] mb-4" />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="bg-[#6D9886] text-white px-4 py-2 rounded-lg hover:bg-[#5a8070] transition-colors"
                    >
                      Upload Images
                    </button>
                    <p className="text-sm text-[#666666] mt-2">
                      Upload up to 5 images. First image will be the main photo.
                    </p>
                  </div>
                )}
              </div>

              {/* Image Preview */}
              {formData.images.length > 0 && (
                <div className="grid grid-cols-3 gap-4">
                  {formData.images.map((image, index) => (
                    <div key={index} className="relative">
                      <Image
                        src={image}
                        alt={`Pet image ${index + 1}`}
                        width={150}
                        height={120}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition-colors"
                      >
                        <X className="h-3 w-3" />
                      </button>
                      {index === 0 && (
                        <span className="absolute bottom-1 left-1 bg-[#6D9886] text-white text-xs px-2 py-1 rounded">
                          Main
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Additional Information */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                    Temperament
                  </label>
                  <input
                    type="text"
                    value={formData.temperament}
                    onChange={(e) => handleInputChange("temperament", e.target.value)}
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                    placeholder="e.g., Friendly, Playful, Calm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                    Pet Story
                  </label>
                  <textarea
                    value={formData.story}
                    onChange={(e) => handleInputChange("story", e.target.value)}
                    rows={4}
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                    placeholder="Tell us about this pet's background and personality..."
                  />
                </div>

                {/* Medical Information Section */}
                <div className="space-y-4">
                  <h4 className="text-md font-semibold text-[#1C1C1C] font-['Poppins']">Medical Information</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                        Vaccinations
                      </label>
                      <textarea
                        value={formData.vaccinations}
                        onChange={(e) => handleInputChange("vaccinations", e.target.value)}
                        rows={2}
                        className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                        placeholder="Rabies, DHPP, Bordetella, etc."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                        Medical Conditions
                      </label>
                      <textarea
                        value={formData.medicalConditions}
                        onChange={(e) => handleInputChange("medicalConditions", e.target.value)}
                        rows={2}
                        className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                        placeholder="Any known health issues or conditions"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                        Current Medications
                      </label>
                      <textarea
                        value={formData.medications}
                        onChange={(e) => handleInputChange("medications", e.target.value)}
                        rows={2}
                        className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                        placeholder="Any current medications or treatments"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                        Last Vet Visit
                      </label>
                      <input
                        type="date"
                        value={formData.lastVetVisit}
                        onChange={(e) => handleInputChange("lastVetVisit", e.target.value)}
                        className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                      Veterinarian
                    </label>
                    <input
                      type="text"
                      value={formData.veterinarian}
                      onChange={(e) => handleInputChange("veterinarian", e.target.value)}
                      className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                      placeholder="Dr. Name - Clinic Name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                      Additional Medical Notes
                    </label>
                    <textarea
                      value={formData.medicalInfo}
                      onChange={(e) => handleInputChange("medicalInfo", e.target.value)}
                      rows={3}
                      className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                      placeholder="Any additional medical information, special care instructions, etc."
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4 mt-8 pt-6 border-t border-[#E5E5E5]">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 border border-[#E5E5E5] text-[#666666] rounded-lg hover:bg-[#F6F6F6] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2 bg-[#6D9886] text-white rounded-lg hover:bg-[#5a8070] transition-colors disabled:opacity-50"
            >
              {isSaving ? "Saving..." : pet ? "Update Pet" : "Add Pet"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
