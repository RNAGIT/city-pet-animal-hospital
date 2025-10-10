"use client";
import { useState } from "react";
import { X, Home, Users, Zap, AlertTriangle, Heart } from "lucide-react";

export default function PetMatchForm({ isOpen, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    homeType: "",
    familySize: "",
    activityLevel: "",
    allergies: "",
    preferredPetSize: "",
    hasOtherPets: "",
    hasChildren: "",
    experienceLevel: "",
    timeCommitment: "",
    budget: ""
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const homeTypes = [
    { value: "apartment", label: "Apartment", icon: "🏢" },
    { value: "house", label: "House with Yard", icon: "🏠" },
    { value: "condo", label: "Condo", icon: "🏘️" },
    { value: "farm", label: "Farm/Rural", icon: "🚜" }
  ];

  const familySizes = [
    { value: "single", label: "Just Me", icon: "👤" },
    { value: "couple", label: "Couple", icon: "👫" },
    { value: "small", label: "Small Family (2-3)", icon: "👨‍👩‍👧" },
    { value: "large", label: "Large Family (4+)", icon: "👨‍👩‍👧‍👦" }
  ];

  const activityLevels = [
    { value: "low", label: "Low - Relaxed lifestyle", icon: "😴" },
    { value: "medium", label: "Medium - Some activity", icon: "🚶‍♂️" },
    { value: "high", label: "High - Very active", icon: "🏃‍♂️" }
  ];

  const allergies = [
    { value: "none", label: "No Allergies", icon: "✅" },
    { value: "pet_hair", label: "Pet Hair", icon: "🐕" },
    { value: "pet_dander", label: "Pet Dander", icon: "🤧" },
    { value: "specific_breeds", label: "Specific Breeds", icon: "⚠️" }
  ];

  const petSizes = [
    { value: "small", label: "Small (under 25 lbs)", icon: "🐕" },
    { value: "medium", label: "Medium (25-60 lbs)", icon: "🐕" },
    { value: "large", label: "Large (60+ lbs)", icon: "🐕" },
    { value: "any", label: "Any Size", icon: "🐾" }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await onSubmit(formData);
      // Store preferences in localStorage
      localStorage.setItem('petPreferences', JSON.stringify(formData));
    } catch (error) {
      console.error('Error submitting preferences:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[95vh] overflow-y-auto shadow-2xl border border-gray-100 animate-scaleIn custom-scrollbar">
        <div className="relative p-6 md:p-8">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 bg-gray-50 hover:bg-gray-100 p-2 rounded-full transition-all z-10 group"
          >
            <X className="h-5 w-5 text-gray-500 group-hover:text-gray-700" />
          </button>

          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <div className="bg-gradient-to-r from-[#6D9886] to-[#5a8070] p-3 rounded-2xl shadow-lg">
                <Heart className="h-8 w-8 text-white" />
              </div>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-[#1C1C1C] font-['Poppins'] mb-2">
              Find My Perfect Match
            </h2>
            <p className="text-[#666666] font-['Roboto'] text-sm md:text-base leading-relaxed">
              Tell us about your lifestyle so we can find the perfect pet companion for you!
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Home Type */}
            <div>
              <label className="block text-sm font-semibold text-[#1C1C1C] mb-4 font-['Poppins'] flex items-center">
                <div className="bg-[#6D9886]/10 p-2 rounded-lg mr-3">
                  <Home className="h-4 w-4 text-[#6D9886]" />
                </div>
                Home Type
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {homeTypes.map((type) => (
                  <label key={type.value} className="flex items-center p-4 border-2 border-gray-100 rounded-xl hover:border-[#6D9886] hover:bg-[#6D9886]/5 cursor-pointer transition-all duration-200 group">
                    <input
                      type="radio"
                      name="homeType"
                      value={type.value}
                      checked={formData.homeType === type.value}
                      onChange={(e) => handleInputChange('homeType', e.target.value)}
                      className="mr-3 text-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-offset-2"
                    />
                    <span className="text-xl mr-3 group-hover:scale-110 transition-transform duration-200">{type.icon}</span>
                    <span className="text-[#333333] font-['Roboto'] text-sm font-medium">{type.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Family Size */}
            <div>
              <label className="block text-sm font-semibold text-[#1C1C1C] mb-4 font-['Poppins'] flex items-center">
                <div className="bg-[#6D9886]/10 p-2 rounded-lg mr-3">
                  <Users className="h-4 w-4 text-[#6D9886]" />
                </div>
                Family Size
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {familySizes.map((size) => (
                  <label key={size.value} className="flex items-center p-4 border-2 border-gray-100 rounded-xl hover:border-[#6D9886] hover:bg-[#6D9886]/5 cursor-pointer transition-all duration-200 group">
                    <input
                      type="radio"
                      name="familySize"
                      value={size.value}
                      checked={formData.familySize === size.value}
                      onChange={(e) => handleInputChange('familySize', e.target.value)}
                      className="mr-3 text-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-offset-2"
                    />
                    <span className="text-xl mr-3 group-hover:scale-110 transition-transform duration-200">{size.icon}</span>
                    <span className="text-[#333333] font-['Roboto'] text-sm font-medium">{size.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Activity Level */}
            <div>
              <label className="block text-sm font-semibold text-[#1C1C1C] mb-4 font-['Poppins'] flex items-center">
                <div className="bg-[#6D9886]/10 p-2 rounded-lg mr-3">
                  <Zap className="h-4 w-4 text-[#6D9886]" />
                </div>
                Activity Level
              </label>
              <div className="space-y-3">
                {activityLevels.map((level) => (
                  <label key={level.value} className="flex items-center p-4 border-2 border-gray-100 rounded-xl hover:border-[#6D9886] hover:bg-[#6D9886]/5 cursor-pointer transition-all duration-200 group">
                    <input
                      type="radio"
                      name="activityLevel"
                      value={level.value}
                      checked={formData.activityLevel === level.value}
                      onChange={(e) => handleInputChange('activityLevel', e.target.value)}
                      className="mr-3 text-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-offset-2"
                    />
                    <span className="text-xl mr-3 group-hover:scale-110 transition-transform duration-200">{level.icon}</span>
                    <span className="text-[#333333] font-['Roboto'] font-medium">{level.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Allergies */}
            <div>
              <label className="block text-sm font-semibold text-[#1C1C1C] mb-4 font-['Poppins'] flex items-center">
                <div className="bg-[#6D9886]/10 p-2 rounded-lg mr-3">
                  <AlertTriangle className="h-4 w-4 text-[#6D9886]" />
                </div>
                Allergies
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {allergies.map((allergy) => (
                  <label key={allergy.value} className="flex items-center p-4 border-2 border-gray-100 rounded-xl hover:border-[#6D9886] hover:bg-[#6D9886]/5 cursor-pointer transition-all duration-200 group">
                    <input
                      type="radio"
                      name="allergies"
                      value={allergy.value}
                      checked={formData.allergies === allergy.value}
                      onChange={(e) => handleInputChange('allergies', e.target.value)}
                      className="mr-3 text-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-offset-2"
                    />
                    <span className="text-xl mr-3 group-hover:scale-110 transition-transform duration-200">{allergy.icon}</span>
                    <span className="text-[#333333] font-['Roboto'] text-sm font-medium">{allergy.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Preferred Pet Size */}
            <div>
              <label className="block text-sm font-semibold text-[#1C1C1C] mb-4 font-['Poppins'] flex items-center">
                <div className="bg-[#6D9886]/10 p-2 rounded-lg mr-3">
                  <Heart className="h-4 w-4 text-[#6D9886]" />
                </div>
                Preferred Pet Size
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {petSizes.map((size) => (
                  <label key={size.value} className="flex items-center p-4 border-2 border-gray-100 rounded-xl hover:border-[#6D9886] hover:bg-[#6D9886]/5 cursor-pointer transition-all duration-200 group">
                    <input
                      type="radio"
                      name="preferredPetSize"
                      value={size.value}
                      checked={formData.preferredPetSize === size.value}
                      onChange={(e) => handleInputChange('preferredPetSize', e.target.value)}
                      className="mr-3 text-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-offset-2"
                    />
                    <span className="text-xl mr-3 group-hover:scale-110 transition-transform duration-200">{size.icon}</span>
                    <span className="text-[#333333] font-['Roboto'] text-sm font-medium">{size.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Additional Questions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-[#1C1C1C] mb-3 font-['Poppins']">
                  Do you have other pets?
                </label>
                <select
                  value={formData.hasOtherPets}
                  onChange={(e) => handleInputChange('hasOtherPets', e.target.value)}
                  className="w-full p-4 border-2 border-gray-100 rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886]/20 font-['Roboto'] transition-all duration-200"
                >
                  <option value="">Select...</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1C1C1C] mb-3 font-['Poppins']">
                  Do you have children?
                </label>
                <select
                  value={formData.hasChildren}
                  onChange={(e) => handleInputChange('hasChildren', e.target.value)}
                  className="w-full p-4 border-2 border-gray-100 rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886]/20 font-['Roboto'] transition-all duration-200"
                >
                  <option value="">Select...</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-center pt-6">
              <button
                type="submit"
                disabled={isSubmitting || !formData.homeType || !formData.familySize || !formData.activityLevel || !formData.allergies || !formData.preferredPetSize}
                className="w-full bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white py-4 px-8 rounded-2xl font-semibold text-lg hover:from-[#5a8070] hover:to-[#4a6b5a] transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:hover:shadow-none flex items-center justify-center space-x-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Finding Your Match...</span>
                  </>
                ) : (
                  <>
                    <Heart className="h-5 w-5" />
                    <span>Find My Perfect Match</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
