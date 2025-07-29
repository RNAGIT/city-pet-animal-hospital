"use client"
import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { ChevronLeft, ChevronRight, Heart, Users, Clock, Star, ArrowRight } from "lucide-react"

export default function HomePage() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [stats, setStats] = useState({
    petsAdopted: 0,
    staffMembers: 0,
    emergencyCare: 24,
  })

  const heroSlides = [
    {
      image: "/adopt.jpg?height=600&width=1200",
      title: "Find Your Perfect Companion",
      subtitle: "Discover loving pets waiting for their forever homes",
      primaryCTA: "Adopt Now",
      secondaryCTA: "Browse Pets",
    },
    {
      image: "/veterinary.jpg?height=600&width=1200",
      title: "Professional Veterinary Care",
      subtitle: "Expert medical care for your beloved pets",
      primaryCTA: "Book Appointment",
      secondaryCTA: "Our Services",
    },
    {
      image: "/donate.jpg?height=600&width=1200",
      title: "Make a Difference - Donate Today",
      subtitle: "Your support helps us save more lives",
      primaryCTA: "Donate Now",
      secondaryCTA: "Learn More",
    },
    {
      image: "/success.jpg?height=600&width=1200",
      title: "Adoption Success Stories",
      subtitle: "See the amazing transformations of our rescued pets",
      primaryCTA: "Read Stories",
      secondaryCTA: "View Gallery",
    },
  ]

  const featuredPets = [
    {
      id: 1,
      name: "Buddy",
      breed: "Golden Retriever",
      age: "2 years",
      image: "/placeholder.svg?height=300&width=300",
      traits: ["Friendly", "Good with kids"],
    },
    {
      id: 2,
      name: "Luna",
      breed: "Persian Cat",
      age: "1 year",
      image: "/placeholder.svg?height=300&width=300",
      traits: ["Calm", "Indoor cat"],
    },
    {
      id: 3,
      name: "Max",
      breed: "German Shepherd",
      age: "3 years",
      image: "/placeholder.svg?height=300&width=300",
      traits: ["Loyal", "Trained"],
    },
    {
      id: 4,
      name: "Bella",
      breed: "Labrador Mix",
      age: "4 years",
      image: "/placeholder.svg?height=300&width=300",
      traits: ["Energetic", "Loves walks"],
    },
    {
      id: 5,
      name: "Whiskers",
      breed: "Tabby Cat",
      age: "2 years",
      image: "/placeholder.svg?height=300&width=300",
      traits: ["Playful", "Good with pets"],
    },
    {
      id: 6,
      name: "Rocky",
      breed: "Bulldog",
      age: "5 years",
      image: "/placeholder.svg?height=300&width=300",
      traits: ["Gentle", "Low energy"],
    },
  ]

  const testimonials = [
    {
      id: 1,
      name: "Sarah Johnson",
      pet: "Adopted Max",
      rating: 5,
      text: "The adoption process was seamless and the staff was incredibly helpful. Max has brought so much joy to our family!",
      image: "/placeholder.svg?height=80&width=80",
      date: "2 months ago",
    },
    {
      id: 2,
      name: "Mike Chen",
      pet: "Adopted Luna",
      rating: 5,
      text: "Professional veterinary care and amazing support. Luna is healthy and happy in her new home.",
      image: "/placeholder.svg?height=80&width=80",
      date: "1 month ago",
    },
    {
      id: 3,
      name: "Emily Davis",
      pet: "Adopted Buddy",
      rating: 5,
      text: "The staff helped us find the perfect match for our family. Buddy is everything we hoped for and more!",
      image: "/placeholder.svg?height=80&width=80",
      date: "3 weeks ago",
    },
  ]

  // Auto-play carousel
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [heroSlides.length])

  // Animate stats counter
  useEffect(() => {
    const animateStats = () => {
      const duration = 2000
      const steps = 60
      const stepDuration = duration / steps

      let step = 0
      const timer = setInterval(() => {
        step++
        const progress = step / steps

        setStats({
          petsAdopted: Math.floor(500 * progress),
          staffMembers: Math.floor(50 * progress),
          emergencyCare: 24,
        })

        if (step >= steps) clearInterval(timer)
      }, stepDuration)
    }

    animateStats()
  }, [])

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/" className="flex items-center space-x-2">
                <Heart className="h-8 w-8 text-[#204d3a]" />
                <span className="text-xl font-bold text-[#1C1C1C] font-['Poppins']">City Pet Animal Hospital</span>
              </Link>
            </div>

            <div className="hidden md:flex items-center space-x-8">
              <Link href="/" className="text-[#6D9886] font-medium border-b-2 border-[#6D9886] pb-1">
                Home
              </Link>
              <Link href="/about" className="text-[#333333] hover:text-[#6D9886] transition-colors">
                About
              </Link>
              <Link href="/services" className="text-[#333333] hover:text-[#6D9886] transition-colors">
                Services
              </Link>
              <Link href="/pets" className="text-[#333333] hover:text-[#6D9886] transition-colors">
                Pets
              </Link>
              <Link href="/contact" className="text-[#333333] hover:text-[#6D9886] transition-colors">
                Contact
              </Link>
              <Link
                href="/donate"
                className="bg-[#FFB344] text-white px-4 py-2 rounded-lg hover:bg-[#e09d3a] transition-colors"
              >
                Donate
              </Link>
            </div>

            <div className="flex items-center space-x-4">
              <Link href="/login" className="text-[#333333] hover:text-[#6D9886] transition-colors">
                Login
              </Link>
              <Link
                href="/signup"
                className="bg-[#6D9886] text-white px-4 py-2 rounded-lg hover:bg-[#5a8070] transition-all transform hover:-translate-y-0.5"
              >
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative h-screen overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src={heroSlides[currentSlide].image || "/placeholder.svg"}
            alt={heroSlides[currentSlide].title}
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-black bg-opacity-40"></div>
        </div>

        <div className="relative z-10 h-full flex items-center justify-center text-center text-white">
          <div className="max-w-4xl mx-auto px-4">
            <h1 className="text-5xl md:text-7xl font-bold mb-6 font-['Poppins'] animate-fade-in">
              {heroSlides[currentSlide].title}
            </h1>
            <p className="text-xl md:text-2xl mb-8 font-['Roboto'] animate-fade-in-delay">
              {heroSlides[currentSlide].subtitle}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-delay-2">
              <button className="bg-[#6D9886] text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-[#5a8070] transition-all transform hover:-translate-y-1 hover:shadow-lg">
                {heroSlides[currentSlide].primaryCTA}
              </button>
              <button className="border-2 border-white text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-white hover:text-[#6D9886] transition-all transform hover:-translate-y-1">
                {heroSlides[currentSlide].secondaryCTA}
              </button>
            </div>
          </div>
        </div>

        {/* Carousel Controls */}
        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-20 hover:bg-opacity-30 text-white p-2 rounded-full transition-all"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-20 hover:bg-opacity-30 text-white p-2 rounded-full transition-all"
        >
          <ChevronRight className="h-6 w-6" />
        </button>

        {/* Carousel Dots */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-2">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition-all ${
                index === currentSlide ? "bg-white" : "bg-white bg-opacity-50"
              }`}
            />
          ))}
        </div>
      </section>

      {/* Quick Stats Bar */}
      <section className="bg-[#6D9886] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="animate-bounce-in">
              <div className="text-4xl font-bold mb-2 font-['Poppins']">{stats.petsAdopted}+</div>
              <div className="text-lg font-['Roboto']">Pets Adopted</div>
            </div>
            <div className="animate-bounce-in-delay">
              <div className="text-4xl font-bold mb-2 font-['Poppins']">{stats.staffMembers}+</div>
              <div className="text-lg font-['Roboto']">Staff Members</div>
            </div>
            <div className="animate-bounce-in-delay-2">
              <div className="text-4xl font-bold mb-2 font-['Poppins']">{stats.emergencyCare}/7</div>
              <div className="text-lg font-['Roboto']">Emergency Care</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Pets Section */}
      <section className="py-16 bg-[#FAFAFA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">Meet Our Featured Pets</h2>
            <p className="text-lg text-[#666666] font-['Roboto']">
              These amazing companions are looking for their forever homes
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {featuredPets.map((pet, index) => (
              <div
                key={pet.id}
                className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 animate-fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="relative">
                  <Image
                    src={pet.image || "/placeholder.svg"}
                    alt={pet.name}
                    width={300}
                    height={300}
                    className="w-full h-64 object-cover rounded-t-2xl"
                  />
                  <button className="absolute top-4 right-4 bg-white bg-opacity-80 hover:bg-opacity-100 p-2 rounded-full transition-all">
                    <Heart className="h-5 w-5 text-[#FFB344] hover:fill-current" />
                  </button>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-[#1C1C1C] mb-2 font-['Poppins']">{pet.name}</h3>
                  <p className="text-[#666666] mb-2 font-['Roboto']">
                    {pet.breed} • {pet.age}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {pet.traits.map((trait, traitIndex) => (
                      <span
                        key={traitIndex}
                        className="bg-[#F6F6F6] text-[#333333] px-3 py-1 rounded-full text-sm font-['Roboto']"
                      >
                        {trait}
                      </span>
                    ))}
                  </div>
                  <button className="w-full bg-[#6D9886] text-white py-3 rounded-xl font-semibold hover:bg-[#5a8070] transition-all transform hover:-translate-y-0.5">
                    Meet Me
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Link
              href="/pets"
              className="inline-flex items-center bg-[#FFB344] text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-[#e09d3a] transition-all transform hover:-translate-y-1"
            >
              View All Pets
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Services Overview */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">Our Services</h2>
            <p className="text-lg text-[#666666] font-['Roboto']">Comprehensive care for pets and their families</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-8 rounded-2xl hover:shadow-lg transition-all duration-300 transform hover:-translate-y-2">
              <div className="bg-[#6D9886] bg-opacity-10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Heart className="h-10 w-10 text-[#6D9886]" />
              </div>
              <h3 className="text-2xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">Adoption Services</h3>
              <p className="text-[#666666] mb-6 font-['Roboto']">
                Find your perfect companion with our comprehensive adoption program and ongoing support.
              </p>
              <Link
                href="/services#adoption"
                className="text-[#6D9886] font-semibold hover:text-[#5a8070] transition-colors inline-flex items-center"
              >
                Learn More
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>

            <div className="text-center p-8 rounded-2xl hover:shadow-lg transition-all duration-300 transform hover:-translate-y-2">
              <div className="bg-[#FFB344] bg-opacity-10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="h-10 w-10 text-[#FFB344]" />
              </div>
              <h3 className="text-2xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">Veterinary Care</h3>
              <p className="text-[#666666] mb-6 font-['Roboto']">
                Professional medical care from routine checkups to emergency surgery by experienced veterinarians.
              </p>
              <Link
                href="/services#veterinary"
                className="text-[#6D9886] font-semibold hover:text-[#5a8070] transition-colors inline-flex items-center"
              >
                Learn More
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>

            <div className="text-center p-8 rounded-2xl hover:shadow-lg transition-all duration-300 transform hover:-translate-y-2">
              <div className="bg-red-500 bg-opacity-10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Clock className="h-10 w-10 text-red-500" />
              </div>
              <h3 className="text-2xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">Emergency Services</h3>
              <p className="text-[#666666] mb-6 font-['Roboto']">
                24/7 emergency care for urgent medical situations when your pet needs immediate attention.
              </p>
              <Link
                href="/services#emergency"
                className="text-[#6D9886] font-semibold hover:text-[#5a8070] transition-colors inline-flex items-center"
              >
                Learn More
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Success Stories */}
      <section className="py-16 bg-[#F9F7F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">Success Stories</h2>
            <p className="text-lg text-[#666666] font-['Roboto']">
              Hear from families who found their perfect companions
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div
                key={testimonial.id}
                className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-up"
                style={{ animationDelay: `${index * 0.2}s` }}
              >
                <div className="flex items-center mb-4">
                  <Image
                    src={testimonial.image || "/placeholder.svg"}
                    alt={testimonial.name}
                    width={60}
                    height={60}
                    className="rounded-full mr-4"
                  />
                  <div>
                    <h4 className="font-bold text-[#1C1C1C] font-['Poppins']">{testimonial.name}</h4>
                    <p className="text-[#666666] text-sm font-['Roboto']">{testimonial.pet}</p>
                  </div>
                </div>
                <div className="flex mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-[#FFB344] fill-current" />
                  ))}
                </div>
                <p className="text-[#333333] mb-4 font-['Roboto']">"{testimonial.text}"</p>
                <p className="text-[#666666] text-sm font-['Roboto']">{testimonial.date}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call-to-Action Section */}
      <section className="py-16 bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <Image src="/ready.jpg?height=400&width=1200" alt="Pet silhouettes" fill className="object-cover" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="text-center lg:text-left">
              <h2 className="text-4xl font-bold mb-6 font-['Poppins']">Ready to Adopt?</h2>
              <p className="text-xl mb-8 font-['Roboto']">
                Start your journey to finding the perfect companion today. Our adoption specialists are here to help you
                every step of the way.
              </p>
              <button className="bg-white text-[#6D9886] px-8 py-4 rounded-xl text-lg font-semibold hover:bg-gray-100 transition-all transform hover:-translate-y-1 hover:shadow-lg">
                Start Adoption Process
              </button>
            </div>
            <div className="text-center lg:text-left">
              <h2 className="text-4xl font-bold mb-6 font-['Poppins']">Need Veterinary Care?</h2>
              <p className="text-xl mb-8 font-['Roboto']">
                Schedule an appointment with our experienced veterinarians for comprehensive medical care for your
                beloved pet.
              </p>
              <button className="bg-[#FFB344] text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-[#e09d3a] transition-all transform hover:-translate-y-1 hover:shadow-lg">
                Book Appointment
              </button>
            </div>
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
                <li>Kottawa. Sri Lanka.</li>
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
  )
}
