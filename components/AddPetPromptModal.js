"use client";

import { useEffect, useState } from 'react';
import { X, PawPrint } from 'lucide-react';

export default function AddPetPromptModal({ session }) {
  const [showModal, setShowModal] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    // Only check if user is logged in
    if (!session?.user) {
      setIsChecking(false);
      return;
    }

    // Check if user has already dismissed this prompt in this session
    const dismissed = sessionStorage.getItem('petPromptDismissed');
    if (dismissed === 'true') {
      setIsChecking(false);
      return;
    }

    // Add a delay to ensure page is fully loaded and session is ready
    const checkTimer = setTimeout(() => {
      // Check if user has any pets
      const checkUserPets = async () => {
        try {
          console.log('Checking if user has pets...');
          const response = await fetch('/api/owner-pets/check');
          const data = await response.json();

          console.log('Pet check response:', data);

          if (data.success && !data.hasPets) {
            // User doesn't have any pets, show the prompt after a brief delay
            console.log('User has no pets, showing popup...');
            setTimeout(() => {
              setShowModal(true);
            }, 300);
          } else {
            console.log('User already has pets or check failed');
          }
        } catch (error) {
          console.error('Error checking user pets:', error);
        } finally {
          setIsChecking(false);
        }
      };

      checkUserPets();
    }, 400);

    return () => clearTimeout(checkTimer);
  }, [session]);

  const handleAddPet = () => {
    setShowModal(false);
    // Set flag to prevent showing again in this session
    sessionStorage.setItem('petPromptDismissed', 'true');
    // Navigate to add pet page
    window.location.href = '/my-pets/add';
  };

  const handleDismiss = () => {
    setShowModal(false);
    // Set flag to prevent showing again in this session
    sessionStorage.setItem('petPromptDismissed', 'true');
  };

  if (isChecking || !showModal) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-60 p-4 backdrop-blur-sm">
      <div className="bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 rounded-3xl shadow-2xl max-w-lg w-full p-8 relative animate-fade-in border-2 border-amber-200">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-amber-200/30 to-orange-200/30 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-gradient-to-tr from-yellow-200/30 to-amber-200/30 rounded-full blur-3xl"></div>
        
        {/* Close button */}
        <button
          onClick={handleDismiss}
          className="absolute top-4 right-4 text-amber-600 hover:text-amber-800 transition-colors z-10 bg-white/80 rounded-full p-1 hover:bg-white"
          aria-label="Close"
        >
          <X className="h-6 w-6" />
        </button>

        {/* Icon */}
        <div className="flex justify-center mb-6 relative z-10">
          <div className="bg-gradient-to-br from-amber-400 via-yellow-500 to-orange-400 rounded-2xl p-5 shadow-xl ring-4 ring-amber-200/50">
            <PawPrint className="h-14 w-14 text-white" />
          </div>
        </div>

        {/* Content */}
        <div className="text-center mb-6 relative z-10">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-amber-700 to-orange-600 bg-clip-text text-transparent mb-4 font-['Poppins']">
            Welcome to City Pet! 🐾
          </h2>
          <p className="text-gray-700 text-base leading-relaxed font-medium">
            We noticed you haven't added your pet yet. Register your furry friend to access their medical records, 
            track vaccinations, and get personalized care recommendations.
          </p>
        </div>

        {/* Benefits list */}
        <div className="bg-white/80 backdrop-blur-sm rounded-xl p-5 mb-6 text-sm shadow-lg border border-amber-100 relative z-10">
          <p className="font-bold text-amber-800 mb-3 font-['Poppins']">✨ Premium Features:</p>
          <ul className="space-y-3 text-gray-700">
            <li className="flex items-start">
              <span className="text-amber-500 mr-3 text-lg font-bold">✓</span>
              <span className="font-medium">Complete medical history tracking</span>
            </li>
            <li className="flex items-start">
              <span className="text-amber-500 mr-3 text-lg font-bold">✓</span>
              <span className="font-medium">Vaccination reminders & alerts</span>
            </li>
            <li className="flex items-start">
              <span className="text-amber-500 mr-3 text-lg font-bold">✓</span>
              <span className="font-medium">Secure cloud storage of pet records</span>
            </li>
            <li className="flex items-start">
              <span className="text-amber-500 mr-3 text-lg font-bold">✓</span>
              <span className="font-medium">Easy appointment booking & management</span>
            </li>
          </ul>
        </div>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row gap-3 relative z-10">
          <button
            onClick={handleAddPet}
            className="flex-1 bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500 text-white px-6 py-4 rounded-xl font-bold hover:from-amber-600 hover:via-yellow-600 hover:to-orange-600 transition-all shadow-xl hover:shadow-2xl transform hover:-translate-y-1 hover:scale-105 font-['Poppins'] text-lg"
          >
            🐕 Add My Pet Now
          </button>
          <button
            onClick={handleDismiss}
            className="flex-1 bg-white/80 backdrop-blur-sm text-gray-700 px-6 py-4 rounded-xl font-semibold hover:bg-white transition-all shadow-md hover:shadow-lg border-2 border-amber-200 hover:border-amber-300 font-['Roboto']"
          >
            Maybe Later
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}

