"use client";
import { useState } from "react";
import { X, Edit, Trash2, Heart, Calendar, Award, Printer } from "lucide-react";
import Image from "next/image";
import { generatePetProfilePDF } from "@/lib/pdf-utils";

export default function PetDetailsModal({ pet, isOpen, onClose, onEdit, onDelete }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const handlePrintProfile = async () => {
    try {
      setIsGeneratingPDF(true);
      const result = await generatePetProfilePDF(pet);
      
      if (result.success) {
        alert(`${pet.name}'s profile has been downloaded as ${result.fileName}!`);
      } else {
        alert(`Failed to generate PDF: ${result.error}`);
      }
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF: ' + error.message);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  if (!isOpen || !pet) return null;

  const getStatusColor = (status) => {
    switch (status) {
      case "Available":
        return "bg-green-100 text-green-800";
      case "Pending":
        return "bg-yellow-100 text-yellow-800";
      case "Adopted":
        return "bg-blue-100 text-blue-800";
      case "Medical Hold":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-[#E5E5E5]">
          <div className="flex items-center space-x-4">
            <h2 className="text-2xl font-bold text-[#1C1C1C] font-['Poppins']">
              {pet.name} - Details
            </h2>
            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(pet.status)}`}>
              {pet.status}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrintProfile}
              disabled={isGeneratingPDF}
              className="p-2 text-[#6D9886] hover:bg-[#6D9886] hover:bg-opacity-10 rounded-lg transition-colors disabled:opacity-50"
              title="Print Pet Profile"
            >
              <Printer className={`h-5 w-5 ${isGeneratingPDF ? 'animate-pulse' : ''}`} />
            </button>
            <button
              onClick={() => onEdit(pet)}
              className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
              title="Edit Pet"
            >
              <Edit className="h-5 w-5" />
            </button>
            <button
              onClick={() => onDelete(pet)}
              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete Pet"
            >
              <Trash2 className="h-5 w-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Images Section */}
            <div>
              <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins'] mb-4">Photos</h3>
              
              {pet.images && pet.images.length > 0 ? (
                <div>
                  <div className="mb-4">
                    <Image
                      src={pet.images[currentImageIndex] || "/placeholder.svg"}
                      alt={`${pet.name} photo ${currentImageIndex + 1}`}
                      width={500}
                      height={400}
                      className="w-full h-80 object-cover rounded-2xl"
                    />
                  </div>
                  
                  {pet.images.length > 1 && (
                    <div className="grid grid-cols-4 gap-2">
                      {pet.images.map((image, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentImageIndex(index)}
                          className={`relative rounded-lg overflow-hidden ${
                            currentImageIndex === index ? "ring-2 ring-[#6D9886]" : ""
                          }`}
                        >
                          <Image
                            src={image}
                            alt={`${pet.name} thumbnail ${index + 1}`}
                            width={100}
                            height={80}
                            className="w-full h-16 object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="border-2 border-dashed border-[#E5E5E5] rounded-lg p-8 text-center">
                  <div className="text-[#666666]">No images uploaded</div>
                </div>
              )}
            </div>

            {/* Pet Information */}
            <div className="space-y-6">
              {/* Basic Info */}
              <div>
                <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins'] mb-4">Basic Information</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-semibold text-[#1C1C1C]">Type:</span>
                    <span className="text-[#666666] ml-2">{pet.type}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-[#1C1C1C]">Breed:</span>
                    <span className="text-[#666666] ml-2">{pet.breed}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-[#1C1C1C]">Age:</span>
                    <span className="text-[#666666] ml-2">{pet.age} year{pet.age !== 1 ? 's' : ''}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-[#1C1C1C]">Gender:</span>
                    <span className="text-[#666666] ml-2">{pet.gender}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-[#1C1C1C]">Size:</span>
                    <span className="text-[#666666] ml-2">{pet.size}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-[#1C1C1C]">Color:</span>
                    <span className="text-[#666666] ml-2">{pet.color || "Not specified"}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-[#1C1C1C]">Energy Level:</span>
                    <span className="text-[#666666] ml-2">{pet.energyLevel || "Not specified"}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-[#1C1C1C]">Adoption Fee:</span>
                    <span className="text-[#6D9886] font-semibold ml-2">LKR {pet.adoptionFee}</span>
                  </div>
                </div>
              </div>

              {/* Characteristics */}
              <div>
                <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins'] mb-4">Characteristics</h3>
                <div className="flex flex-wrap gap-2">
                  {pet.goodWithKids && (
                    <span className="bg-[#6D9886] bg-opacity-10 text-[#6D9886] px-3 py-1 rounded-full text-sm font-semibold">
                      Good with kids
                    </span>
                  )}
                  {pet.goodWithPets && (
                    <span className="bg-[#6D9886] bg-opacity-10 text-[#6D9886] px-3 py-1 rounded-full text-sm font-semibold">
                      Good with pets
                    </span>
                  )}
                  {pet.houseTrained && (
                    <span className="bg-[#6D9886] bg-opacity-10 text-[#6D9886] px-3 py-1 rounded-full text-sm font-semibold">
                      House trained
                    </span>
                  )}
                  {pet.specialNeeds && (
                    <span className="bg-[#FFB344] bg-opacity-10 text-[#FFB344] px-3 py-1 rounded-full text-sm font-semibold">
                      Special needs
                    </span>
                  )}
                </div>
              </div>

              {/* Temperament */}
              {pet.temperament && (
                <div>
                  <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins'] mb-2">Temperament</h3>
                  <p className="text-[#333333] font-['Roboto']">{pet.temperament}</p>
                </div>
              )}

              {/* Story */}
              {pet.story && (
                <div>
                  <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins'] mb-2">About {pet.name}</h3>
                  <p className="text-[#333333] leading-relaxed font-['Roboto']">{pet.story}</p>
                </div>
              )}

              {/* Medical Information */}
              {(pet.medicalInfo || pet.vaccinations || pet.medicalConditions || pet.medications || pet.veterinarian) && (
                <div>
                  <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins'] mb-4">Medical Information</h3>
                  <div className="space-y-4">
                    {pet.vaccinations && (
                      <div>
                        <h4 className="text-md font-semibold text-[#1C1C1C] font-['Poppins'] mb-1">Vaccinations</h4>
                        <p className="text-[#333333] font-['Roboto']">{pet.vaccinations}</p>
                      </div>
                    )}
                    
                    {pet.medicalConditions && (
                      <div>
                        <h4 className="text-md font-semibold text-[#1C1C1C] font-['Poppins'] mb-1">Medical Conditions</h4>
                        <p className="text-[#333333] font-['Roboto']">{pet.medicalConditions}</p>
                      </div>
                    )}
                    
                    {pet.medications && (
                      <div>
                        <h4 className="text-md font-semibold text-[#1C1C1C] font-['Poppins'] mb-1">Current Medications</h4>
                        <p className="text-[#333333] font-['Roboto']">{pet.medications}</p>
                      </div>
                    )}
                    
                    {(pet.lastVetVisit || pet.veterinarian) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {pet.lastVetVisit && (
                          <div>
                            <h4 className="text-md font-semibold text-[#1C1C1C] font-['Poppins'] mb-1">Last Vet Visit</h4>
                            <p className="text-[#333333] font-['Roboto']">{new Date(pet.lastVetVisit).toLocaleDateString()}</p>
                          </div>
                        )}
                        
                        {pet.veterinarian && (
                          <div>
                            <h4 className="text-md font-semibold text-[#1C1C1C] font-['Poppins'] mb-1">Veterinarian</h4>
                            <p className="text-[#333333] font-['Roboto']">{pet.veterinarian}</p>
                          </div>
                        )}
                      </div>
                    )}
                    
                    {pet.medicalInfo && (
                      <div>
                        <h4 className="text-md font-semibold text-[#1C1C1C] font-['Poppins'] mb-1">Additional Medical Notes</h4>
                        <p className="text-[#333333] font-['Roboto']">{pet.medicalInfo}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Dates */}
              <div>
                <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins'] mb-4">Timeline</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-[#6D9886]" />
                    <span className="font-semibold text-[#1C1C1C]">Added:</span>
                    <span className="text-[#666666]">{formatDate(pet.createdAt || pet.dateAdded)}</span>
                  </div>
                  {pet.updatedAt && (
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-[#6D9886]" />
                      <span className="font-semibold text-[#1C1C1C]">Last Updated:</span>
                      <span className="text-[#666666]">{formatDate(pet.updatedAt)}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
