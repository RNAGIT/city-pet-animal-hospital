"use client";
import { useState, useEffect } from "react";
import { Heart, Star, CheckCircle, AlertCircle, ThumbsUp, ThumbsDown, Sparkles, X } from "lucide-react";

export default function PetMatchResult({ pet, matchData, onClose }) {
  const [animationProgress, setAnimationProgress] = useState(0);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    // Animate the progress bar
    const timer = setTimeout(() => {
      setAnimationProgress(matchData.matchScore);
    }, 500);

    return () => clearTimeout(timer);
  }, [matchData.matchScore]);

  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-500";
    if (score >= 60) return "text-yellow-500";
    return "text-red-500";
  };

  const getScoreBgColor = (score) => {
    if (score >= 80) return "bg-green-500";
    if (score >= 60) return "bg-yellow-500";
    return "bg-red-500";
  };

  const getScoreEmoji = (score) => {
    if (score >= 90) return "💕";
    if (score >= 80) return "❤️";
    if (score >= 70) return "💖";
    if (score >= 60) return "💙";
    return "💛";
  };

  const getMatchText = (score) => {
    if (score >= 90) return "Perfect Match!";
    if (score >= 80) return "Excellent Match!";
    if (score >= 70) return "Great Match!";
    if (score >= 60) return "Good Match";
    return "Consider Carefully";
  };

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

          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <div className="bg-gradient-to-r from-[#6D9886] to-[#5a8070] p-3 rounded-2xl shadow-lg animate-pulse">
                <Sparkles className="h-8 w-8 text-white" />
              </div>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-[#1C1C1C] font-['Poppins'] mb-2">
              AI Match Analysis
            </h2>
            <p className="text-[#666666] font-['Roboto'] text-sm md:text-base">
              Compatibility analysis for <span className="font-semibold text-[#6D9886]">{pet.name}</span>
            </p>
          </div>

          {/* Match Score Display */}
          <div className="bg-gradient-to-br from-[#6D9886] via-[#5a8070] to-[#4a6b5a] rounded-3xl p-8 mb-8 text-white shadow-2xl animate-scaleIn">
            <div className="text-center">
              <div className="text-7xl mb-4 animate-float">
                {getScoreEmoji(matchData.matchScore)}
              </div>
              <h3 className="text-4xl md:text-5xl font-bold mb-3 font-['Poppins'] match-score-enter">
                {matchData.matchScore}%
              </h3>
              <p className="text-xl md:text-2xl font-semibold mb-6 font-['Poppins']">
                {getMatchText(matchData.matchScore)}
              </p>
              
              {/* Progress Bar */}
              <div className="w-full bg-white/20 rounded-full h-4 mb-4 overflow-hidden">
                <div 
                  className={`h-4 rounded-full match-score-progress ${getScoreBgColor(matchData.matchScore)} shadow-lg`}
                  style={{ width: `${animationProgress}%` }}
                ></div>
              </div>
              
              <p className="text-sm opacity-90 font-medium">
                AI Compatibility Score
              </p>
            </div>
          </div>

          {/* Explanation */}
          <div className="mb-8">
            <h4 className="text-lg font-bold text-[#1C1C1C] mb-4 font-['Poppins'] flex items-center">
              <div className="bg-[#6D9886]/10 p-2 rounded-lg mr-3">
                <Heart className="h-5 w-5 text-[#6D9886]" />
              </div>
              Why This Match Works
            </h4>
            <div className="bg-gradient-to-r from-[#F9F7F4] to-[#F5F3F0] p-6 rounded-2xl border border-gray-200">
              <p className="text-[#333333] leading-relaxed font-['Roboto'] text-sm md:text-base">
                {matchData.explanation}
              </p>
            </div>
          </div>

          {/* Pros and Cons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Pros */}
            <div className="bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-200 rounded-2xl p-6 shadow-sm">
              <h5 className="text-lg font-bold text-green-800 mb-4 font-['Poppins'] flex items-center">
                <div className="bg-green-500 p-2 rounded-lg mr-3">
                  <ThumbsUp className="h-4 w-4 text-white" />
                </div>
                Perfect For You
              </h5>
              <ul className="space-y-3">
                {matchData.pros.map((pro, index) => (
                  <li key={index} className="text-green-700 text-sm font-['Roboto'] flex items-start group">
                    <CheckCircle className="h-4 w-4 mr-3 mt-0.5 flex-shrink-0 text-green-500 group-hover:scale-110 transition-transform duration-200" />
                    <span className="group-hover:text-green-800 transition-colors duration-200">{pro}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Cons */}
            <div className="bg-gradient-to-br from-red-50 to-red-100 border-2 border-red-200 rounded-2xl p-6 shadow-sm">
              <h5 className="text-lg font-bold text-red-800 mb-4 font-['Poppins'] flex items-center">
                <div className="bg-red-500 p-2 rounded-lg mr-3">
                  <ThumbsDown className="h-4 w-4 text-white" />
                </div>
                Things to Consider
              </h5>
              <ul className="space-y-3">
                {matchData.cons.map((con, index) => (
                  <li key={index} className="text-red-700 text-sm font-['Roboto'] flex items-start group">
                    <AlertCircle className="h-4 w-4 mr-3 mt-0.5 flex-shrink-0 text-red-500 group-hover:scale-110 transition-transform duration-200" />
                    <span className="group-hover:text-red-800 transition-colors duration-200">{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Recommendations */}
          <div className="mb-8">
            <h4 className="text-lg font-bold text-[#1C1C1C] mb-4 font-['Poppins'] flex items-center">
              <div className="bg-[#6D9886]/10 p-2 rounded-lg mr-3">
                <Star className="h-5 w-5 text-[#6D9886]" />
              </div>
              Our Recommendations
            </h4>
            <div className="bg-gradient-to-r from-[#F9F7F4] to-[#F5F3F0] rounded-2xl p-6 border border-gray-200">
              <ul className="space-y-3">
                {matchData.recommendations.map((rec, index) => (
                  <li key={index} className="text-[#333333] text-sm font-['Roboto'] flex items-start group">
                    <span className="bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold mr-4 mt-0.5 flex-shrink-0 group-hover:scale-110 transition-transform duration-200">
                      {index + 1}
                    </span>
                    <span className="group-hover:text-[#6D9886] transition-colors duration-200">{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => {
                // Navigate to adoption application
                window.location.href = `/adopt/${pet._id || pet.id}`;
              }}
              className="flex-1 bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white py-4 px-6 rounded-2xl font-semibold text-lg hover:from-[#5a8070] hover:to-[#4a6b5a] transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl flex items-center justify-center space-x-2 group"
            >
              <Heart className="h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
              <span>Apply to Adopt</span>
            </button>
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="flex-1 border-2 border-[#6D9886] text-[#6D9886] py-4 px-6 rounded-2xl font-semibold text-lg hover:bg-[#6D9886] hover:text-white transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl flex items-center justify-center space-x-2 group"
            >
              <Star className="h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
              <span>{showDetails ? 'Hide' : 'Show'} Details</span>
            </button>
          </div>

          {/* Detailed Pet Info (Collapsible) */}
          {showDetails && (
            <div className="mt-8 border-t border-gray-200 pt-8 animate-fadeIn">
              <h4 className="text-xl font-bold text-[#1C1C1C] mb-6 font-['Poppins'] flex items-center">
                <div className="bg-[#6D9886]/10 p-2 rounded-lg mr-3">
                  <Heart className="h-5 w-5 text-[#6D9886]" />
                </div>
                About {pet.name}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="bg-gray-50 rounded-xl p-4">
                  <span className="font-semibold text-[#1C1C1C] text-sm">Breed:</span>
                  <span className="text-[#666666] ml-2 text-sm">{pet.breed}</span>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <span className="font-semibold text-[#1C1C1C] text-sm">Age:</span>
                  <span className="text-[#666666] ml-2 text-sm">{pet.age} years</span>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <span className="font-semibold text-[#1C1C1C] text-sm">Size:</span>
                  <span className="text-[#666666] ml-2 text-sm">{pet.size}</span>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <span className="font-semibold text-[#1C1C1C] text-sm">Energy Level:</span>
                  <span className="text-[#666666] ml-2 text-sm">{pet.energyLevel}</span>
                </div>
              </div>
              {pet.story && (
                <div className="mt-6 bg-gradient-to-r from-[#F9F7F4] to-[#F5F3F0] rounded-2xl p-6 border border-gray-200">
                  <span className="font-semibold text-[#1C1C1C] text-lg">Story:</span>
                  <p className="text-[#666666] mt-3 font-['Roboto'] leading-relaxed">{pet.story}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
