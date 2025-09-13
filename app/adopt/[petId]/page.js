"use client"
import { useState, useEffect } from "react"
import { SessionProvider } from "next-auth/react"
import { useSession } from "next-auth/react"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { 
  Heart, 
  ChevronRight, 
  User, 
  Home, 
  PetPaw, 
  FileText, 
  CheckCircle,
  AlertCircle,
  ArrowLeft 
} from "lucide-react"
import Head from "next/head"

export default function AdoptionApplicationWrapper() {
  return (
    <SessionProvider>
      <Head>
        <title>Adoption Application - City Pet Animal Hospital</title>
        <meta name="description" content="Submit your adoption application for your perfect companion" />
      </Head>
      <AdoptionApplicationPage />
    </SessionProvider>
  )
}

function AdoptionApplicationPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams()
  const petId = params.petId

  const [pet, setPet] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState(null)
  const [currentStep, setCurrentStep] = useState(1)

  const [formData, setFormData] = useState({
    // Personal Information
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    age: '',
    occupation: '',
    
    // Housing Information  
    housingType: '',
    ownRent: '',
    landlordPermission: '',
    hasYard: '',
    yardFenced: '',
    
    // Pet Experience
    hadPetsNow: '',
    currentPets: '',
    petExperience: '',
    vetReference: '',
    
    // Lifestyle & Care
    hoursAlone: '',
    exercisePlan: '',
    groomingPlan: '',
    emergencyPlan: '',
    
    // Additional Information
    whyAdopt: '',
    expectations: '',
    additionalComments: ''
  })

  // Redirect to login if not authenticated
  useEffect(() => {
    if (status === "loading") return
    if (status === "unauthenticated") {
      router.push(`/login?redirect=/adopt/${petId}`)
      return
    }
  }, [status, router, petId])

  // Load pet data
  useEffect(() => {
    const loadPet = async () => {
      try {
        const response = await fetch(`/api/pets/${petId}`)
        const result = await response.json()
        
        if (result.success) {
          setPet(result.data)
        } else {
          setError("Pet not found")
        }
      } catch (error) {
        console.error('Error loading pet:', error)
        setError("Failed to load pet information")
      } finally {
        setLoading(false)
      }
    }

    if (petId) {
      loadPet()
    }
  }, [petId])

  // Auto-fill user information if available
  useEffect(() => {
    if (session?.user) {
      setFormData(prev => ({
        ...prev,
        firstName: session.user.name?.split(' ')[0] || '',
        lastName: session.user.name?.split(' ')[1] || '',
        email: session.user.email || ''
      }))
    }
  }, [session])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      const response = await fetch('/api/adoption-applications-simple', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          petId: pet._id,
          userId: session.user.id
        })
      })

      const result = await response.json()
      
      if (result.success) {
        setSubmitted(true)
      } else {
        setError(result.error || 'Failed to submit application')
      }
    } catch (error) {
      console.error('Error submitting application:', error)
      setError('Failed to submit application')
    } finally {
      setSubmitting(false)
    }
  }

  const nextStep = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const steps = [
    { number: 1, title: 'Personal Info', icon: User },
    { number: 2, title: 'Housing', icon: Home },
    { number: 3, title: 'Pet Experience', icon: Heart },
    { number: 4, title: 'Review & Submit', icon: FileText }
  ]

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#6D9886]"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-[#1C1C1C] mb-2">{error}</h1>
          <Link href="/pets" className="text-[#6D9886] hover:underline">
            Back to Pets
          </Link>
        </div>
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">
            Application Submitted!
          </h1>
          <p className="text-[#666666] mb-6 font-['Roboto']">
            Thank you for your interest in adopting {pet?.name}. We have received your application 
            and will review it shortly. You will be contacted within 2-3 business days.
          </p>
          <div className="space-y-3">
            <Link 
              href="/pets" 
              className="block w-full bg-[#6D9886] text-white py-3 rounded-xl font-semibold hover:bg-[#5a8070] transition-all"
            >
              Browse More Pets
            </Link>
            <Link 
              href="/profile" 
              className="block w-full border-2 border-[#6D9886] text-[#6D9886] py-3 rounded-xl font-semibold hover:bg-[#6D9886] hover:text-white transition-all"
            >
              View Your Profile
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F6F6F6]">
      {/* Breadcrumb */}
      <div className="bg-white py-4 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-2 text-sm font-['Roboto']">
            <Link href="/" className="text-[#666666] hover:text-[#6D9886]">
              Home
            </Link>
            <ChevronRight className="h-4 w-4 text-[#666666]" />
            <Link href="/pets" className="text-[#666666] hover:text-[#6D9886]">
              Adoptable Pets
            </Link>
            <ChevronRight className="h-4 w-4 text-[#666666]" />
            <span className="text-[#6D9886]">Adoption Application</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-8">
          {/* Pet Information Sidebar */}
          <div className="lg:col-span-1 order-2 lg:order-1">
            <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 lg:sticky lg:top-8">
              <h2 className="text-xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">
                You're Applying to Adopt
              </h2>
              
              {pet && (
                <>
                  <div className="relative mb-4">
                    <Image
                      src={pet.images?.[0] || "/placeholder.svg"}
                      alt={pet.name}
                      width={300}
                      height={200}
                      className="w-full h-48 object-cover rounded-xl"
                    />
                  </div>
                  
                  <h3 className="text-2xl font-bold text-[#1C1C1C] mb-2 font-['Poppins']">
                    {pet.name}
                  </h3>
                  
                  <div className="space-y-2 text-sm font-['Roboto'] mb-4">
                    <div className="flex justify-between">
                      <span className="text-[#666666]">Breed:</span>
                      <span className="font-semibold">{pet.breed}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#666666]">Age:</span>
                      <span className="font-semibold">{pet.age} year{pet.age !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#666666]">Gender:</span>
                      <span className="font-semibold">{pet.gender}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#666666]">Size:</span>
                      <span className="font-semibold">{pet.size}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {pet.goodWithKids && (
                      <span className="bg-[#6D9886] bg-opacity-10 text-[#6D9886] px-2 py-1 rounded-full text-xs font-semibold">
                        Good with kids
                      </span>
                    )}
                    {pet.goodWithPets && (
                      <span className="bg-[#6D9886] bg-opacity-10 text-[#6D9886] px-2 py-1 rounded-full text-xs font-semibold">
                        Good with pets
                      </span>
                    )}
                    {pet.houseTrained && (
                      <span className="bg-[#6D9886] bg-opacity-10 text-[#6D9886] px-2 py-1 rounded-full text-xs font-semibold">
                        House trained
                      </span>
                    )}
                  </div>

                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-semibold text-[#1C1C1C] font-['Poppins']">
                        Adoption Fee
                      </span>
                      <span className="text-2xl font-bold text-[#6D9886] font-['Poppins']">
                        LKR {pet.adoptionFee?.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Application Form */}
          <div className="lg:col-span-2 order-1 lg:order-2">
            <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 lg:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 sm:mb-8 space-y-4 sm:space-y-0">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-['Poppins']">
                    Adoption Application
                  </h1>
                  <p className="text-[#666666] mt-2 font-['Roboto'] text-sm sm:text-base">
                    Step {currentStep} of {steps.length}
                  </p>
                </div>
                <button
                  onClick={() => router.back()}
                  className="flex items-center space-x-2 text-[#666666] hover:text-[#6D9886] transition-colors self-start sm:self-auto"
                >
                  <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span className="font-['Roboto'] text-sm sm:text-base">Back</span>
                </button>
              </div>

              {/* Progress Steps */}
              <div className="mb-6 sm:mb-8">
                {/* Mobile: Simple numbered progress */}
                <div className="block sm:hidden">
                  <div className="flex items-center justify-between mb-4">
                    {steps.map((step, index) => (
                      <div key={step.number} className="flex items-center flex-1">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                          currentStep >= step.number
                            ? 'bg-[#6D9886] text-white'
                            : 'bg-[#F5F5F5] text-[#999999]'
                        }`}>
                          {step.number}
                        </div>
                        {index < steps.length - 1 && (
                          <div className={`flex-1 h-1 mx-2 rounded ${
                            currentStep > step.number
                              ? 'bg-[#6D9886]'
                              : 'bg-[#F5F5F5]'
                          }`} />
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="text-center">
                    <h2 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins'] mb-1">
                      {steps[currentStep - 1].title}
                    </h2>
                  </div>
                </div>

                {/* Desktop: Full progress with icons */}
                <div className="hidden sm:flex items-center justify-between">
                  {steps.map((step, index) => {
                    const IconComponent = step.icon
                    const isActive = currentStep === step.number
                    const isCompleted = currentStep > step.number
                    
                    return (
                      <div key={step.number} className="flex items-center">
                        <div className={`flex items-center justify-center w-10 h-10 lg:w-12 lg:h-12 rounded-full border-2 transition-all ${
                          isActive 
                            ? 'border-[#6D9886] bg-[#6D9886] text-white' 
                            : isCompleted
                              ? 'border-[#6D9886] bg-[#6D9886] text-white'
                              : 'border-[#E5E5E5] bg-white text-[#666666]'
                        }`}>
                          <IconComponent className="h-5 w-5 lg:h-6 lg:w-6" />
                        </div>
                        <div className="ml-2 lg:ml-3">
                          <p className={`text-xs lg:text-sm font-semibold font-['Poppins'] ${
                            isActive ? 'text-[#6D9886]' : isCompleted ? 'text-[#6D9886]' : 'text-[#666666]'
                          }`}>
                            {step.title}
                          </p>
                        </div>
                        {index < steps.length - 1 && (
                          <div className={`w-8 lg:w-16 h-0.5 mx-2 lg:mx-4 ${
                            isCompleted ? 'bg-[#6D9886]' : 'bg-[#E5E5E5]'
                          }`} />
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>

              <form onSubmit={handleSubmit}>
                {/* Step 1: Personal Information */}
                {currentStep === 1 && (
                  <div className="space-y-4 sm:space-y-6">
                    <h2 className="text-lg sm:text-xl font-bold text-[#1C1C1C] font-['Poppins']">
                      Personal Information
                    </h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                          First Name *
                        </label>
                        <input
                          type="text"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleInputChange}
                          required
                          className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-sm sm:text-base"
                          placeholder="Enter your first name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                          Last Name *
                        </label>
                        <input
                          type="text"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleInputChange}
                          required
                          className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-sm sm:text-base"
                          placeholder="Enter your last name"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          required
                          className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                          placeholder="Enter your email"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          required
                          className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                          placeholder="Enter your phone number"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                          Age *
                        </label>
                        <input
                          type="number"
                          name="age"
                          value={formData.age}
                          onChange={handleInputChange}
                          required
                          min="18"
                          max="100"
                          className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                          placeholder="Enter your age"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                          Occupation *
                        </label>
                        <input
                          type="text"
                          name="occupation"
                          value={formData.occupation}
                          onChange={handleInputChange}
                          required
                          className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                          placeholder="Enter your occupation"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 2: Housing Information */}
                {currentStep === 2 && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-bold text-[#1C1C1C] font-['Poppins']">
                      Housing Information
                    </h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                          Type of Housing *
                        </label>
                        <select
                          name="housingType"
                          value={formData.housingType}
                          onChange={handleInputChange}
                          required
                          className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                        >
                          <option value="">Select housing type</option>
                          <option value="apartment">Apartment</option>
                          <option value="house">House</option>
                          <option value="condo">Condominium</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                          Do you own or rent? *
                        </label>
                        <select
                          name="ownRent"
                          value={formData.ownRent}
                          onChange={handleInputChange}
                          required
                          className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                        >
                          <option value="">Select option</option>
                          <option value="own">Own</option>
                          <option value="rent">Rent</option>
                        </select>
                      </div>
                    </div>

                    {formData.ownRent === 'rent' && (
                      <div>
                        <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                          Do you have landlord permission for pets? *
                        </label>
                        <select
                          name="landlordPermission"
                          value={formData.landlordPermission}
                          onChange={handleInputChange}
                          required
                          className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                        >
                          <option value="">Select option</option>
                          <option value="yes">Yes</option>
                          <option value="no">No</option>
                          <option value="pending">Pending approval</option>
                        </select>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                          Do you have a yard? *
                        </label>
                        <select
                          name="hasYard"
                          value={formData.hasYard}
                          onChange={handleInputChange}
                          required
                          className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                        >
                          <option value="">Select option</option>
                          <option value="yes">Yes</option>
                          <option value="no">No</option>
                        </select>
                      </div>
                      {formData.hasYard === 'yes' && (
                        <div>
                          <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                            Is your yard fenced? *
                          </label>
                          <select
                            name="yardFenced"
                            value={formData.yardFenced}
                            onChange={handleInputChange}
                            required
                            className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                          >
                            <option value="">Select option</option>
                            <option value="yes">Yes, fully fenced</option>
                            <option value="partial">Partially fenced</option>
                            <option value="no">No</option>
                          </select>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Step 3: Pet Experience */}
                {currentStep === 3 && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-bold text-[#1C1C1C] font-['Poppins']">
                      Pet Experience & Lifestyle
                    </h2>
                    
                    <div>
                      <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                        Do you currently have pets or have you had pets in the past? *
                      </label>
                      <select
                        name="hadPetsNow"
                        value={formData.hadPetsNow}
                        onChange={handleInputChange}
                        required
                        className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                      >
                        <option value="">Select option</option>
                        <option value="yes-current">Yes, I currently have pets</option>
                        <option value="yes-past">Yes, I've had pets in the past</option>
                        <option value="no">No, this would be my first pet</option>
                      </select>
                    </div>

                    {(formData.hadPetsNow === 'yes-current' || formData.hadPetsNow === 'yes-past') && (
                      <div>
                        <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                          Please describe your current pets or pet experience
                        </label>
                        <textarea
                          name="currentPets"
                          value={formData.currentPets}
                          onChange={handleInputChange}
                          rows={3}
                          className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                          placeholder="Tell us about your pets..."
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                        How many hours per day will the pet be alone? *
                      </label>
                      <select
                        name="hoursAlone"
                        value={formData.hoursAlone}
                        onChange={handleInputChange}
                        required
                        className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                      >
                        <option value="">Select hours</option>
                        <option value="0-2">0-2 hours</option>
                        <option value="3-4">3-4 hours</option>
                        <option value="5-6">5-6 hours</option>
                        <option value="7-8">7-8 hours</option>
                        <option value="9+">9+ hours</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                        What are your plans for exercise and activity? *
                      </label>
                      <textarea
                        name="exercisePlan"
                        value={formData.exercisePlan}
                        onChange={handleInputChange}
                        required
                        rows={3}
                        className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                        placeholder="Describe your exercise and activity plans..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                        Why do you want to adopt this pet? *
                      </label>
                      <textarea
                        name="whyAdopt"
                        value={formData.whyAdopt}
                        onChange={handleInputChange}
                        required
                        rows={3}
                        className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                        placeholder="Tell us why you want to adopt this pet..."
                      />
                    </div>
                  </div>
                )}

                {/* Step 4: Review & Submit */}
                {currentStep === 4 && (
                  <div className="space-y-4 sm:space-y-6">
                    <h2 className="text-lg sm:text-xl font-bold text-[#1C1C1C] font-['Poppins']">
                      Review Your Application
                    </h2>
                    
                    <div className="bg-[#F9F7F4] p-4 sm:p-6 rounded-xl">
                      <h3 className="text-base sm:text-lg font-semibold text-[#1C1C1C] mb-3 sm:mb-4 font-['Poppins']">
                        Personal Information
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-xs sm:text-sm font-['Roboto']">
                        <div className="flex flex-col sm:block">
                          <span className="text-[#666666]">Name:</span>
                          <span className="sm:ml-2 font-semibold break-words">{formData.firstName} {formData.lastName}</span>
                        </div>
                        <div className="flex flex-col sm:block">
                          <span className="text-[#666666]">Email:</span>
                          <span className="sm:ml-2 font-semibold break-all">{formData.email}</span>
                        </div>
                        <div className="flex flex-col sm:block">
                          <span className="text-[#666666]">Phone:</span>
                          <span className="sm:ml-2 font-semibold">{formData.phone}</span>
                        </div>
                        <div className="flex flex-col sm:block">
                          <span className="text-[#666666]">Age:</span>
                          <span className="sm:ml-2 font-semibold">{formData.age}</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-[#F0F8FF] p-4 sm:p-6 rounded-xl">
                      <h3 className="text-base sm:text-lg font-semibold text-[#1C1C1C] mb-3 sm:mb-4 font-['Poppins']">
                        Housing Information
                      </h3>
                      <div className="text-xs sm:text-sm font-['Roboto'] space-y-2">
                        <div className="flex flex-col sm:block">
                          <span className="text-[#666666]">Housing Type:</span>
                          <span className="sm:ml-2 font-semibold capitalize">{formData.housingType}</span>
                        </div>
                        <div className="flex flex-col sm:block">
                          <span className="text-[#666666]">Own/Rent:</span>
                          <span className="sm:ml-2 font-semibold capitalize">{formData.ownRent}</span>
                        </div>
                        <div className="flex flex-col sm:block">
                          <span className="text-[#666666]">Has Yard:</span>
                          <span className="sm:ml-2 font-semibold capitalize">{formData.hasYard}</span>
                        </div>
                      </div>
                    </div>

                    <div className="border border-[#E5E5E5] p-3 sm:p-4 rounded-xl">
                      <label className="flex items-start space-x-3">
                        <input
                          type="checkbox"
                          required
                          className="w-4 h-4 sm:w-5 sm:h-5 text-[#6D9886] rounded focus:ring-[#6D9886] mt-1 flex-shrink-0"
                        />
                        <span className="text-xs sm:text-sm font-['Roboto'] leading-relaxed">
                          I agree to the terms and conditions and understand that this application 
                          does not guarantee adoption. I certify that all information provided is accurate.
                        </span>
                      </label>
                    </div>

                    {error && (
                      <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl">
                        {error}
                      </div>
                    )}
                  </div>
                )}

                {/* Navigation Buttons */}
                <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center pt-6 sm:pt-8 border-t space-y-3 sm:space-y-0">
                  {currentStep > 1 && (
                    <button
                      type="button"
                      onClick={prevStep}
                      className="px-4 sm:px-6 py-3 border-2 border-[#E5E5E5] text-[#666666] rounded-xl font-semibold hover:border-[#6D9886] hover:text-[#6D9886] transition-all text-sm sm:text-base"
                    >
                      Previous
                    </button>
                  )}
                  
                  <div className="sm:ml-auto">
                    {currentStep < 4 ? (
                      <button
                        type="button"
                        onClick={nextStep}
                        className="w-full sm:w-auto px-4 sm:px-6 py-3 bg-[#6D9886] text-white rounded-xl font-semibold hover:bg-[#5a8070] transition-all text-sm sm:text-base"
                      >
                        Next
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full sm:w-auto px-6 sm:px-8 py-3 bg-[#6D9886] text-white rounded-xl font-semibold hover:bg-[#5a8070] transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
                      >
                        {submitting ? 'Submitting...' : 'Submit Application'}
                      </button>
                    )}
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
