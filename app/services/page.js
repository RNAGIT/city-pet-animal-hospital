"use client"
import { SessionProvider } from "next-auth/react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, Users, Clock, Stethoscope, Phone, ChevronRight, ChevronDown, Calendar, DollarSign } from "lucide-react";
import ProfileNavIcon from "@/components/ProfileNavIcon";

export default function ServicesPageWrapper() {
  return (
    <SessionProvider>
      <ServicesPage />
    </SessionProvider>
  );
}

function ServicesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activeService, setActiveService] = useState("veterinary")
  const [openFAQ, setOpenFAQ] = useState(null)

  const services = {
    veterinary: {
      title: "Veterinary Services",
      icon: Stethoscope,
      color: "#6D9886",
      description: "Comprehensive medical care for your beloved pets",
      services: [
        {
          name: "Routine Care",
          description: "Regular checkups, vaccinations, and preventive care",
          price: "Starting at $75",
          features: ["Annual wellness exams", "Vaccination schedules", "Dental cleanings", "Parasite prevention"],
          image: "/placeholder.svg?height=300&width=400",
        },
        {
          name: "Surgical Services",
          description: "Expert surgical procedures in our modern facility",
          price: "Varies by procedure",
          features: ["Spay/neuter procedures", "Soft tissue surgery", "Orthopedic surgery", "Emergency surgery"],
          image: "/placeholder.svg?height=300&width=400",
        },
        {
          name: "Diagnostic Services",
          description: "Advanced diagnostic tools for accurate diagnosis",
          price: "Starting at $150",
          features: ["Digital X-rays", "Blood work analysis", "Ultrasound imaging", "ECG monitoring"],
          image: "/placeholder.svg?height=300&width=400",
        },
        {
          name: "Specialized Care",
          description: "Specialized treatments for complex conditions",
          price: "Consultation required",
          features: ["Cardiology services", "Dermatology treatment", "Oncology care", "Behavioral therapy"],
          image: "/placeholder.svg?height=300&width=400",
        },
      ],
    },
    adoption: {
      title: "Adoption Services",
      icon: Heart,
      color: "#FFB344",
      description: "Find your perfect companion with our comprehensive adoption program",
      services: [
        {
          name: "Pet Matching",
          description: "Professional compatibility assessment for successful adoptions",
          price: "Included with adoption",
          features: ["Lifestyle assessment", "Pet personality evaluation", "Family compatibility", "Follow-up support"],
          image: "/placeholder.svg?height=300&width=400",
        },
        {
          name: "Adoption Process",
          description: "Streamlined adoption process with ongoing support",
          price: "Adoption fees vary",
          features: ["Application review", "Meet and greet sessions", "Home visit (if needed)", "Adoption contract"],
          image: "/placeholder.svg?height=300&width=400",
        },
        {
          name: "Post-Adoption Support",
          description: "Continued support after you take your pet home",
          price: "Free for 6 months",
          features: [
            "Training resources",
            "Behavioral consultation",
            "Health check follow-ups",
            "24/7 support hotline",
          ],
          image: "/placeholder.svg?height=300&width=400",
        },
      ],
    },
    additional: {
      title: "Additional Services",
      icon: Users,
      color: "#8B5CF6",
      description: "Comprehensive care services for your pet's wellbeing",
      services: [
        {
          name: "Pet Grooming",
          description: "Professional grooming services for all breeds",
          price: "Starting at $45",
          features: ["Full-service baths", "Haircuts and styling", "Nail trimming", "Ear cleaning"],
          image: "/placeholder.svg?height=300&width=400",
        },
        {
          name: "Pet Boarding",
          description: "Safe and comfortable boarding for your pets",
          price: "$35/night",
          features: ["Climate-controlled rooms", "Daily exercise", "Medication administration", "Webcam monitoring"],
          image: "/placeholder.svg?height=300&width=400",
        },
        {
          name: "Training Classes",
          description: "Professional training for pets of all ages",
          price: "Starting at $120/course",
          features: ["Puppy socialization", "Basic obedience", "Advanced training", "Behavioral modification"],
          image: "/placeholder.svg?height=300&width=400",
        },
      ],
    },
    emergency: {
      title: "Emergency Services",
      icon: Clock,
      color: "#EF4444",
      description: "24/7 emergency care when your pet needs immediate attention",
      services: [
        {
          name: "24/7 Emergency Care",
          description: "Round-the-clock emergency medical services",
          price: "Emergency fee applies",
          features: ["Immediate triage", "Critical care monitoring", "Emergency surgery", "Intensive care unit"],
          image: "/placeholder.svg?height=300&width=400",
        },
        {
          name: "Urgent Care",
          description: "Same-day appointments for urgent but non-critical issues",
          price: "Starting at $125",
          features: ["Same-day appointments", "Minor injury treatment", "Illness evaluation", "Pain management"],
          image: "/placeholder.svg?height=300&width=400",
        },
      ],
    },
  }

  const faqs = [
    {
      category: "General",
      question: "What are your operating hours?",
      answer:
        "We are open Monday-Friday 8AM-6PM, Saturday 9AM-4PM, and Sunday 10AM-2PM. Emergency services are available 24/7.",
    },
    {
      category: "Veterinary",
      question: "Do I need an appointment for veterinary services?",
      answer:
        "Yes, we recommend scheduling appointments in advance. However, we do accept walk-ins for urgent care during business hours.",
    },
    {
      category: "Adoption",
      question: "What is included in the adoption fee?",
      answer:
        "Adoption fees include spay/neuter surgery, current vaccinations, microchipping, and a health certificate. Fees vary by pet age and type.",
    },
    {
      category: "Emergency",
      question: "How do I know if my pet needs emergency care?",
      answer:
        "Contact us immediately if your pet is experiencing difficulty breathing, severe bleeding, seizures, loss of consciousness, or severe pain.",
    },
    {
      category: "Pricing",
      question: "Do you offer payment plans?",
      answer:
        "Yes, we offer flexible payment plans for major procedures. We also accept pet insurance and CareCredit financing.",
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
              <Link href="/about" className="text-[#333333] hover:text-[#6D9886] transition-colors">
                About
              </Link>
              <Link href="/services" className="text-[#6D9886] font-medium border-b-2 border-[#6D9886] pb-1">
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
              <ProfileNavIcon />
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
            <span className="text-[#6D9886]">Services</span>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative py-20 bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white">
        <div className="absolute inset-0 opacity-20">
          <Image
            src="/placeholder.svg?height=400&width=1200"
            alt="PetCare Hub Services"
            fill
            className="object-cover"
          />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 font-['Poppins']">Our Services</h1>
          <p className="text-xl md:text-2xl max-w-3xl mx-auto font-['Roboto']">
            Comprehensive care for pets and their families
          </p>
        </div>
      </section>

      {/* Service Categories Navigation */}
      <section className="py-8 bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center gap-4">
            {Object.entries(services).map(([key, service]) => {
              const IconComponent = service.icon
              return (
                <button
                  key={key}
                  onClick={() => setActiveService(key)}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-full font-semibold transition-all transform hover:-translate-y-1 ${
                    activeService === key ? "text-white shadow-lg" : "bg-[#F6F6F6] text-[#333333] hover:bg-[#E5E5E5]"
                  }`}
                  style={{
                    backgroundColor: activeService === key ? service.color : undefined,
                  }}
                >
                  <IconComponent className="h-5 w-5" />
                  <span className="font-['Roboto']">{service.title}</span>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Active Service Content */}
      <section className="py-16 bg-[#FAFAFA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-4">
              {(() => {
                const IconComponent = services[activeService].icon
                return (
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: `${services[activeService].color}20` }}
                  >
                    <IconComponent className="h-8 w-8" style={{ color: services[activeService].color }} />
                  </div>
                )
              })()}
            </div>
            <h2 className="text-4xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">{services[activeService].title}</h2>
            <p className="text-lg text-[#666666] font-['Roboto']">{services[activeService].description}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {services[activeService].services.map((service, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden animate-fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <Image
                  src={service.image || "/placeholder.svg"}
                  alt={service.name}
                  width={400}
                  height={250}
                  className="w-full h-48 object-cover"
                />
                <div className="p-8">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-2xl font-bold text-[#1C1C1C] font-['Poppins']">{service.name}</h3>
                    <div className="text-right">
                      <div className="flex items-center text-[#6D9886] font-semibold">
                        <DollarSign className="h-4 w-4 mr-1" />
                        <span className="font-['Roboto']">{service.price}</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-[#666666] mb-6 font-['Roboto']">{service.description}</p>
                  <div className="mb-6">
                    <h4 className="font-semibold text-[#1C1C1C] mb-3 font-['Poppins']">What's Included:</h4>
                    <ul className="space-y-2">
                      {service.features.map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-center text-[#333333] font-['Roboto']">
                          <div
                            className="w-2 h-2 rounded-full mr-3"
                            style={{ backgroundColor: services[activeService].color }}
                          ></div>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex space-x-4">
                    <button
                      onClick={() => {
                        if (status !== "authenticated") {
                          router.push("/login?redirect=/services");
                          return;
                        }
                        // ...proceed with booking logic...
                      }}
                      className="flex-1 text-white py-3 rounded-xl font-semibold hover:opacity-90 transition-all transform hover:-translate-y-0.5"
                      style={{ backgroundColor: services[activeService].color }}
                    >
                      Book Now
                    </button>
                    <button
                      className="flex-1 border-2 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-all"
                      style={{ borderColor: services[activeService].color, color: services[activeService].color }}
                    >
                      Learn More
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Service Comparison Table */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">Service Comparison</h2>
            <p className="text-lg text-[#666666] font-['Roboto']">Compare our different service packages</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full bg-white rounded-2xl shadow-lg overflow-hidden">
              <thead className="bg-[#6D9886] text-white">
                <tr>
                  <th className="px-6 py-4 text-left font-['Poppins']">Service</th>
                  <th className="px-6 py-4 text-center font-['Poppins']">Basic</th>
                  <th className="px-6 py-4 text-center font-['Poppins']">Standard</th>
                  <th className="px-6 py-4 text-center font-['Poppins']">Premium</th>
                </tr>
              </thead>
              <tbody className="font-['Roboto']">
                <tr className="border-b">
                  <td className="px-6 py-4 font-semibold">Wellness Exam</td>
                  <td className="px-6 py-4 text-center">✓</td>
                  <td className="px-6 py-4 text-center">✓</td>
                  <td className="px-6 py-4 text-center">✓</td>
                </tr>
                <tr className="border-b bg-[#FAFAFA]">
                  <td className="px-6 py-4 font-semibold">Vaccinations</td>
                  <td className="px-6 py-4 text-center">Core only</td>
                  <td className="px-6 py-4 text-center">✓</td>
                  <td className="px-6 py-4 text-center">✓</td>
                </tr>
                <tr className="border-b">
                  <td className="px-6 py-4 font-semibold">Blood Work</td>
                  <td className="px-6 py-4 text-center">-</td>
                  <td className="px-6 py-4 text-center">Basic</td>
                  <td className="px-6 py-4 text-center">Comprehensive</td>
                </tr>
                <tr className="border-b bg-[#FAFAFA]">
                  <td className="px-6 py-4 font-semibold">Dental Cleaning</td>
                  <td className="px-6 py-4 text-center">-</td>
                  <td className="px-6 py-4 text-center">-</td>
                  <td className="px-6 py-4 text-center">✓</td>
                </tr>
                <tr className="border-b">
                  <td className="px-6 py-4 font-semibold">Emergency Discount</td>
                  <td className="px-6 py-4 text-center">-</td>
                  <td className="px-6 py-4 text-center">10%</td>
                  <td className="px-6 py-4 text-center">20%</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 font-semibold">Price</td>
                  <td className="px-6 py-4 text-center font-bold text-[#6D9886]">$75</td>
                  <td className="px-6 py-4 text-center font-bold text-[#6D9886]">$150</td>
                  <td className="px-6 py-4 text-center font-bold text-[#6D9886]">$250</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-[#F9F7F4]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">Frequently Asked Questions</h2>
            <p className="text-lg text-[#666666] font-['Roboto']">
              Find answers to common questions about our services
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl shadow-lg overflow-hidden animate-fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <button
                  onClick={() => setOpenFAQ(openFAQ === index ? null : index)}
                  className="w-full px-8 py-6 text-left flex justify-between items-center hover:bg-[#FAFAFA] transition-colors"
                >
                  <div>
                    <span className="inline-block bg-[#6D9886] text-white px-3 py-1 rounded-full text-xs font-semibold mb-2 font-['Roboto']">
                      {faq.category}
                    </span>
                    <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins']">{faq.question}</h3>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 text-[#6D9886] transition-transform ${openFAQ === index ? "rotate-180" : ""}`}
                  />
                </button>
                {openFAQ === index && (
                  <div className="px-8 pb-6">
                    <p className="text-[#333333] font-['Roboto']">{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-6 font-['Poppins']">Ready to Schedule?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto font-['Roboto']">
            Book an appointment today and give your pet the care they deserve
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-white text-[#6D9886] px-8 py-4 rounded-xl text-lg font-semibold hover:bg-gray-100 transition-all transform hover:-translate-y-1 hover:shadow-lg flex items-center justify-center">
              <Calendar className="mr-2 h-5 w-5" />
              Schedule Appointment
            </button>
            <a href="tel:5551234568">
            <button className="bg-[#FFB344] text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-[#e09d3a] transition-all transform hover:-translate-y-1 hover:shadow-lg flex items-center justify-center">
              <Phone className="mr-2 h-5 w-5" />
              Call Now: 0777901213
            </button>
            </a>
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
