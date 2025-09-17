"use client";
import { SessionProvider } from "next-auth/react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Heart, PawPrint, Users, Calendar, DollarSign, ArrowRight, Star, Shield, Clock, MapPin, Phone, Mail } from "lucide-react";
import Head from "next/head";
import Image from "next/image";


export default function HomePageWrapper() {
  return (
    <SessionProvider>
      <Head>
        <title>City Pet Animal Hospital - Professional Pet Care & Adoption</title>
        <meta name="description" content="City Pet Animal Hospital provides professional veterinary care, pet adoption services, and comprehensive animal welfare support. Find your perfect companion or get expert medical care for your pets." />
        <meta name="keywords" content="pet hospital, veterinary care, pet adoption, animal shelter, pet clinic, veterinary services, pet care, animal hospital" />
      </Head>
      <HomePage />
    </SessionProvider>
  );
}

function HomePage() {
  const { data: session, status } = useSession();

  const features = [
    {
      icon: PawPrint,
      title: "Pet Adoption",
      description: "Find your perfect companion from our loving pets waiting for a forever home.",
      color: "bg-blue-100 text-blue-600"
    },
    {
      icon: Calendar,
      title: "Veterinary Care",
      description: "Professional medical care and regular check-ups for your beloved pets.",
      color: "bg-green-100 text-green-600"
    },
    {
      icon: Users,
      title: "Expert Staff",
      description: "Experienced veterinarians and caring staff dedicated to animal welfare.",
      color: "bg-purple-100 text-purple-600"
    },
    {
      icon: DollarSign,
      title: "Donations",
      description: "Support our mission to help animals in need through your generous donations.",
      color: "bg-orange-100 text-orange-600"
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
    <div className="min-h-screen bg-[#F9F7F4]">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#6D9886] to-[#5a8070] text-white overflow-hidden">
        <div className="absolute inset-0 bg-black ">
        <Image
            src="/home1.jpeg?height=400&width=1200"
            alt="PetCare Hub Facility"
            fill
            className="object-cover"
          />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <Heart className="h-16 w-16 text-white" />
            </div>
            <h1 className="text-4xl md:text-6xl font-bold font-['Poppins'] mb-6 leading-tight">
              Welcome to City Pet
              <span className="block text-2xl md:text-3xl font-normal mt-2">Animal Hospital & Adoption Center</span>
            </h1>
            <p className="text-xl md:text-2xl font-['Roboto'] mb-8 max-w-3xl mx-auto opacity-90">
              Providing love, care, and a second chance for animals in need. 
              Find your perfect companion or get expert veterinary care.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {status === "authenticated" ? (
                <>
                  <Link
                    href="/pets"
                    className="bg-white text-[#6D9886] px-8 py-4 rounded-xl font-semibold hover:bg-gray-100 transition-all transform hover:-translate-y-1 font-['Roboto']"
                  >
                    Adopt a Pet
                  </Link>
                  <Link
                    href="/services"
                    className="border-2 border-white text-white px-8 py-4 rounded-xl font-semibold hover:bg-white hover:text-[#6D9886] transition-all transform hover:-translate-y-1 font-['Roboto']"
                  >
                    Our Services
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/signup"
                    className="bg-white text-[#6D9886] px-8 py-4 rounded-xl font-semibold hover:bg-gray-100 transition-all transform hover:-translate-y-1 font-['Roboto']"
                  >
                    Get Started
                  </Link>
                  <Link
                    href="/login"
                    className="border-2 border-white text-white px-8 py-4 rounded-xl font-semibold hover:bg-white hover:text-[#6D9886] transition-all transform hover:-translate-y-1 font-['Roboto']"
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="text-center">
                  <div className="flex justify-center mb-4">
                    <div className="p-3 bg-[#6D9886] rounded-full">
                      <Icon className="h-8 w-8 text-white" />
                    </div>
                  </div>
                  <div className="text-3xl md:text-4xl font-bold text-[#1C1C1C] font-['Poppins'] mb-2">
                    {stat.number}
                  </div>
                  <div className="text-[#666666] font-['Roboto']">
                    {stat.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-[#F9F7F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-[#1C1C1C] font-['Poppins'] mb-4">
              Why Choose City Pet?
            </h2>
            <p className="text-xl text-[#666666] font-['Roboto'] max-w-3xl mx-auto">
              We're committed to providing the best care for animals and finding them loving homes.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-all transform hover:-translate-y-1">
                  <div className={`inline-flex p-3 rounded-lg mb-4 ${feature.color}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-semibold text-[#1C1C1C] font-['Poppins'] mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-[#666666] font-['Roboto'] leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-[#1C1C1C] font-['Poppins'] mb-4">
              Our Services
            </h2>
            <p className="text-xl text-[#666666] font-['Roboto'] max-w-3xl mx-auto">
              Discover how we can help you and your pets with our comprehensive services.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <Link
                key={index}
                href={service.link}
                className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all transform hover:-translate-y-2"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black opacity-20 group-hover:opacity-30 transition-opacity"></div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-[#1C1C1C] font-['Poppins'] mb-2">
                    {service.title}
                  </h3>
                  <p className="text-[#666666] font-['Roboto'] mb-4">
                    {service.description}
                  </p>
                  <div className="flex items-center text-[#6D9886] font-semibold group-hover:text-[#5a8070] transition-colors">
                    <span>Learn More</span>
                    <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold font-['Poppins'] mb-6">
            Ready to Make a Difference?
          </h2>
          <p className="text-xl font-['Roboto'] mb-8 max-w-3xl mx-auto opacity-90">
            Whether you want to adopt a pet, get veterinary care, or support our mission, 
            we're here to help you every step of the way.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/donate"
              className="bg-yellow-600 text-[#fefffe] px-8 py-4 rounded-xl font-semibold hover:bg-black-400 transition-all transform hover:-translate-y-1 font-['Roboto']"
            >
              Make a Donation
            </Link>
            <Link
              href="/contact"
              className="border-2 border-white text-white px-8 py-4 rounded-xl font-semibold hover:bg-white hover:text-[#6D9886] transition-all transform hover:-translate-y-1 font-['Roboto']"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1C1C1C] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Heart className="h-8 w-8 text-[#6D9886]" />
                <span className="text-xl font-bold font-['Poppins']">City Pet Animal Hospital</span>
              </div>
              <p className="text-gray-400 font-['Roboto']">
                Connecting hearts, saving lives. Your trusted partner in pet adoption and veterinary care.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-bold mb-4 font-['Poppins']">Quick Links</h3>
              <ul className="space-y-2 font-['Roboto']">
                <li>
                  <Link href="/about" className="text-gray-400 hover:text-white transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/services" className="text-gray-400 hover:text-white transition-colors">
                    Services
                  </Link>
                </li>
                <li>
                  <Link href="/pets" className="text-gray-400 hover:text-white transition-colors">
                    Adopt a Pet
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="text-gray-400 hover:text-white transition-colors">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-bold mb-4 font-['Poppins']">Services</h3>
              <ul className="space-y-2 font-['Roboto']">
                <li>
                  <Link href="/services#adoption" className="text-gray-400 hover:text-white transition-colors">
                    Pet Adoption
                  </Link>
                </li>
                <li>
                  <Link href="/services#veterinary" className="text-gray-400 hover:text-white transition-colors">
                    Veterinary Care
                  </Link>
                </li>
                <li>
                  <Link href="/services#emergency" className="text-gray-400 hover:text-white transition-colors">
                    Emergency Services
                  </Link>
                </li>
                <li>
                  <Link href="/services#grooming" className="text-gray-400 hover:text-white transition-colors">
                    Pet Grooming
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-bold mb-4 font-['Poppins']">Contact Info</h3>
              <ul className="space-y-2 text-gray-400 font-['Roboto']">
                 <li>No. 133/2E, High level Road,</li>
                <li>Kottawa. Sri Lanka</li>
                <li>Phone: 0777901213</li>
                <li>Emergency: 0718314202</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400 font-['Roboto']">
            <p>&copy; 2025 City Pet Animal Hospital. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
