"use client";
import { SessionProvider } from "next-auth/react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  PawPrint, Eye, Plus, Heart, MapPin, Shield, Phone, Mail, User, AlertCircle, 
  CheckCircle, Info, Search, Calendar, Star, Sparkles, ArrowRight
} from "lucide-react";

export default function StreetPetsPage() {
  return (
    <SessionProvider>
      <StreetPetsContent />
    </SessionProvider>
  );
}

function StreetPetsContent() {
  const { data: session } = useSession();
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-amber-50 to-orange-50">
      {/* Hero Section with Background Image */}
      <div className="relative bg-gradient-to-br from-amber-400 via-yellow-400 to-orange-400 text-gray-900 overflow-hidden">
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-0 w-full h-full">
            <div className="absolute top-10 left-10 w-64 h-64 bg-white rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute top-40 right-20 w-96 h-96 bg-orange-300 rounded-full blur-3xl animate-pulse delay-1000"></div>
            <div className="absolute bottom-20 left-1/3 w-80 h-80 bg-yellow-300 rounded-full blur-3xl animate-pulse delay-500"></div>
          </div>
        </div>

        {/* Decorative Paw Prints */}
        <div className="absolute inset-0 opacity-10">
          <PawPrint className="absolute top-20 left-20 h-24 w-24 transform -rotate-12" />
          <PawPrint className="absolute top-40 right-40 h-32 w-32 transform rotate-45" />
          <PawPrint className="absolute bottom-20 left-1/4 h-20 w-20 transform rotate-12" />
          <PawPrint className="absolute bottom-40 right-20 h-28 w-28 transform -rotate-45" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-16 sm:py-20 md:py-28 lg:py-32">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Left Content */}
            <div className="text-center lg:text-left">
              {/* Badge */}
              <div className="inline-flex items-center space-x-2 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg mb-6">
                <Sparkles className="h-4 w-4 text-amber-600" />
                <span className="text-sm font-semibold text-gray-800">Community-Driven Pet Adoption</span>
              </div>

              {/* Title */}
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black mb-6 font-['Poppins'] leading-tight">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-gray-900 via-gray-800 to-amber-900">
                  Street Pets
                </span>
                <br />
                <span className="text-gray-800">Need Love Too</span>
              </h1>
              
              {/* Subtitle */}
              <p className="text-lg sm:text-xl md:text-2xl text-gray-700 mb-8 sm:mb-10 leading-relaxed max-w-xl mx-auto lg:mx-0">
                A compassionate platform connecting street pets with loving homes. 
                <span className="block mt-2 font-semibold text-amber-800">Every pet deserves a second chance! 🐾</span>
              </p>

              {/* Main CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link
                  href="/street-pets/browse"
                  className="group relative bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-3 overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-orange-400 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <Search className="h-6 w-6 relative z-10" />
                  <span className="relative z-10">Browse Pets</span>
                  <ArrowRight className="h-5 w-5 relative z-10 group-hover:translate-x-1 transition-transform" />
                </Link>

                {session ? (
                  <Link
                    href="/street-pets/add"
                    className="group relative bg-white text-amber-600 border-2 border-amber-400 px-8 py-4 rounded-2xl font-bold text-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-3"
                  >
                    <Plus className="h-6 w-6 group-hover:rotate-90 transition-transform duration-300" />
                    <span>Post a Pet</span>
                  </Link>
                ) : (
                  <button
                    onClick={() => router.push('/login')}
                    className="group relative bg-white text-amber-600 border-2 border-amber-400 px-8 py-4 rounded-2xl font-bold text-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-3"
                  >
                    <User className="h-6 w-6" />
                    <span>Login to Post</span>
                  </button>
                )}
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 mt-10 max-w-md mx-auto lg:mx-0">
                <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-lg">
                  <div className="text-2xl font-bold text-amber-600">100+</div>
                  <div className="text-xs text-gray-600 mt-1">Pets Helped</div>
                </div>
                <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-lg">
                  <div className="text-2xl font-bold text-amber-600">50+</div>
                  <div className="text-xs text-gray-600 mt-1">Happy Homes</div>
                </div>
                <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-lg">
                  <div className="text-2xl font-bold text-amber-600">24/7</div>
                  <div className="text-xs text-gray-600 mt-1">Available</div>
                </div>
              </div>
            </div>

            {/* Right Image */}
            <div className="relative hidden lg:block">
              <div className="relative h-[500px] w-full">
                {/* Placeholder for hero image - replace with actual pet image */}
                
                <div className="absolute inset-0 bg-gradient-to-br from-white to-yellow-100 rounded-3xl shadow-2xl overflow-hidden">
                  <div className="flex items-center justify-center h-full">
                    <PawPrint className="h-64 w-64 text-amber-300 opacity-50" />
                  </div>
                </div>
                
                {/* Floating Card */}
                <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-2xl p-6 max-w-xs">
                  <div className="flex items-center space-x-4">
                    <div className="bg-gradient-to-br from-amber-400 to-orange-400 p-3 rounded-xl">
                      <Heart className="h-8 w-8 text-white" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-gray-900">2,500+</div>
                      <div className="text-sm text-gray-600">Lives Changed</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* How It Works Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-16 sm:py-20 md:py-24">
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-amber-100 to-yellow-100 px-6 py-3 rounded-full mb-6">
            <Star className="h-5 w-5 text-amber-600" />
            <span className="text-sm font-bold text-amber-800 uppercase tracking-wide">Simple Process</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4 font-['Poppins']">
            How It Works
          </h2>
          <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
            Three simple steps to help street pets find their forever homes
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {/* Step 1 */}
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-amber-400 to-yellow-400 rounded-3xl blur opacity-25 group-hover:opacity-50 transition duration-300"></div>
            <div className="relative bg-white rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 h-full">
              <div className="absolute -top-6 left-8">
                <div className="bg-gradient-to-br from-amber-500 to-orange-500 text-white w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xl shadow-lg">
                  1
                </div>
              </div>
              <div className="bg-gradient-to-br from-amber-400 to-yellow-400 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 mt-4 shadow-lg">
                <Plus className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4 font-['Poppins']">
                Post a Pet
              </h3>
              <p className="text-gray-600 leading-relaxed mb-4">
                Found a street pet? Login and create a listing with photos, details, and your contact info. It takes just 2 minutes!
              </p>
              <div className="flex items-center text-sm text-amber-600 font-semibold">
                <CheckCircle className="h-4 w-4 mr-2" />
                Login Required
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-yellow-400 to-amber-400 rounded-3xl blur opacity-25 group-hover:opacity-50 transition duration-300"></div>
            <div className="relative bg-white rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 h-full">
              <div className="absolute -top-6 left-8">
                <div className="bg-gradient-to-br from-yellow-500 to-amber-500 text-white w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xl shadow-lg">
                  2
                </div>
              </div>
              <div className="bg-gradient-to-br from-yellow-400 to-amber-400 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 mt-4 shadow-lg">
                <Search className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4 font-['Poppins']">
                Browse & Search
              </h3>
              <p className="text-gray-600 leading-relaxed mb-4">
                Explore available pets, filter by type, location, and size. View detailed profiles with photos and descriptions.
              </p>
              <div className="flex items-center text-sm text-amber-600 font-semibold">
                <Eye className="h-4 w-4 mr-2" />
                Open to Everyone
              </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-orange-400 to-amber-400 rounded-3xl blur opacity-25 group-hover:opacity-50 transition duration-300"></div>
            <div className="relative bg-white rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 h-full">
              <div className="absolute -top-6 left-8">
                <div className="bg-gradient-to-br from-orange-500 to-amber-500 text-white w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xl shadow-lg">
                  3
                </div>
              </div>
              <div className="bg-gradient-to-br from-orange-400 to-amber-400 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 mt-4 shadow-lg">
                <Heart className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4 font-['Poppins']">
                Connect & Adopt
              </h3>
              <p className="text-gray-600 leading-relaxed mb-4">
                Found your perfect match? Reveal contact info, reach out directly via phone or email, and arrange a safe meet-up.
              </p>
              <div className="flex items-center text-sm text-amber-600 font-semibold">
                <Phone className="h-4 w-4 mr-2" />
                Direct Contact
              </div>
            </div>
          </div>
        </div>

        {/* Quick Action Cards */}
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <Link
            href="/street-pets/browse"
            className="group relative bg-white hover:bg-gradient-to-br hover:from-white hover:to-yellow-50 rounded-2xl shadow-xl p-8 transition-all duration-300 transform hover:-translate-y-2 hover:shadow-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="bg-gradient-to-br from-amber-400 to-yellow-400 p-4 rounded-xl shadow-lg group-hover:scale-110 transition-transform">
                <Search className="h-8 w-8 text-white" />
              </div>
              <ArrowRight className="h-6 w-6 text-amber-600 group-hover:translate-x-2 transition-transform" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2 font-['Poppins']">Browse Pets</h3>
            <p className="text-gray-600">Explore pets waiting for homes</p>
          </Link>

          {session ? (
            <Link
              href="/street-pets/add"
              className="group relative bg-gradient-to-br from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 rounded-2xl shadow-xl p-8 transition-all duration-300 transform hover:-translate-y-2 hover:shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="bg-white/20 backdrop-blur-sm p-4 rounded-xl shadow-lg group-hover:scale-110 transition-transform">
                  <Plus className="h-8 w-8 text-white" />
                </div>
                <ArrowRight className="h-6 w-6 text-white group-hover:translate-x-2 transition-transform" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2 font-['Poppins']">Post a Pet</h3>
              <p className="text-yellow-100">Help a pet find their family</p>
            </Link>
          ) : (
            <button
              onClick={() => router.push('/login')}
              className="group relative bg-gradient-to-br from-gray-700 to-gray-800 hover:from-gray-800 hover:to-gray-900 rounded-2xl shadow-xl p-8 transition-all duration-300 transform hover:-translate-y-2 hover:shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl shadow-lg group-hover:scale-110 transition-transform">
                  <User className="h-8 w-8 text-white" />
                </div>
                <ArrowRight className="h-6 w-6 text-white group-hover:translate-x-2 transition-transform" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2 font-['Poppins']">Login to Post</h3>
              <p className="text-gray-300">Join our community today</p>
            </button>
          )}
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4 font-['Poppins']">
              Why Choose Street Pets?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              A trusted platform with powerful features to ensure safe, successful adoptions
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-2xl p-6 text-center border-2 border-yellow-200 hover:shadow-xl transition-all">
              <MapPin className="h-12 w-12 text-amber-600 mx-auto mb-4" />
              <h4 className="font-bold text-gray-900 mb-2 text-lg">Location-Based</h4>
              <p className="text-sm text-gray-600">Find pets near you with smart filtering</p>
            </div>

            <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-2xl p-6 text-center border-2 border-yellow-200 hover:shadow-xl transition-all">
              <Shield className="h-12 w-12 text-amber-600 mx-auto mb-4" />
              <h4 className="font-bold text-gray-900 mb-2 text-lg">Verified Users</h4>
              <p className="text-sm text-gray-600">Only registered users can post</p>
            </div>

            <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-2xl p-6 text-center border-2 border-yellow-200 hover:shadow-xl transition-all">
              <Phone className="h-12 w-12 text-amber-600 mx-auto mb-4" />
              <h4 className="font-bold text-gray-900 mb-2 text-lg">Direct Contact</h4>
              <p className="text-sm text-gray-600">Connect immediately with posters</p>
            </div>

            <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-2xl p-6 text-center border-2 border-yellow-200 hover:shadow-xl transition-all">
              <Sparkles className="h-12 w-12 text-amber-600 mx-auto mb-4" />
              <h4 className="font-bold text-gray-900 mb-2 text-lg">Easy to Use</h4>
              <p className="text-sm text-gray-600">Simple, intuitive interface</p>
            </div>
          </div>
        </div>
      </div>

      {/* Important Disclaimer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-12 sm:py-16">
        <div className="bg-gradient-to-br from-yellow-100 via-amber-100 to-orange-100 border-4 border-amber-300 rounded-3xl p-8 sm:p-10 shadow-2xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-6">
            <div className="flex-shrink-0">
              <div className="bg-gradient-to-br from-amber-500 to-orange-500 p-4 rounded-2xl shadow-lg">
                <AlertCircle className="h-10 w-10 text-white" />
              </div>
            </div>
            <div className="flex-1">
              <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 font-['Poppins'] flex items-center">
                <Shield className="h-6 w-6 mr-2 text-amber-600" />
                Important Safety Notice
              </h3>
              <p className="text-gray-700 leading-relaxed text-base sm:text-lg mb-4">
                <strong className="text-amber-800">City Pet Animal Hospital</strong> provides this platform as a free community service. 
                We are <strong className="text-red-600">NOT responsible</strong> for:
              </p>
              <ul className="space-y-2 text-gray-700">
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-amber-600 mr-2 flex-shrink-0 mt-0.5" />
                  <span>Accuracy of listings or pet information</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-amber-600 mr-2 flex-shrink-0 mt-0.5" />
                  <span>Adoption arrangements or agreements</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-amber-600 mr-2 flex-shrink-0 mt-0.5" />
                  <span>Pet health, behavior, or any issues post-adoption</span>
                </li>
              </ul>
              <div className="mt-6 bg-white/60 backdrop-blur-sm rounded-xl p-4 border-2 border-amber-300">
                <p className="text-sm font-semibold text-gray-800">
                  ⚠️ Always meet in safe public places, verify information, and exercise caution!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Final CTA */}
      <div className="bg-gradient-to-br from-amber-500 via-yellow-500 to-orange-500 py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-8 text-center">
          <Heart className="h-16 w-16 text-white mx-auto mb-6 animate-pulse" />
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-6 font-['Poppins']">
            Ready to Change a Life?
          </h2>
          <p className="text-xl sm:text-2xl text-yellow-100 mb-10">
            Every pet deserves love. Start your journey today!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/street-pets/browse"
              className="bg-white text-amber-600 px-10 py-5 rounded-2xl font-bold text-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
            >
              Browse Pets Now
            </Link>
            {session && (
              <Link
                href="/street-pets/add"
                className="bg-gray-900 text-white px-10 py-5 rounded-2xl font-bold text-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
              >
                Post a Pet
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
