"use client";
import { SessionProvider } from "next-auth/react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Heart, PawPrint, Users, Calendar, DollarSign, ArrowRight, Star, Shield, Clock, MapPin, Phone, Mail, Leaf, Mountain, Waves, ChevronLeft, ChevronRight } from "lucide-react";
import Head from "next/head";
import Image from "next/image";
import { useState, useEffect } from "react";


export default function HomePageWrapper() {
  return (
    <SessionProvider>
      <Head>
        <title>City Pet Animal Hospital - Professional Pet Care & Adoption | කොළඹ පැටවුන්ගේ රෝහල</title>
        <meta name="description" content="City Pet Animal Hospital provides professional veterinary care, pet adoption services, and comprehensive animal welfare support in Sri Lanka. Find your perfect companion or get expert medical care for your pets. කොළඹ පැටවුන්ගේ රෝහල - ශ්‍රී ලංකාවේ වෘත්තීය සත්ව සෞඛ්‍ය සේවා" />
        <meta name="keywords" content="pet hospital Sri Lanka, veterinary care Colombo, pet adoption Kottawa, animal shelter Sri Lanka, pet clinic Colombo, veterinary services Sri Lanka, pet care Kottawa, animal hospital Colombo" />
      </Head>
      <HomePage />
    </SessionProvider>
  );
}

