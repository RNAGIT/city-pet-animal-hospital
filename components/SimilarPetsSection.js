"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ArrowRight, Sparkles } from "lucide-react";

export default function SimilarPetsSection({ pet, userPreferences }) {
  const [recommendedPets, setRecommendedPets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const fetchRecommendations = async () => {
    if (recommendedPets.length > 0) return; // Already loaded
    
    setLoading(true);
    try {
      const response = await fetch('/api/pet-recommendations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          petData: pet,
          userPreferences: userPreferences,
          limit: 6
        }),
      });

      const result = await response.json();
      if (result.success) {
        setRecommendedPets(result.data);
      }
    } catch (error) {
      console.error('Error fetching recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  // Load recommendations when component mounts
  useEffect(() => {
    fetchRecommendations();
  }, []);

  const displayedPets = showAll ? recommendedPets : recommendedPets.slice(0, 3);

  if (recommendedPets.length === 0 && !loading) {
    return null;
  }

  return (
    <div className="bg-white rounded-3xl shadow-xl p-6 md:p-8 mb-8 border border-gray-100">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
        <div className="flex items-center">
          <div className="bg-gradient-to-r from-[#6D9886] to-[#5a8070] p-2 rounded-xl mr-3 shadow-lg">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <h3 className="text-xl md:text-2xl font-bold text-[#1C1C1C] font-['Poppins']">
            You May Also Like
          </h3>
        </div>
        {recommendedPets.length > 3 && (
          <button
            onClick={() => setShowAll(!showAll)}
            className="bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white px-6 py-3 rounded-xl font-semibold text-sm hover:from-[#5a8070] hover:to-[#4a6b5a] transition-all duration-300 transform hover:-translate-y-0.5 hover:shadow-lg flex items-center justify-center space-x-2 group"
          >
            <span>{showAll ? 'Show Less' : 'Show All'}</span>
            <ArrowRight className={`h-4 w-4 transition-transform duration-300 group-hover:scale-110 ${showAll ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-12">
          <div className="relative">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#6D9886]/20"></div>
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#6D9886] border-t-transparent absolute top-0 left-0"></div>
          </div>
          <span className="mt-4 text-[#666666] font-['Roboto'] text-lg">Finding similar pets...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedPets.map((recommendedPet, index) => (
            <div
              key={recommendedPet._id || recommendedPet.id}
              className="bg-gradient-to-br from-[#F9F7F4] to-[#F5F3F0] rounded-2xl p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100 group pet-card animate-fadeIn"
            >
              <div className="relative mb-4">
                <Image
                  src={recommendedPet.images?.[0] || "/placeholder.svg"}
                  alt={recommendedPet.name}
                  width={200}
                  height={150}
                  className="w-full h-40 object-cover rounded-xl group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 right-3 bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white px-3 py-1 rounded-full shadow-lg">
                  <span className="text-xs font-bold">
                    #{index + 1} Match
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold text-[#1C1C1C] font-['Poppins'] text-lg group-hover:text-[#6D9886] transition-colors duration-200">
                  {recommendedPet.name}
                </h4>
                <div className="space-y-1">
                  <p className="text-sm text-[#666666] font-['Roboto']">
                    {recommendedPet.breed} • {recommendedPet.age} years
                  </p>
                  <p className="text-sm text-[#666666] font-['Roboto']">
                    {recommendedPet.gender} • {recommendedPet.size}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {recommendedPet.goodWithKids && (
                    <span className="bg-gradient-to-r from-green-100 to-green-200 text-green-800 px-3 py-1 rounded-full text-xs font-semibold border border-green-300">
                      Kid-friendly
                    </span>
                  )}
                  {recommendedPet.goodWithPets && (
                    <span className="bg-gradient-to-r from-blue-100 to-blue-200 text-blue-800 px-3 py-1 rounded-full text-xs font-semibold border border-blue-300">
                      Pet-friendly
                    </span>
                  )}
                  {recommendedPet.houseTrained && (
                    <span className="bg-gradient-to-r from-purple-100 to-purple-200 text-purple-800 px-3 py-1 rounded-full text-xs font-semibold border border-purple-300">
                      House trained
                    </span>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mt-4 gap-3">
                  <span className="text-xl font-bold text-[#6D9886] font-['Poppins']">
                    LKR {recommendedPet.adoptionFee?.toLocaleString()}
                  </span>
                  <Link
                    href={`/adopt/${recommendedPet._id || recommendedPet.id}`}
                    className="bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white px-4 py-2 rounded-xl text-sm font-semibold hover:from-[#5a8070] hover:to-[#4a6b5a] transition-all duration-300 transform hover:-translate-y-0.5 hover:shadow-lg flex items-center space-x-2 group"
                  >
                    <span>Meet Me</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-200" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {recommendedPets.length === 0 && !loading && (
        <div className="text-center py-12">
          <div className="bg-gradient-to-r from-[#6D9886]/10 to-[#5a8070]/10 p-6 rounded-3xl inline-block mb-4">
            <Heart className="h-16 w-16 text-[#6D9886] mx-auto opacity-60" />
          </div>
          <h4 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins'] mb-2">
            No Similar Pets Found
          </h4>
          <p className="text-[#666666] font-['Roboto'] max-w-md mx-auto">
            We're working on finding more pets that match your preferences. Check back soon!
          </p>
        </div>
      )}
    </div>
  );
}
