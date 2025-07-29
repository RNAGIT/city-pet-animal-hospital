"use client"
import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Heart, Star, ChevronRight, Mail, Facebook, Twitter, Instagram, Linkedin } from "lucide-react"

export default function AboutPage() {
  const [selectedTeamMember, setSelectedTeamMember] = useState(null)

  const timeline = [
    {
      year: "2010",
      title: "Foundation",
      description: "PetCare Hub was founded with a mission to connect loving families with pets in need.",
      image: "/placeholder.svg?height=200&width=300",
    },
    {
      year: "2015",
      title: "Expansion",
      description: "Opened our state-of-the-art veterinary clinic to provide comprehensive medical care.",
      image: "/placeholder.svg?height=200&width=300",
    },
    {
      year: "2018",
      title: "Recognition",
      description: "Received the Community Service Award for outstanding contribution to animal welfare.",
      image: "/placeholder.svg?height=200&width=300",
    },
    {
      year: "2020",
      title: "Digital Innovation",
      description: "Launched our online platform to make pet adoption more accessible during the pandemic.",
      image: "/placeholder.svg?height=200&width=300",
    },
    {
      year: "2024",
      title: "Today",
      description: "Continuing to grow and serve our community with over 500 successful adoptions.",
      image: "/placeholder.svg?height=200&width=300",
    },
  ]

  const teamMembers = [
    {
      id: 1,
      name: "Dr. Sarah Mitchell",
      title: "Chief Veterinarian",
      specialization: "Small Animal Surgery",
      image: "/placeholder.svg?height=300&width=300",
      bio: "Dr. Mitchell has over 15 years of experience in veterinary medicine with a specialization in small animal surgery. She graduated from Cornell University College of Veterinary Medicine and has been with PetCare Hub since 2012.",
      contact: "sarah.mitchell@petcarehub.com",
      social: {
        linkedin: "#",
        twitter: "#",
      },
    },
    {
      id: 2,
      name: "Dr. Michael Chen",
      title: "Emergency Veterinarian",
      specialization: "Emergency & Critical Care",
      image: "/placeholder.svg?height=300&width=300",
      bio: "Dr. Chen specializes in emergency and critical care medicine. He completed his residency at UC Davis and has been providing 24/7 emergency services at PetCare Hub for over 8 years.",
      contact: "michael.chen@petcarehub.com",
      social: {
        linkedin: "#",
        facebook: "#",
      },
    },
    {
      id: 3,
      name: "Emily Rodriguez",
      title: "Adoption Coordinator",
      specialization: "Pet Matching & Counseling",
      image: "/placeholder.svg?height=300&width=300",
      bio: "Emily has been helping families find their perfect companions for over 6 years. She has a degree in Animal Behavior and is passionate about ensuring successful adoptions.",
      contact: "emily.rodriguez@petcarehub.com",
      social: {
        instagram: "#",
        facebook: "#",
      },
    },
    {
      id: 4,
      name: "James Thompson",
      title: "Facility Manager",
      specialization: "Operations & Volunteer Coordination",
      image: "/placeholder.svg?height=300&width=300",
      bio: "James oversees daily operations and coordinates our amazing volunteer program. He has been with PetCare Hub for 10 years and ensures our facility runs smoothly.",
      contact: "james.thompson@petcarehub.com",
      social: {
        linkedin: "#",
      },
    },
    {
      id: 5,
      name: "Dr. Lisa Park",
      title: "Veterinary Technician",
      specialization: "Dental Care & Diagnostics",
      image: "/placeholder.svg?height=300&width=300",
      bio: "Dr. Park is our lead veterinary technician with expertise in dental care and diagnostic procedures. She has been providing exceptional care to our patients for 7 years.",
      contact: "lisa.park@petcarehub.com",
      social: {
        instagram: "#",
        twitter: "#",
      },
    },
    {
      id: 6,
      name: "Robert Wilson",
      title: "Volunteer Coordinator",
      specialization: "Community Outreach",
      image: "/placeholder.svg?height=300&width=300",
      bio: "Robert manages our volunteer program and community outreach initiatives. He has helped coordinate over 200 volunteers and numerous community events.",
      contact: "robert.wilson@petcarehub.com",
      social: {
        facebook: "#",
        linkedin: "#",
      },
    },
  ]

  const awards = [
    {
      title: "Best Animal Shelter 2023",
      organization: "City Animal Welfare Association",
      image: "/placeholder.svg?height=100&width=100",
    },
    {
      title: "Community Service Excellence",
      organization: "State Veterinary Board",
      image: "/placeholder.svg?height=100&width=100",
    },
    {
      title: "Outstanding Adoption Program",
      organization: "National Pet Adoption Council",
      image: "/placeholder.svg?height=100&width=100",
    },
    {
      title: "Veterinary Care Innovation",
      organization: "Regional Veterinary Association",
      image: "/placeholder.svg?height=100&width=100",
    },
  ]

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/" className="flex items-center space-x-2">
                <Heart className="h-8 w-8 text-[#6D9886]" />
                <span className="text-xl font-bold text-[#1C1C1C] font-['Poppins']">City Pet Animal Hospital</span>
              </Link>
            </div>

            <div className="hidden md:flex items-center space-x-8">
              <Link href="/" className="text-[#333333] hover:text-[#6D9886] transition-colors">
                Home
              </Link>
              <Link href="/about" className="text-[#6D9886] font-medium border-b-2 border-[#6D9886] pb-1">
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

      {/* Breadcrumb */}
      <div className="bg-[#F6F6F6] py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-2 text-sm font-['Roboto']">
            <Link href="/" className="text-[#666666] hover:text-[#6D9886]">
              Home
            </Link>
            <ChevronRight className="h-4 w-4 text-[#666666]" />
            <span className="text-[#6D9886]">About Us</span>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative py-20 bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white">
        <div className="absolute inset-0 opacity-20">
          <Image
            src="/placeholder.svg?height=400&width=1200"
            alt="PetCare Hub Facility"
            fill
            className="object-cover"
          />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 font-['Poppins']">About City Pet Animal Hospital</h1>
          <p className="text-xl md:text-2xl max-w-3xl mx-auto font-['Roboto']">
            Our Mission: Connecting Hearts, Saving Lives
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="text-center lg:text-left animate-fade-in">
              <div className="bg-[#6D9886] bg-opacity-10 w-20 h-20 rounded-full flex items-center justify-center mx-auto lg:mx-0 mb-6">
                <Heart className="h-10 w-10 text-[#6D9886]" />
              </div>
              <h2 className="text-3xl font-bold text-[#1C1C1C] mb-6 font-['Poppins']">Our Mission</h2>
              <p className="text-lg text-[#333333] leading-relaxed font-['Roboto']">
                At City Pet Animal Hospital, we are dedicated to connecting loving families with pets in need while providing
                exceptional veterinary care. We believe every pet deserves a loving home and quality medical care
                throughout their lives. Our comprehensive approach combines adoption services, veterinary medicine, and
                community education to create a better world for pets and their families.
              </p>
            </div>
            <div className="text-center lg:text-left animate-fade-in-delay">
              <div className="bg-[#FFB344] bg-opacity-10 w-20 h-20 rounded-full flex items-center justify-center mx-auto lg:mx-0 mb-6">
                <Star className="h-10 w-10 text-[#FFB344]" />
              </div>
              <h2 className="text-3xl font-bold text-[#1C1C1C] mb-6 font-['Poppins']">Our Vision</h2>
              <p className="text-lg text-[#333333] leading-relaxed font-['Roboto']">
                We envision a community where every pet has a loving home and access to quality healthcare. Through our
                innovative programs, compassionate care, and community partnerships, we strive to eliminate pet
                homelessness and ensure that all animals receive the love, care, and medical attention they deserve. We
                are building a future where the human-animal bond is celebrated and protected.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Our Story Timeline */}
      <section className="py-16 bg-[#FAFAFA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">Our Story</h2>
            <p className="text-lg text-[#666666] font-['Roboto']">A journey of compassion, growth, and impact</p>
          </div>

          <div className="relative">
            <div className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-[#6D9886] hidden lg:block"></div>

            {timeline.map((item, index) => (
              <div
                key={index}
                className={`flex flex-col lg:flex-row items-center mb-12 ${
                  index % 2 === 0 ? "lg:flex-row" : "lg:flex-row-reverse"
                }`}
              >
                <div className={`w-full lg:w-1/2 ${index % 2 === 0 ? "lg:pr-12" : "lg:pl-12"}`}>
                  <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-up">
                    <div className="flex items-center mb-4">
                      <div className="bg-[#6D9886] text-white px-4 py-2 rounded-full font-bold font-['Poppins']">
                        {item.year}
                      </div>
                    </div>
                    <h3 className="text-2xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">{item.title}</h3>
                    <p className="text-[#333333] font-['Roboto']">{item.description}</p>
                  </div>
                </div>

                <div className="w-full lg:w-1/2 mt-6 lg:mt-0">
                  <Image
                    src={item.image || "/placeholder.svg"}
                    alt={item.title}
                    width={400}
                    height={250}
                    className="rounded-2xl shadow-lg w-full h-64 object-cover"
                  />
                </div>

                <div className="hidden lg:block absolute left-1/2 transform -translate-x-1/2 w-6 h-6 bg-[#6D9886] rounded-full border-4 border-white shadow-lg"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Meet Our Team */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">Meet Our Team</h2>
            <p className="text-lg text-[#666666] font-['Roboto']">
              Dedicated professionals committed to animal welfare
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {teamMembers.map((member, index) => (
              <div
                key={member.id}
                className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 cursor-pointer animate-fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
                onClick={() => setSelectedTeamMember(member)}
              >
                <div className="relative overflow-hidden rounded-t-2xl">
                  <Image
                    src={member.image || "/placeholder.svg"}
                    alt={member.name}
                    width={300}
                    height={300}
                    className="w-full h-64 object-cover transition-transform duration-300 hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-[#1C1C1C] mb-2 font-['Poppins']">{member.name}</h3>
                  <p className="text-[#6D9886] font-semibold mb-2 font-['Roboto']">{member.title}</p>
                  <p className="text-[#666666] text-sm mb-4 font-['Roboto']">{member.specialization}</p>
                  <div className="flex space-x-3">
                    {member.social.linkedin && (
                      <a
                        href={member.social.linkedin}
                        className="text-[#6D9886] hover:text-[#5a8070] transition-colors"
                      >
                        <Linkedin className="h-5 w-5" />
                      </a>
                    )}
                    {member.social.twitter && (
                      <a href={member.social.twitter} className="text-[#6D9886] hover:text-[#5a8070] transition-colors">
                        <Twitter className="h-5 w-5" />
                      </a>
                    )}
                    {member.social.facebook && (
                      <a
                        href={member.social.facebook}
                        className="text-[#6D9886] hover:text-[#5a8070] transition-colors"
                      >
                        <Facebook className="h-5 w-5" />
                      </a>
                    )}
                    {member.social.instagram && (
                      <a
                        href={member.social.instagram}
                        className="text-[#6D9886] hover:text-[#5a8070] transition-colors"
                      >
                        <Instagram className="h-5 w-5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Member Modal */}
      {selectedTeamMember && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="relative">
              <button
                onClick={() => setSelectedTeamMember(null)}
                className="absolute top-4 right-4 bg-white bg-opacity-80 hover:bg-opacity-100 p-2 rounded-full transition-all z-10"
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <Image
                src={selectedTeamMember.image || "/placeholder.svg"}
                alt={selectedTeamMember.name}
                width={600}
                height={400}
                className="w-full h-64 object-cover rounded-t-2xl"
              />
            </div>
            <div className="p-8">
              <h3 className="text-3xl font-bold text-[#1C1C1C] mb-2 font-['Poppins']">{selectedTeamMember.name}</h3>
              <p className="text-[#6D9886] font-semibold text-lg mb-2 font-['Roboto']">{selectedTeamMember.title}</p>
              <p className="text-[#666666] mb-6 font-['Roboto']">{selectedTeamMember.specialization}</p>
              <p className="text-[#333333] leading-relaxed mb-6 font-['Roboto']">{selectedTeamMember.bio}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Mail className="h-5 w-5 text-[#6D9886]" />
                  <a
                    href={`mailto:${selectedTeamMember.contact}`}
                    className="text-[#6D9886] hover:text-[#5a8070] transition-colors font-['Roboto']"
                  >
                    {selectedTeamMember.contact}
                  </a>
                </div>
                <div className="flex space-x-3">
                  {selectedTeamMember.social.linkedin && (
                    <a
                      href={selectedTeamMember.social.linkedin}
                      className="text-[#6D9886] hover:text-[#5a8070] transition-colors"
                    >
                      <Linkedin className="h-6 w-6" />
                    </a>
                  )}
                  {selectedTeamMember.social.twitter && (
                    <a
                      href={selectedTeamMember.social.twitter}
                      className="text-[#6D9886] hover:text-[#5a8070] transition-colors"
                    >
                      <Twitter className="h-6 w-6" />
                    </a>
                  )}
                  {selectedTeamMember.social.facebook && (
                    <a
                      href={selectedTeamMember.social.facebook}
                      className="text-[#6D9886] hover:text-[#5a8070] transition-colors"
                    >
                      <Facebook className="h-6 w-6" />
                    </a>
                  )}
                  {selectedTeamMember.social.instagram && (
                    <a
                      href={selectedTeamMember.social.instagram}
                      className="text-[#6D9886] hover:text-[#5a8070] transition-colors"
                    >
                      <Instagram className="h-6 w-6" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Facility Tour */}
      <section className="py-16 bg-[#F9F7F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">Facility Tour</h2>
            <p className="text-lg text-[#666666] font-['Roboto']">
              Take a virtual tour of our state-of-the-art facility
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: "Reception Area", image: "/placeholder.svg?height=250&width=300" },
              { name: "Medical Wing", image: "/placeholder.svg?height=250&width=300" },
              { name: "Adoption Areas", image: "/placeholder.svg?height=250&width=300" },
              { name: "Play Yards", image: "/placeholder.svg?height=250&width=300" },
            ].map((area, index) => (
              <div
                key={index}
                className="relative group cursor-pointer animate-fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <Image
                  src={area.image || "/placeholder.svg"}
                  alt={area.name}
                  width={300}
                  height={250}
                  className="w-full h-64 object-cover rounded-2xl shadow-lg group-hover:shadow-xl transition-all duration-300"
                />
                <div className="absolute inset-0 bg-black bg-opacity-40 group-hover:bg-opacity-20 transition-all duration-300 rounded-2xl flex items-center justify-center">
                  <h3 className="text-white text-xl font-bold font-['Poppins']">{area.name}</h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Awards & Recognition */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">Awards & Recognition</h2>
            <p className="text-lg text-[#666666] font-['Roboto']">
              Recognized for excellence in animal care and community service
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {awards.map((award, index) => (
              <div
                key={index}
                className="text-center p-6 bg-[#FAFAFA] rounded-2xl hover:shadow-lg transition-all duration-300 animate-fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <Image
                  src={award.image || "/placeholder.svg"}
                  alt={award.title}
                  width={80}
                  height={80}
                  className="mx-auto mb-4"
                />
                <h3 className="text-lg font-bold text-[#1C1C1C] mb-2 font-['Poppins']">{award.title}</h3>
                <p className="text-[#666666] text-sm font-['Roboto']">{award.organization}</p>
              </div>
            ))}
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
  )
}