function HomePage() {
  const { data: session, status } = useSession();
  
  // Carousel state
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  // Professional images for the carousel
  const carouselImages = [
    {
      src: "/veterinary.jpg",
      alt: "Professional Veterinary Care",
      title: "Expert Veterinary Services",
      description: ""
    },
    {
      src: "/adopt.jpg", 
      alt: "Pet Adoption Center",
      title: "Find Your Perfect Companion",
      description: ""
    },
    {
      src: "/about4.jpg",
      alt: "Modern Animal Hospital",
      title: "",
      description: ""
    },
    {
      src: "/services.jpg",
      alt: "Comprehensive Pet Care",
      title: "Comprehensive Pet Care",
      description: ""
    }
  ];

  // Auto-play carousel
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => 
        prevIndex === carouselImages.length - 1 ? 0 : prevIndex + 1
      );
    }, 5000); // Change image every 5 seconds

    return () => clearInterval(interval);
  }, [carouselImages.length]);

  const goToPrevious = () => {
    setCurrentImageIndex(
      currentImageIndex === 0 ? carouselImages.length - 1 : currentImageIndex - 1
    );
  };

  const goToNext = () => {
    setCurrentImageIndex(
      currentImageIndex === carouselImages.length - 1 ? 0 : currentImageIndex + 1
    );
  };

  const features = [
    {
      icon: PawPrint,
      title: "Pet Adoption",
      description: "Find your perfect companion from our loving pets waiting for a forever home.",
      color: "bg-yellow-50 text-yellow-800 border border-yellow-200"
    },
    {
      icon: Calendar,
      title: "Veterinary Care",
      description: "Professional medical care and regular check-ups for your beloved pets.",
      color: "bg-yellow-100 text-yellow-900 border border-yellow-300"
    },
    {
      icon: Users,
      title: "Expert Staff",
      description: "Experienced veterinarians and caring staff dedicated to animal welfare.",
      color: "bg-amber-50 text-amber-800 border border-amber-200"
    },
    {
      icon: DollarSign,
      title: "Donations",
      description: "Support our mission to help animals in need through your generous donations.",
      color: "bg-orange-50 text-orange-800 border border-orange-200"
    }
  ];

  const stats = [
    { number: "500+", label: "Pets Adopted", icon: Heart },
    { number: "50+", label: "Expert Staff", icon: Users },
    { number: "24/7", label: "Emergency Care", icon: Clock },
    { number: "100%", label: "Care & Love", icon: Star }
  ];

  const services = [
    {
      title: "Pet Adoption",
      description: "Find your perfect companion",
      image: "/adopt.jpg",
      link: "/pets"
    },
    {
      title: "Veterinary Services",
      description: "Professional medical care",
      image: "/veterinary.jpg",
      link: "/services"
    },
    {
      title: "Make a Donation",
      description: "Support our mission",
      image: "/donate.jpg",
      link: "/donate"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-amber-50 to-yellow-100">
      <style jsx>{`
        @keyframes fade-in-up {
          0% {
            opacity: 0;
            transform: translateY(30px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes glow {
          0%, 100% {
            text-shadow: 0 0 5px rgba(255, 255, 255, 0.5);
          }
          50% {
            text-shadow: 0 0 20px rgba(255, 255, 255, 0.8), 0 0 30px rgba(255, 215, 0, 0.6);
          }
        }
        
        .animate-fade-in-up {
          animation: fade-in-up 1.5s ease-out forwards;
        }
        
        .animate-glow {
          animation: glow 2s ease-in-out infinite;
        }
      `}</style>
      {/* Professional Hero Section with Advanced Effects */}
      <section className="relative h-screen overflow-hidden z-10">
        {/* Animated Background Particles */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-yellow-400/60 rounded-full animate-ping"></div>
          <div className="absolute top-1/3 right-1/3 w-1 h-1 bg-yellow-300/80 rounded-full animate-pulse"></div>
          <div className="absolute bottom-1/4 left-1/3 w-3 h-3 bg-yellow-500/40 rounded-full animate-bounce"></div>
          <div className="absolute top-2/3 right-1/4 w-2 h-2 bg-yellow-400/50 rounded-full animate-ping"></div>
        </div>

        {/* Image Carousel with Enhanced Effects */}
        <div className="relative w-full h-full">
          {carouselImages.map((image, index) => (
            <div
              key={index}
              className={`absolute inset-0 transition-all duration-1500 ease-in-out ${
                index === currentImageIndex ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
              }`}
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                className="object-cover blur-sm transition-transform duration-1000"
                priority={index === 0}
              />
              {/* Dynamic gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-br from-black/40 via-black/25 to-black/35 transition-opacity duration-1000"></div>
              
              {/* Subtle light rays effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent transform -skew-x-12 animate-pulse"></div>
            </div>
          ))}
        </div>

        {/* Enhanced Navigation Arrows */}
        <button
          onClick={goToPrevious}
          className="absolute left-6 top-1/2 transform -translate-y-1/2 bg-white/15 backdrop-blur-md hover:bg-white/25 text-white p-4 rounded-full border border-white/30 transition-all duration-500 hover:scale-110 hover:shadow-2xl group"
          aria-label="Previous image"
        >
          <ChevronLeft className="h-6 w-6 group-hover:translate-x-1 transition-transform" />
        </button>
        <button
          onClick={goToNext}
          className="absolute right-6 top-1/2 transform -translate-y-1/2 bg-white/15 backdrop-blur-md hover:bg-white/25 text-white p-4 rounded-full border border-white/30 transition-all duration-500 hover:scale-110 hover:shadow-2xl group"
          aria-label="Next image"
        >
          <ChevronRight className="h-6 w-6 group-hover:-translate-x-1 transition-transform" />
        </button>

        {/* Enhanced Carousel Indicators */}
        <div className="absolute bottom-12 left-1/2 transform -translate-x-1/2 flex space-x-4">
          {carouselImages.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentImageIndex(index)}
              className={`w-4 h-4 rounded-full transition-all duration-500 border-2 ${
                index === currentImageIndex 
                  ? 'bg-yellow-400 border-yellow-300 scale-125 shadow-lg shadow-yellow-400/50' 
                  : 'bg-white/40 border-white/60 hover:bg-white/70 hover:border-white/80 hover:scale-110'
              }`}
              aria-label={`Go to image ${index + 1}`}
            />
          ))}
        </div>

        {/* Main Hero Content with Advanced Effects */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-white max-w-6xl mx-auto px-6 sm:px-8 lg:px-12">
            {/* Enhanced Professional badge */}
            <div className="inline-flex items-center gap-3 bg-gradient-to-r from-white/15 to-white/5 backdrop-blur-lg px-8 py-4 rounded-full border border-white/30 mb-10 shadow-2xl hover:scale-105 transition-all duration-500 group">
              <div className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse shadow-lg shadow-yellow-400/50"></div>
              <span className="text-sm font-bold text-yellow-100 tracking-wider uppercase">Professional Animal Care</span>
              <div className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse shadow-lg shadow-yellow-400/50"></div>
            </div>
            
            {/* Enhanced Main Heading */}
            <div className="relative mb-8">
              <h1 className="text-7xl md:text-9xl font-black font-['Inter'] leading-[0.85] tracking-tighter relative z-10">
                Welcome to
                <span className="block text-8xl md:text-[10rem] bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-500 bg-clip-text text-transparent mt-2 animate-pulse">
                  City Pet
                </span>
              </h1>
              {/* Text shadow effect */}
              <div className="absolute inset-0 text-7xl md:text-9xl font-black leading-[0.85] tracking-tighter opacity-20 blur-sm">
                Welcome to
                <span className="block text-8xl md:text-[10rem] mt-2">City Pet</span>
              </div>
            </div>
            
            {/* Enhanced Divider */}
            <div className="flex justify-center items-center gap-4 mb-10">
              <div className="w-16 h-1 bg-gradient-to-r from-transparent to-yellow-400 rounded-full"></div>
              <div className="w-3 h-3 bg-yellow-400 rounded-full animate-spin"></div>
              <div className="w-16 h-1 bg-gradient-to-l from-transparent to-yellow-400 rounded-full"></div>
            </div>
            
            {/* Enhanced Sinhala Text */}
            <div className="relative mb-12">
              <p className="text-2xl md:text-3xl font-medium font-['Inter'] max-w-5xl mx-auto leading-relaxed text-white tracking-wide bg-gradient-to-r from-black/30 via-black/20 to-black/30 backdrop-blur-lg px-10 py-8 rounded-3xl border border-white/30 shadow-2xl hover:scale-105 hover:bg-gradient-to-r hover:from-black/40 hover:via-black/30 hover:to-black/40 transition-all duration-700 group">
                <span className="inline-block animate-fade-in-up group-hover:animate-glow relative">
                  ඔවුන්ගේ ජීවිතය වෙනස් කරන්න – සුරතල් දෑත්  ගන්න 🐾
                  {/* Subtle glow effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/10 to-transparent rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                </span>
              </p>
            </div>
            
            {/* Enhanced Logo with Multiple Effects */}
            <div className="flex justify-center mb-8">
              <div className="relative group cursor-pointer">
                {/* Multiple glow layers */}
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full blur-2xl opacity-40 group-hover:opacity-60 transition-opacity duration-700"></div>
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-300 to-yellow-500 rounded-full blur-xl opacity-30 group-hover:opacity-50 transition-opacity duration-700"></div>
                
                {/* Main logo container */}
                <div className="relative bg-gradient-to-br from-white/25 to-white/10 backdrop-blur-xl p-8 rounded-full border border-white/40 shadow-2xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-700">
                  <Heart className="h-24 w-24 text-white drop-shadow-2xl group-hover:scale-110 transition-transform duration-500" />
                </div>
                
                {/* Floating particles around logo */}
                <div className="absolute -top-2 -left-2 w-2 h-2 bg-yellow-400 rounded-full animate-bounce"></div>
                <div className="absolute -top-2 -right-2 w-1 h-1 bg-yellow-300 rounded-full animate-ping"></div>
                <div className="absolute -bottom-2 -left-2 w-1 h-1 bg-yellow-500 rounded-full animate-pulse"></div>
                <div className="absolute -bottom-2 -right-2 w-2 h-2 bg-yellow-400 rounded-full animate-bounce"></div>
              </div>
            </div>
            
            
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gradient-to-r from-yellow-50 to-yellow-100 relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-yellow-200/40 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-yellow-300/30 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-800 font-['Inter'] mb-4">
              Our Impact in Sri Lanka
            </h2>
            <p className="text-xl text-slate-600 font-['Inter'] max-w-3xl mx-auto mb-4">
              Making a difference in the lives of animals across the island nation
            </p>
            <p className="text-lg text-slate-500 font-['Inter'] max-w-3xl mx-auto">
              දිවයින පුරා සතුන්ගේ ජීවිතවල වෙනසක් 
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="text-center group">
                  <div className="flex justify-center mb-6">
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-full blur-lg opacity-30 group-hover:opacity-50 transition-opacity"></div>
                      <div className="relative p-4 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-full shadow-lg group-hover:shadow-xl transition-all">
                        <Icon className="h-8 w-8 text-white" />
                      </div>
                    </div>
                  </div>
                  <div className="text-4xl md:text-5xl font-bold text-slate-800 font-['Inter'] mb-3 group-hover:text-yellow-600 transition-colors">
                    {stat.number}
                  </div>
                  <div className="text-slate-600 font-['Inter'] font-medium">
                    {stat.label}
                  </div>
                </div>
              );
            })}
          </div>
          
          {/* Action Buttons */}
          <div className="flex flex-row gap-8 justify-center items-center">
            <Link
              href="/signup"
              className="group bg-gradient-to-r from-yellow-500 to-yellow-600 text-white px-16 py-6 rounded-3xl font-bold hover:from-yellow-600 hover:to-yellow-700 transition-all transform hover:-translate-y-2 hover:shadow-2xl shadow-xl text-xl tracking-wide relative block min-w-[200px] text-center"
            >
              <span className="flex items-center justify-center gap-3">
                Get Started
                <ArrowRight className="h-6 w-6 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
            <Link
              href="/login"
              className="group border-2 border-yellow-600 text-yellow-700 px-16 py-6 rounded-3xl font-bold hover:bg-yellow-600 hover:text-white hover:border-yellow-600 transition-all transform hover:-translate-y-2 backdrop-blur-md text-xl tracking-wide relative block min-w-[200px] text-center"
            >
              <span className="flex items-center justify-center gap-3">
                Sign In
                <Users className="h-6 w-6 group-hover:scale-110 transition-transform" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-gradient-to-br from-yellow-50 via-white to-yellow-100 relative overflow-hidden">
        {/* Sri Lankan-inspired decorative patterns */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-64 h-64 bg-yellow-200/30 rounded-full blur-2xl"></div>
          <div className="absolute bottom-20 right-10 w-80 h-80 bg-yellow-300/20 rounded-full blur-2xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-yellow-100/20 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 mb-6">
              <Mountain className="h-8 w-8 text-yellow-600" />
              <span className="text-yellow-600 font-semibold text-lg">Sri Lankan Excellence</span>
              <Mountain className="h-8 w-8 text-yellow-600" />
            </div>
            <h2 className="text-4xl md:text-6xl font-bold text-slate-800 font-['Inter'] mb-6">
              Why Choose City Pet?
            </h2>
            <p className="text-xl text-slate-600 font-['Inter'] max-w-4xl mx-auto leading-relaxed">
              We're committed to providing the best care for animals with the warmth and compassion 
              that defines Sri Lankan hospitality.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="group bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 border border-white/50">
                  <div className={`inline-flex p-4 rounded-xl mb-6 ${feature.color} group-hover:scale-110 transition-transform`}>
                    <Icon className="h-8 w-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-800 font-['Inter'] mb-4 group-hover:text-yellow-600 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-slate-600 font-['Inter'] leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-24 bg-gradient-to-br from-white via-yellow-50 to-yellow-100 relative overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-96 h-96 bg-yellow-200/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-yellow-300/20 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 mb-6">
              <Leaf className="h-8 w-8 text-yellow-600" />
              <span className="text-yellow-600 font-semibold text-lg">Comprehensive Care</span>
              <Leaf className="h-8 w-8 text-yellow-600" />
            </div>
            <h2 className="text-4xl md:text-6xl font-bold text-slate-800 font-['Inter'] mb-6">
              Our Services
            </h2>
            <p className="text-xl text-slate-600 font-['Inter'] max-w-4xl mx-auto leading-relaxed">
              Discover how we can help you and your pets with our comprehensive services, 
              delivered with Sri Lankan warmth and international standards.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <Link
                key={index}
                href={service.link}
                className="group bg-white/90 backdrop-blur-sm rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-3 border border-white/50"
              >
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent group-hover:from-black/60 transition-all"></div>
                  <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </div>
                <div className="p-8">
                  <h3 className="text-2xl font-bold text-slate-800 font-['Inter'] mb-4 group-hover:text-yellow-600 transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-slate-600 font-['Inter'] mb-6 leading-relaxed">
                    {service.description}
                  </p>
                  <div className="flex items-center text-yellow-600 font-semibold group-hover:text-yellow-700 transition-colors">
                    <span className="text-lg">Learn More</span>
                    <ArrowRight className="h-5 w-5 ml-2 group-hover:translate-x-2 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-br from-yellow-600 via-yellow-700 to-yellow-800 text-white relative overflow-hidden">
        {/* Sri Lankan-inspired decorative elements */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-full h-full">
            <div className="absolute top-20 left-20 w-64 h-64 bg-yellow-400/15 rounded-full blur-3xl"></div>
            <div className="absolute bottom-20 right-20 w-80 h-80 bg-yellow-300/10 rounded-full blur-3xl"></div>
            <div className="absolute top-1/2 left-1/3 w-48 h-48 bg-yellow-500/10 rounded-full blur-2xl"></div>
          </div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex justify-center mb-8">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-full blur-xl opacity-50"></div>
              <div className="relative bg-white/10 backdrop-blur-sm p-6 rounded-full border border-white/20">
                <Waves className="h-12 w-12 text-yellow-200" />
              </div>
            </div>
          </div>
          
          <h2 className="text-4xl md:text-6xl font-bold font-['Inter'] mb-8 leading-tight">
            Ready to Make a Difference?
          </h2>
          <p className="text-xl md:text-2xl font-['Inter'] mb-12 max-w-4xl mx-auto opacity-95 leading-relaxed">
            Whether you want to adopt a pet, get veterinary care, or support our mission, 
            we're here to help you every step of the way with 
            <span className="text-yellow-200 font-semibold"> Sri Lankan hospitality</span>.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Link
              href="/donate"
              className="group bg-gradient-to-r from-yellow-500 to-yellow-600 text-white px-12 py-5 rounded-2xl font-bold hover:from-yellow-600 hover:to-yellow-700 transition-all transform hover:-translate-y-2 hover:shadow-2xl font-['Inter'] shadow-xl text-lg"
            >
              <span className="flex items-center justify-center gap-3">
                <DollarSign className="h-6 w-6 group-hover:scale-110 transition-transform" />
                Make a Donation
              </span>
            </Link>
            <Link
              href="/contact"
              className="group border-2 border-white/80 text-white px-12 py-5 rounded-2xl font-bold hover:bg-white/10 hover:border-white transition-all transform hover:-translate-y-2 backdrop-blur-sm font-['Inter'] text-lg"
            >
              <span className="flex items-center justify-center gap-3">
                <Phone className="h-6 w-6 group-hover:scale-110 transition-transform" />
                Contact Us
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white py-16 relative overflow-hidden">
        {/* Sri Lankan-inspired decorative elements */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-96 h-96 bg-yellow-500/5 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-80 h-80 bg-yellow-400/5 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="md:col-span-1">
              <div className="flex items-center space-x-3 mb-6">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-full blur-lg opacity-50"></div>
                  <div className="relative bg-gradient-to-r from-yellow-500 to-yellow-600 p-3 rounded-full">
                    <Heart className="h-8 w-8 text-white" />
                  </div>
                </div>
                <span className="text-2xl font-bold font-['Inter']">City Pet Animal Hospital</span>
              </div>
              <p className="text-gray-300 font-['Inter'] leading-relaxed mb-6">
                Connecting hearts, saving lives. Your trusted partner in pet adoption and veterinary care 
                with the warmth of Sri Lankan hospitality.
              </p>
              <div className="flex items-center gap-2 text-yellow-400">
                <MapPin className="h-5 w-5" />
                <span className="font-semibold">Located in Kottawa, Sri Lanka</span>
              </div>
            </div>
            
            <div>
              <h3 className="text-xl font-bold mb-6 font-['Inter'] text-yellow-400">Quick Links</h3>
              <ul className="space-y-3 font-['Inter']">
                <li>
                  <Link href="/about" className="text-gray-300 hover:text-white hover:text-yellow-400 transition-colors duration-300 flex items-center gap-2">
                    <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/services" className="text-gray-300 hover:text-white hover:text-yellow-400 transition-colors duration-300 flex items-center gap-2">
                    <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                    Services
                  </Link>
                </li>
                <li>
                  <Link href="/pets" className="text-gray-300 hover:text-white hover:text-yellow-400 transition-colors duration-300 flex items-center gap-2">
                    <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                    Adopt a Pet
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="text-gray-300 hover:text-white hover:text-yellow-400 transition-colors duration-300 flex items-center gap-2">
                    <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-xl font-bold mb-6 font-['Inter'] text-yellow-400">Services</h3>
              <ul className="space-y-3 font-['Inter']">
                <li>
                  <Link href="/services#adoption" className="text-gray-300 hover:text-white hover:text-yellow-400 transition-colors duration-300">
                    Pet Adoption
                  </Link>
                </li>
                <li>
                  <Link href="/services#veterinary" className="text-gray-300 hover:text-white hover:text-yellow-400 transition-colors duration-300">
                    Veterinary Care
                  </Link>
                </li>
                <li>
                  <Link href="/services#emergency" className="text-gray-300 hover:text-white hover:text-yellow-400 transition-colors duration-300">
                    Emergency Services
                  </Link>
                </li>
                <li>
                  <Link href="/services#grooming" className="text-gray-300 hover:text-white hover:text-yellow-400 transition-colors duration-300">
                    Pet Grooming
                  </Link>
                </li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-xl font-bold mb-6 font-['Inter'] text-yellow-400">Contact Info</h3>
              <ul className="space-y-4 text-gray-300 font-['Inter']">
                <li className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-yellow-500 mt-1 flex-shrink-0" />
                  <div>
                    <div>No. 133/2E, High level Road,</div>
                    <div>Kottawa, Sri Lanka</div>
                  </div>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-yellow-500" />
                  <div>
                    <div>Phone: 0777901213</div>
                    <div>Emergency: 0718314202</div>
                  </div>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-yellow-500" />
                  <div>info@citypet.lk</div>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-slate-700 mt-12 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-gray-400 font-['Inter'] text-center md:text-left">
                &copy; 2025 City Pet Animal Hospital. All rights reserved. 
                <span className="text-yellow-400">Proudly serving Sri Lanka</span>
              </p>
              <div className="flex items-center gap-2 text-yellow-400">
                <Mountain className="h-5 w-5" />
                <span className="font-semibold">Made with ❤️ in Sri Lanka</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
