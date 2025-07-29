"use client"
import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  Heart,
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  MessageCircle,
  Calendar,
  ChevronRight,
  ChevronDown,
} from "lucide-react"

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "general",
    message: "",
    contactMethod: "email",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState(null)
  const [openFAQ, setOpenFAQ] = useState(null)

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)

    // Simulate form submission
    setTimeout(() => {
      setIsSubmitting(false)
      setSubmitStatus("success")
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "general",
        message: "",
        contactMethod: "email",
      })

      setTimeout(() => setSubmitStatus(null), 5000)
    }, 2000)
  }

  const faqs = [
    {
      question: "What are your adoption hours?",
      answer:
        "Our adoption center is open Monday-Friday 10AM-6PM, Saturday 9AM-5PM, and Sunday 11AM-4PM. We recommend calling ahead to ensure the pet you're interested in is available.",
    },
    {
      question: "Do you offer emergency veterinary services?",
      answer:
        "Yes, we provide 24/7 emergency veterinary care. For emergencies, please call our emergency line at 0718314202 or visit our facility immediately.",
    },
    {
      question: "How long does the adoption process take?",
      answer:
        "The adoption process typically takes 1-3 days, depending on the completeness of your application and reference checks. Same-day adoptions are possible for pre-approved applicants.",
    },
    {
      question: "Do you accept pet surrenders?",
      answer:
        "Yes, we accept pet surrenders by appointment only. Please call us to discuss your situation and schedule a surrender appointment. There may be a surrender fee depending on circumstances.",
    },
    {
      question: "What payment methods do you accept?",
      answer:
        "We accept cash, credit cards (Visa, MasterCard, American Express), debit cards, and CareCredit financing for veterinary services. Payment plans are available for major procedures.",
    },
    {
      question: "Do you offer volunteer opportunities?",
      answer:
        "We have various volunteer opportunities including dog walking, cat socialization, administrative help, and special events. Contact our volunteer coordinator for more information.",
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
              <Link href="/services" className="text-[#333333] hover:text-[#6D9886] transition-colors">
                Services
              </Link>
              <Link href="/pets" className="text-[#333333] hover:text-[#6D9886] transition-colors">
                Pets
              </Link>
              <Link href="/contact" className="text-[#6D9886] font-medium border-b-2 border-[#6D9886] pb-1">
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
            <span className="text-[#6D9886]">Contact Us</span>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative py-20 bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white">
        <div className="absolute inset-0 opacity-20">
          <Image src="/placeholder.svg?height=400&width=1200" alt="PetCare Hub Contact" fill className="object-cover" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 font-['Poppins']">Contact Us</h1>
          <p className="text-xl md:text-2xl max-w-3xl mx-auto font-['Roboto']">
            We're here to help you and your pets every step of the way
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Information */}
          <div>
            <h2 className="text-3xl font-bold text-[#1C1C1C] mb-8 font-['Poppins']">Get in Touch</h2>

            {/* Contact Cards */}
            <div className="space-y-6 mb-8">
              <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in">
                <div className="flex items-start space-x-4">
                  <div className="bg-[#6D9886] bg-opacity-10 p-3 rounded-full">
                    <MapPin className="h-6 w-6 text-[#6D9886]" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#1C1C1C] mb-2 font-['Poppins']">Visit Us</h3>
                    <p className="text-[#333333] font-['Roboto']">
                      No. 133/2E, 
                      <br />
                      High level Road, Kottawa
                      <br />
                      Sri Lanka
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-delay">
                <div className="flex items-start space-x-4">
                  <div className="bg-[#FFB344] bg-opacity-10 p-3 rounded-full">
                    <Phone className="h-6 w-6 text-[#FFB344]" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#1C1C1C] mb-2 font-['Poppins']">Call Us</h3>
                    <p className="text-[#333333] font-['Roboto']">
                      Main:{" "}
                      <a href="tel:0777901213" className="text-[#6D9886] hover:text-[#5a8070]">
                        0777901213
                      </a>
                      <br />
                      Emergency:{" "}
                      <a href="tel:0718314202" className="text-red-500 hover:text-red-600 font-semibold">
                        0718314202
                      </a>
                      <br />
                      Adoption:{" "}
                      <a href="tel:5551234568" className="text-[#6D9886] hover:text-[#5a8070]">
                        0777901213
                      </a>
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-delay-2">
                <div className="flex items-start space-x-4">
                  <div className="bg-[#8B5CF6] bg-opacity-10 p-3 rounded-full">
                    <Mail className="h-6 w-6 text-[#8B5CF6]" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#1C1C1C] mb-2 font-['Poppins']">Email Us</h3>
                    <p className="text-[#333333] font-['Roboto']">
                      General:{" "}
                      <a href="mailto:info@petcarehub.com" className="text-[#6D9886] hover:text-[#5a8070]">
                        info@citypet.com
                      </a>
                      <br />
                      Adoption:{" "}
                      <a href="mailto:adopt@petcarehub.com" className="text-[#6D9886] hover:text-[#5a8070]">
                        adopt@citypet.com
                      </a>
                      <br />
                      Medical:{" "}
                      <a href="mailto:medical@petcarehub.com" className="text-[#6D9886] hover:text-[#5a8070]">
                        medical@citypet.com
                      </a>
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-delay-3">
                <div className="flex items-start space-x-4">
                  <div className="bg-[#10B981] bg-opacity-10 p-3 rounded-full">
                    <Clock className="h-6 w-6 text-[#10B981]" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#1C1C1C] mb-2 font-['Poppins']">Hours</h3>
                    <div className="text-[#333333] font-['Roboto']">
                      <p>
                        <strong>Regular Hours:</strong>
                      </p>
                      <p>Monday - Friday: 8:00 AM - 6:00 PM</p>
                      <p>Saturday: 9:00 AM - 4:00 PM</p>
                      <p>Sunday: 10:00 AM - 2:00 PM</p>
                      <p className="mt-2">
                        <strong>Emergency Care:</strong> 24/7
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Contact Options */}
            <div className="bg-[#F9F7F4] p-6 rounded-2xl">
              <h3 className="text-xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">Quick Actions</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button className="bg-red-500 text-white p-4 rounded-xl font-semibold hover:bg-red-600 transition-all transform hover:-translate-y-1 flex items-center justify-center">
                  <Phone className="mr-2 h-5 w-5" />
                  Emergency Call
                </button>
                <button className="bg-[#6D9886] text-white p-4 rounded-xl font-semibold hover:bg-[#5a8070] transition-all transform hover:-translate-y-1 flex items-center justify-center">
                  <Calendar className="mr-2 h-5 w-5" />
                  Book Appointment
                </button>
                <button className="bg-[#FFB344] text-white p-4 rounded-xl font-semibold hover:bg-[#e09d3a] transition-all transform hover:-translate-y-1 flex items-center justify-center">
                  <MessageCircle className="mr-2 h-5 w-5" />
                  Live Chat
                </button>
                <Link
                  href="/pets"
                  className="bg-[#8B5CF6] text-white p-4 rounded-xl font-semibold hover:bg-[#7C3AED] transition-all transform hover:-translate-y-1 flex items-center justify-center"
                >
                  <Heart className="mr-2 h-5 w-5" />
                  View Pets
                </Link>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div>
            <div className="bg-white p-8 rounded-2xl shadow-lg">
              <h2 className="text-3xl font-bold text-[#1C1C1C] mb-6 font-['Poppins']">Send us a Message</h2>

              {submitStatus === "success" && (
                <div className="bg-green-50 border border-green-200 text-green-800 p-4 rounded-xl mb-6 animate-fade-in">
                  <div className="flex items-center">
                    <svg className="h-5 w-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Thank you! Your message has been sent successfully. We'll get back to you soon.
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20 transition-all font-['Roboto']"
                      placeholder="Enter your full name"
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20 transition-all font-['Roboto']"
                      placeholder="Enter your email"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20 transition-all font-['Roboto']"
                    placeholder="Enter your phone number"
                  />
                </div>

                <div>
                  <label htmlFor="subject" className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                    Subject *
                  </label>
                  <select
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    required
                    className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20 transition-all font-['Roboto']"
                  >
                    <option value="general">General Inquiry</option>
                    <option value="adoption">Pet Adoption</option>
                    <option value="medical">Medical Services</option>
                    <option value="volunteer">Volunteer Opportunities</option>
                    <option value="donation">Donations</option>
                    <option value="complaint">Complaint/Feedback</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                    Message *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    required
                    rows={6}
                    className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20 transition-all resize-none font-['Roboto']"
                    placeholder="Tell us how we can help you..."
                  />
                  <div className="text-right text-sm text-[#666666] mt-1 font-['Roboto']">
                    {formData.message.length}/500
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                    Preferred Contact Method
                  </label>
                  <div className="flex space-x-6">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="contactMethod"
                        value="email"
                        checked={formData.contactMethod === "email"}
                        onChange={handleInputChange}
                        className="mr-2 text-[#6D9886] focus:ring-[#6D9886]"
                      />
                      <span className="text-[#333333] font-['Roboto']">Email</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="contactMethod"
                        value="phone"
                        checked={formData.contactMethod === "phone"}
                        onChange={handleInputChange}
                        className="mr-2 text-[#6D9886] focus:ring-[#6D9886]"
                      />
                      <span className="text-[#333333] font-['Roboto']">Phone</span>
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#6D9886] text-white py-4 rounded-xl font-semibold hover:bg-[#5a8070] transition-all transform hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center"
                >
                  {isSubmitting ? (
                    <>
                      <svg
                        className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-5 w-5" />
                      Send Message
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Map */}
      <section className="py-16 bg-[#FAFAFA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">Find Us</h2>
            <p className="text-lg text-[#666666] font-['Roboto']">Located in the heart of Compassion City</p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="h-96 bg-gray-200 flex items-center justify-center">
              <div className="text-center">
                <MapPin className="h-12 w-12 text-[#6D9886] mx-auto mb-4" />
                <p className="text-[#666666] font-['Roboto']">Interactive Map</p>
                <p className="text-sm text-[#999999] font-['Roboto']">
                  123 Pet Care Street, Compassion City, State 12345
                </p>
              </div>
            </div>
            <div className="p-6 bg-white">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                <div>
                  <h3 className="font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">Parking</h3>
                  <p className="text-[#666666] text-sm font-['Roboto']">
                    Free parking available in our lot and on nearby streets
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">Public Transit</h3>
                  <p className="text-[#666666] text-sm font-['Roboto']">
                    Bus routes 15, 22, and 34 stop within 2 blocks
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">Accessibility</h3>
                  <p className="text-[#666666] text-sm font-['Roboto']">Fully wheelchair accessible with ramp access</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">Frequently Asked Questions</h2>
            <p className="text-lg text-[#666666] font-['Roboto']">Quick answers to common questions</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="bg-white border border-[#E5E5E5] rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 animate-fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <button
                  onClick={() => setOpenFAQ(openFAQ === index ? null : index)}
                  className="w-full px-8 py-6 text-left flex justify-between items-center hover:bg-[#FAFAFA] transition-colors rounded-2xl"
                >
                  <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins']">{faq.question}</h3>
                  <ChevronDown
                    className={`h-5 w-5 text-[#6D9886] transition-transform ${openFAQ === index ? "rotate-180" : ""}`}
                  />
                </button>
                {openFAQ === index && (
                  <div className="px-8 pb-6">
                    <p className="text-[#333333] font-['Roboto'] leading-relaxed">{faq.answer}</p>
                  </div>
                )}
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
