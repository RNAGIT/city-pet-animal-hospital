"use client"
import { SessionProvider } from "next-auth/react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, Search, ChevronRight, Share2, Printer, X, Sparkles } from "lucide-react";
import Head from "next/head";
import { generatePetProfilePDF, sharePetProfile } from "@/lib/pdf-utils";
import PetLoadingAnimation from "@/components/PetLoadingAnimation";
import PetMatchForm from "@/components/PetMatchForm";
import PetMatchResult from "@/components/PetMatchResult";
import SimilarPetsSection from "@/components/SimilarPetsSection";
import { useState as useToastState } from "react";


export default function PetsPageWrapper() {
  return (
    <SessionProvider>
      <Head>
        <title>Adoptable Pets - City Pet Animal Hospital</title>
        <meta name="description" content="Find your perfect companion from our loving pets waiting for adoption. Browse dogs, cats, and other animals ready for their forever home." />
        <meta name="keywords" content="pet adoption, adopt a dog, adopt a cat, rescue pets, animal adoption, pet shelter, adoptable pets" />
      </Head>
      <PetsPage />
    </SessionProvider>
  );
}

function PetsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [pets, setPets] = useState([])
  const [filteredPets, setFilteredPets] = useState([])
  const [filters, setFilters] = useState({
    type: [],
    age: [0, 15],
    size: [],
    gender: [],
    goodWithKids: "",
    goodWithPets: "",
    specialNeeds: false,
                      adoptionFee: [0, 50000],
  })
  const [searchTerm, setSearchTerm] = useState("")
  const [sortBy, setSortBy] = useState("newest")
  const [showFilters, setShowFilters] = useState(false)
  const [selectedPet, setSelectedPet] = useState(null)
  const [favorites, setFavorites] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)
  const [isSharing, setIsSharing] = useState(false)
  const [notification, setNotification] = useState(null)
  const petsPerPage = 12

  // Pet matching states
  const [showMatchForm, setShowMatchForm] = useState(false)
  const [showMatchResult, setShowMatchResult] = useState(false)
  const [matchData, setMatchData] = useState(null)
  const [userPreferences, setUserPreferences] = useState(null)
  const [isMatching, setIsMatching] = useState(false)

  // Load pets from database
  const loadPets = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/pets')
      const result = await response.json()
      
      if (result.success) {
        setPets(result.data)
        setFilteredPets(result.data)
      } else {
        console.error('Failed to load pets:', result.error)
        // Fallback to mock data if API fails
        const mockPets = [
    {
      id: 1,
      name: "Buddy",
      breed: "Golden Retriever",
      age: 2,
      gender: "Male",
      size: "Large",
      type: "Dog",
      color: "Golden",
      adoptionFee: 25000,
      goodWithKids: true,
      goodWithPets: true,
      specialNeeds: false,
      houseTrained: true,
      energyLevel: "High",
      temperament: "Friendly, Playful",
      story:
        "Buddy is a loving golden retriever who was surrendered when his family moved. He loves playing fetch and is great with children.",
      medicalInfo: "Up to date on vaccinations, neutered, microchipped",
      images: [
        "/placeholder.svg?height=400&width=400",
        "/placeholder.svg?height=400&width=400",
        "/placeholder.svg?height=400&width=400",
      ],
      dateAdded: "2024-01-15",
    },
    {
      id: 2,
      name: "Luna",
      breed: "Persian Cat",
      age: 1,
      gender: "Female",
      size: "Medium",
      type: "Cat",
      color: "White",
      adoptionFee: 15000,
      goodWithKids: true,
      goodWithPets: false,
      specialNeeds: false,
      houseTrained: true,
      energyLevel: "Low",
      temperament: "Calm, Affectionate",
      story:
        "Luna is a beautiful Persian cat who loves to cuddle and enjoys quiet environments. She prefers to be the only pet.",
      medicalInfo: "Spayed, vaccinated, microchipped, recent dental cleaning",
      images: [
        "/placeholder.svg?height=400&width=400",
        "/placeholder.svg?height=400&width=400",
        "/placeholder.svg?height=400&width=400",
      ],
      dateAdded: "2024-01-20",
    },
    {
      id: 3,
      name: "Max",
      breed: "German Shepherd",
      age: 3,
      gender: "Male",
      size: "Large",
      type: "Dog",
      color: "Black and Tan",
      adoptionFee: 30000,
      goodWithKids: true,
      goodWithPets: true,
      specialNeeds: false,
      houseTrained: true,
      energyLevel: "High",
      temperament: "Loyal, Intelligent",
      story: "Max is a well-trained German Shepherd who knows basic commands and is looking for an active family.",
      medicalInfo: "Neutered, vaccinated, microchipped, hip screening completed",
      images: [
        "/placeholder.svg?height=400&width=400",
        "/placeholder.svg?height=400&width=400",
        "/placeholder.svg?height=400&width=400",
      ],
      dateAdded: "2024-01-10",
    },
    {
      id: 4,
      name: "Bella",
      breed: "Labrador Mix",
      age: 4,
      gender: "Female",
      size: "Medium",
      type: "Dog",
      color: "Chocolate",
      adoptionFee: 20000,
      goodWithKids: true,
      goodWithPets: true,
      specialNeeds: false,
      houseTrained: true,
      energyLevel: "Medium",
      temperament: "Gentle, Loving",
      story:
        "Bella is a sweet lab mix who loves long walks and belly rubs. She gets along well with everyone she meets.",
      medicalInfo: "Spayed, vaccinated, microchipped",
      images: [
        "/placeholder.svg?height=400&width=400",
        "/placeholder.svg?height=400&width=400",
        "/placeholder.svg?height=400&width=400",
      ],
      dateAdded: "2024-01-25",
    },
    {
      id: 5,
      name: "Whiskers",
      breed: "Tabby Cat",
      age: 2,
      gender: "Male",
      size: "Medium",
      type: "Cat",
      color: "Orange Tabby",
      adoptionFee: 12500,
      goodWithKids: true,
      goodWithPets: true,
      specialNeeds: false,
      houseTrained: true,
      energyLevel: "Medium",
      temperament: "Playful, Curious",
      story: "Whiskers is a playful tabby who loves interactive toys and gets along well with other cats.",
      medicalInfo: "Neutered, vaccinated, microchipped",
      images: [
        "/placeholder.svg?height=400&width=400",
        "/placeholder.svg?height=400&width=400",
        "/placeholder.svg?height=400&width=400",
      ],
      dateAdded: "2024-01-18",
    },
    {
      id: 6,
      name: "Rocky",
      breed: "Bulldog",
      age: 5,
      gender: "Male",
      size: "Medium",
      type: "Dog",
      color: "Brindle",
      adoptionFee: 27500,
      goodWithKids: true,
      goodWithPets: false,
      specialNeeds: true,
      houseTrained: true,
      energyLevel: "Low",
      temperament: "Calm, Gentle",
      story:
        "Rocky is a gentle bulldog who needs medication for a minor heart condition. He loves short walks and naps.",
      medicalInfo: "Neutered, vaccinated, microchipped, on heart medication",
      images: [
        "/placeholder.svg?height=400&width=400",
        "/placeholder.svg?height=400&width=400",
        "/placeholder.svg?height=400&width=400",
      ],
      dateAdded: "2024-01-12",
    },
  ]
        setPets(mockPets)
        setFilteredPets(mockPets)
      }
    } catch (error) {
      console.error('Error loading pets:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPets()
    // Load user preferences from localStorage
    const savedPreferences = localStorage.getItem('petPreferences')
    if (savedPreferences) {
      setUserPreferences(JSON.parse(savedPreferences))
    }
  }, [])

  useEffect(() => {
    const filtered = pets.filter((pet) => {
      // Search term filter
      if (
        searchTerm &&
        !pet.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !pet.breed.toLowerCase().includes(searchTerm.toLowerCase())
      ) {
        return false
      }

      // Type filter
      if (filters.type.length > 0 && !filters.type.includes(pet.type)) {
        return false
      }

      // Age filter
      if (pet.age < filters.age[0] || pet.age > filters.age[1]) {
        return false
      }

      // Size filter
      if (filters.size.length > 0 && !filters.size.includes(pet.size)) {
        return false
      }

      // Gender filter
      if (filters.gender.length > 0 && !filters.gender.includes(pet.gender)) {
        return false
      }

      // Good with kids filter
      if (filters.goodWithKids === "yes" && !pet.goodWithKids) {
        return false
      }
      if (filters.goodWithKids === "no" && pet.goodWithKids) {
        return false
      }

      // Good with pets filter
      if (filters.goodWithPets === "yes" && !pet.goodWithPets) {
        return false
      }
      if (filters.goodWithPets === "no" && pet.goodWithPets) {
        return false
      }

      // Special needs filter
      if (filters.specialNeeds && !pet.specialNeeds) {
        return false
      }

      // Adoption fee filter
      if (pet.adoptionFee < filters.adoptionFee[0] || pet.adoptionFee > filters.adoptionFee[1]) {
        return false
      }

      return true
    })

    // Sort filtered results
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.dateAdded) - new Date(a.dateAdded)
        case "oldest":
          return new Date(a.dateAdded) - new Date(b.dateAdded)
        case "name-asc":
          return a.name.localeCompare(b.name)
        case "name-desc":
          return b.name.localeCompare(a.name)
        case "price-low":
          return a.adoptionFee - b.adoptionFee
        case "price-high":
          return b.adoptionFee - a.adoptionFee
        default:
          return 0
      }
    })

    setFilteredPets(filtered)
    setCurrentPage(1)
  }, [pets, filters, searchTerm, sortBy])

  const handleFilterChange = (filterType, value) => {
    setFilters((prev) => ({
      ...prev,
      [filterType]: value,
    }))
  }

  const clearFilters = () => {
    setFilters({
      type: [],
      age: [0, 15],
      size: [],
      gender: [],
      goodWithKids: "",
      goodWithPets: "",
      specialNeeds: false,
                      adoptionFee: [0, 50000],
    })
    setSearchTerm("")
  }

  const toggleFavorite = (petId) => {
    setFavorites((prev) => (prev.includes(petId) ? prev.filter((id) => id !== petId) : [...prev, petId]))
  }

  // Handle PDF generation
  const handlePrintProfile = async (pet) => {
    try {
      setIsGeneratingPDF(true)
      setNotification({ type: 'info', message: 'Generating PDF profile...' })
      
      const result = await generatePetProfilePDF(pet)
      
      if (result.success) {
        setNotification({ 
          type: 'success', 
          message: `${pet.name}'s profile has been downloaded as ${result.fileName}!` 
        })
      } else {
        setNotification({ 
          type: 'error', 
          message: `Failed to generate PDF: ${result.error}` 
        })
      }
    } catch (error) {
      console.error('Error generating PDF:', error)
      setNotification({ 
        type: 'error', 
        message: 'An unexpected error occurred while generating the PDF' 
      })
    } finally {
      setIsGeneratingPDF(false)
      // Clear notification after 5 seconds
      setTimeout(() => setNotification(null), 5000)
    }
  }

  // Handle pet matching
  const handleCheckMatch = async (pet) => {
    if (!userPreferences) {
      setShowMatchForm(true)
      return
    }
    
    await performPetMatching(pet, userPreferences)
  }

  const handlePreferenceSubmit = async (preferences) => {
    setUserPreferences(preferences)
    setShowMatchForm(false)
    
    if (selectedPet) {
      await performPetMatching(selectedPet, preferences)
    }
  }

  const performPetMatching = async (pet, preferences) => {
    setIsMatching(true)
    try {
      const response = await fetch('/api/pet-matching', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          petData: pet,
          userPreferences: preferences
        }),
      })

      const result = await response.json()
      if (result.success) {
        setMatchData(result.data)
        setShowMatchResult(true)
      } else {
        setNotification({
          type: 'error',
          message: 'Failed to analyze pet compatibility. Please try again.'
        })
      }
    } catch (error) {
      console.error('Error matching pet:', error)
      setNotification({
        type: 'error',
        message: 'An error occurred while analyzing compatibility.'
      })
    } finally {
      setIsMatching(false)
    }
  }

  const closeMatchResult = () => {
    setShowMatchResult(false)
    setMatchData(null)
  }

  const closeMatchForm = () => {
    setShowMatchForm(false)
  }

  // Handle sharing
  const handleShareProfile = async (pet) => {
    try {
      setIsSharing(true)
      
      const result = await sharePetProfile(pet)
      
      if (result.success) {
        if (result.method === 'native') {
          setNotification({ 
            type: 'success', 
            message: `${pet.name}'s profile has been shared!` 
          })
        } else {
          setNotification({ 
            type: 'success', 
            message: `${pet.name}'s profile link has been copied to clipboard!` 
          })
        }
      } else {
        setNotification({ 
          type: 'error', 
          message: `Failed to share profile: ${result.error}` 
        })
      }
    } catch (error) {
      console.error('Error sharing profile:', error)
      setNotification({ 
        type: 'error', 
        message: 'An unexpected error occurred while sharing the profile' 
      })
    } finally {
      setIsSharing(false)
      // Clear notification after 5 seconds
      setTimeout(() => setNotification(null), 5000)
    }
  }

  // Pagination
  const indexOfLastPet = currentPage * petsPerPage
  const indexOfFirstPet = indexOfLastPet - petsPerPage
  const currentPets = filteredPets.slice(indexOfFirstPet, indexOfLastPet)
  const totalPages = Math.ceil(filteredPets.length / petsPerPage)

  // Show loading animation while fetching data
  if (loading) {
    return <PetLoadingAnimation />
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg max-w-sm animate-slide-in-right ${
          notification.type === 'success' ? 'bg-green-500 text-white' :
          notification.type === 'error' ? 'bg-red-500 text-white' :
          'bg-blue-500 text-white'
        }`}>
          <div className="flex items-center justify-between">
            <p className="font-['Roboto'] text-sm">{notification.message}</p>
            <button 
              onClick={() => setNotification(null)}
              className="ml-2 hover:opacity-70 transition-opacity"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Breadcrumb */}
      <div className="bg-[#F6F6F6] py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-2 text-sm font-['Roboto']">
            <Link href="/" className="text-[#666666] hover:text-[#6D9886]">
              Home
            </Link>
            <ChevronRight className="h-4 w-4 text-[#666666]" />
            <span className="text-[#6D9886]">Adoptable Pets</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className="lg:w-1/4">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-[#1C1C1C] font-['Poppins']">Filters</h2>
                <button onClick={clearFilters} className="text-[#6D9886] hover:text-[#5a8070] text-sm font-semibold">
                  Clear All
                </button>
              </div>

              {/* Search */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#666666]" />
                  <input
                    type="text"
                    placeholder="Search by name or breed..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                  />
                </div>
              </div>

              {/* Pet Type */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">Pet Type</label>
                <div className="space-y-2">
                  {["Dog", "Cat", "Bird", "Rabbit", "Other"].map((type) => (
                    <label key={type} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={filters.type.includes(type)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            handleFilterChange("type", [...filters.type, type])
                          } else {
                            handleFilterChange(
                              "type",
                              filters.type.filter((t) => t !== type),
                            )
                          }
                        }}
                        className="mr-2 text-[#6D9886] focus:ring-[#6D9886]"
                      />
                      <span className="text-[#333333] font-['Roboto']">{type}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Size */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">Size</label>
                <div className="space-y-2">
                  {["Small", "Medium", "Large", "Extra Large"].map((size) => (
                    <label key={size} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={filters.size.includes(size)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            handleFilterChange("size", [...filters.size, size])
                          } else {
                            handleFilterChange(
                              "size",
                              filters.size.filter((s) => s !== size),
                            )
                          }
                        }}
                        className="mr-2 text-[#6D9886] focus:ring-[#6D9886]"
                      />
                      <span className="text-[#333333] font-['Roboto']">{size}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Gender */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">Gender</label>
                <div className="space-y-2">
                  {["Male", "Female"].map((gender) => (
                    <label key={gender} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={filters.gender.includes(gender)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            handleFilterChange("gender", [...filters.gender, gender])
                          } else {
                            handleFilterChange(
                              "gender",
                              filters.gender.filter((g) => g !== gender),
                            )
                          }
                        }}
                        className="mr-2 text-[#6D9886] focus:ring-[#6D9886]"
                      />
                      <span className="text-[#333333] font-['Roboto']">{gender}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Good with Kids */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                  Good with Kids
                </label>
                <select
                  value={filters.goodWithKids}
                  onChange={(e) => handleFilterChange("goodWithKids", e.target.value)}
                  className="w-full p-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                >
                  <option value="">Any</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>

              {/* Good with Pets */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                  Good with Other Pets
                </label>
                <select
                  value={filters.goodWithPets}
                  onChange={(e) => handleFilterChange("goodWithPets", e.target.value)}
                  className="w-full p-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                >
                  <option value="">Any</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>

              {/* Special Needs */}
              <div className="mb-6">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.specialNeeds}
                    onChange={(e) => handleFilterChange("specialNeeds", e.target.checked)}
                    className="mr-2 text-[#6D9886] focus:ring-[#6D9886]"
                  />
                  <span className="text-[#333333] font-['Roboto']">Special Needs Only</span>
                </label>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:w-3/4">
            {/* Search Results Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
              <div>
                <h1 className="text-3xl font-bold text-[#1C1C1C] mb-2 font-['Poppins']">Adoptable Pets</h1>
                <p className="text-[#666666] font-['Roboto']">
                  Showing {filteredPets.length} of {pets.length} pets
                </p>
              </div>

              <div className="flex items-center space-x-4 mt-4 sm:mt-0">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="p-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="name-asc">Name A-Z</option>
                  <option value="name-desc">Name Z-A</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Pet Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {currentPets.map((pet, index) => (
                <div
                  key={pet.id}
                  className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 animate-fade-in-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="relative">
                    <Image
                      src={pet.images[0] || "/placeholder.svg"}
                      alt={pet.name}
                      width={400}
                      height={300}
                      className="w-full h-64 object-cover rounded-t-2xl"
                    />
                    <button
                      onClick={() => toggleFavorite(pet.id)}
                      className="absolute top-4 right-4 bg-white bg-opacity-80 hover:bg-opacity-100 p-2 rounded-full transition-all"
                    >
                      <Heart
                        className={`h-5 w-5 ${
                          favorites.includes(pet.id) ? "text-red-500 fill-current" : "text-[#FFB344] hover:fill-current"
                        }`}
                      />
                    </button>
                    {pet.specialNeeds && (
                      <div className="absolute top-4 left-4 bg-[#FFB344] text-white px-2 py-1 rounded-full text-xs font-semibold">
                        Special Needs
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-[#1C1C1C] mb-2 font-['Poppins']">{pet.name}</h3>
                    <p className="text-[#666666] mb-2 font-['Roboto']">
                      {pet.breed} • {pet.age} year{pet.age !== 1 ? "s" : ""} old
                    </p>
                    <p className="text-[#666666] mb-4 font-['Roboto']">
                      {pet.gender} • {pet.size}
                    </p>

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

                    <div className="flex justify-between items-center mb-4">
                      <span className="text-2xl font-bold text-[#6D9886] font-['Poppins']">LKR {pet.adoptionFee?.toLocaleString()}</span>
                      <span className="text-[#666666] text-sm font-['Roboto']">Adoption Fee</span>
                    </div>

                    <button
                      onClick={() => setSelectedPet(pet)}
                      className="w-full bg-[#6D9886] text-white py-3 rounded-xl font-semibold hover:bg-[#5a8070] transition-all transform hover:-translate-y-0.5"
                    >
                      Meet Me
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center space-x-2">
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border border-[#E5E5E5] rounded-lg hover:bg-[#F6F6F6] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>

                {[...Array(totalPages)].map((_, index) => (
                  <button
                    key={index + 1}
                    onClick={() => setCurrentPage(index + 1)}
                    className={`px-4 py-2 rounded-lg ${
                      currentPage === index + 1
                        ? "bg-[#6D9886] text-white"
                        : "border border-[#E5E5E5] hover:bg-[#F6F6F6]"
                    }`}
                  >
                    {index + 1}
                  </button>
                ))}

                <button
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 border border-[#E5E5E5] rounded-lg hover:bg-[#F6F6F6] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Pet Detail Modal */}
      {selectedPet && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="relative">
              <button
                onClick={() => setSelectedPet(null)}
                className="absolute top-4 right-4 bg-white bg-opacity-80 hover:bg-opacity-100 p-2 rounded-full transition-all z-10"
              >
                <X className="h-6 w-6" />
              </button>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
                {/* Pet Images */}
                <div>
                  <Image
                    src={selectedPet.images[0] || "/placeholder.svg"}
                    alt={selectedPet.name}
                    width={500}
                    height={400}
                    className="w-full h-80 object-cover rounded-2xl mb-4"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    {selectedPet.images.slice(1).map((image, index) => (
                      <Image
                        key={`${selectedPet.id || selectedPet._id}-image-${index + 1}`}
                        src={image || "/placeholder.svg"}
                        alt={`${selectedPet.name} ${index + 2}`}
                        width={150}
                        height={120}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                    ))}
                  </div>
                </div>

                {/* Pet Details */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-3xl font-bold text-[#1C1C1C] font-['Poppins']">{selectedPet.name}</h2>
                    <button
                      onClick={() => toggleFavorite(selectedPet.id)}
                      className="p-2 rounded-full hover:bg-[#F6F6F6] transition-all"
                    >
                      <Heart
                        className={`h-6 w-6 ${
                          favorites.includes(selectedPet.id)
                            ? "text-red-500 fill-current"
                            : "text-[#FFB344] hover:fill-current"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="space-y-4 mb-6">
                    <div className="grid grid-cols-2 gap-4 text-sm font-['Roboto']">
                      <div>
                        <span className="font-semibold text-[#1C1C1C]">Breed:</span>
                        <span className="text-[#666666] ml-2">{selectedPet.breed}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-[#1C1C1C]">Age:</span>
                        <span className="text-[#666666] ml-2">
                          {selectedPet.age} year{selectedPet.age !== 1 ? "s" : ""}
                        </span>
                      </div>
                      <div>
                        <span className="font-semibold text-[#1C1C1C]">Gender:</span>
                        <span className="text-[#666666] ml-2">{selectedPet.gender}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-[#1C1C1C]">Size:</span>
                        <span className="text-[#666666] ml-2">{selectedPet.size}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-[#1C1C1C]">Color:</span>
                        <span className="text-[#666666] ml-2">{selectedPet.color}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-[#1C1C1C]">Energy Level:</span>
                        <span className="text-[#666666] ml-2">{selectedPet.energyLevel}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {selectedPet.goodWithKids && (
                        <span className="bg-[#6D9886] bg-opacity-10 text-[#6D9886] px-3 py-1 rounded-full text-sm font-semibold">
                          Good with kids
                        </span>
                      )}
                      {selectedPet.goodWithPets && (
                        <span className="bg-[#6D9886] bg-opacity-10 text-[#6D9886] px-3 py-1 rounded-full text-sm font-semibold">
                          Good with pets
                        </span>
                      )}
                      {selectedPet.houseTrained && (
                        <span className="bg-[#6D9886] bg-opacity-10 text-[#6D9886] px-3 py-1 rounded-full text-sm font-semibold">
                          House trained
                        </span>
                      )}
                      {selectedPet.specialNeeds && (
                        <span className="bg-[#FFB344] bg-opacity-10 text-[#FFB344] px-3 py-1 rounded-full text-sm font-semibold">
                          Special needs
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Tabs */}
                  <div className="border-b border-[#E5E5E5] mb-6">
                    <div className="flex space-x-8">
                      <button className="pb-2 border-b-2 border-[#6D9886] text-[#6D9886] font-semibold font-['Poppins']">
                        Basic Info
                      </button>
                    </div>
                  </div>

                  {/* Pet Story */}
                  <div className="mb-6">
                    <h3 className="text-lg font-bold text-[#1C1C1C] mb-3 font-['Poppins']">About {selectedPet.name}</h3>
                    <p className="text-[#333333] leading-relaxed font-['Roboto']">{selectedPet.story}</p>
                  </div>

                  {/* Temperament */}
                  <div className="mb-6">
                    <h3 className="text-lg font-bold text-[#1C1C1C] mb-3 font-['Poppins']">Temperament</h3>
                    <p className="text-[#333333] font-['Roboto']">{selectedPet.temperament}</p>
                  </div>

                  {/* Medical Info */}
                  {(selectedPet.medicalInfo || selectedPet.vaccinations || selectedPet.medicalConditions || selectedPet.medications || selectedPet.veterinarian) && (
                    <div className="mb-6">
                      <h3 className="text-lg font-bold text-[#1C1C1C] mb-4 font-['Poppins']">Medical Information</h3>
                      <div className="bg-[#F9F7F4] p-4 rounded-xl space-y-4">
                        {selectedPet.vaccinations && (
                          <div>
                            <h4 className="text-md font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">Vaccinations</h4>
                            <p className="text-[#333333] font-['Roboto']">{selectedPet.vaccinations}</p>
                          </div>
                        )}
                        
                        {selectedPet.medicalConditions && (
                          <div>
                            <h4 className="text-md font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">Medical Conditions</h4>
                            <p className="text-[#333333] font-['Roboto']">{selectedPet.medicalConditions}</p>
                          </div>
                        )}
                        
                        {selectedPet.medications && (
                          <div>
                            <h4 className="text-md font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">Current Medications</h4>
                            <p className="text-[#333333] font-['Roboto']">{selectedPet.medications}</p>
                          </div>
                        )}
                        
                        {(selectedPet.lastVetVisit || selectedPet.veterinarian) && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {selectedPet.lastVetVisit && (
                              <div>
                                <h4 className="text-md font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">Last Vet Visit</h4>
                                <p className="text-[#333333] font-['Roboto']">{new Date(selectedPet.lastVetVisit).toLocaleDateString()}</p>
                              </div>
                            )}
                            
                            {selectedPet.veterinarian && (
                              <div>
                                <h4 className="text-md font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">Veterinarian</h4>
                                <p className="text-[#333333] font-['Roboto']">{selectedPet.veterinarian}</p>
                              </div>
                            )}
                          </div>
                        )}
                        
                        {selectedPet.medicalInfo && (
                          <div>
                            <h4 className="text-md font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">Additional Medical Notes</h4>
                            <p className="text-[#333333] font-['Roboto']">{selectedPet.medicalInfo}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Adoption Fee */}
                  <div className="bg-[#F9F7F4] p-4 rounded-xl mb-6">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-semibold text-[#1C1C1C] font-['Poppins']">Adoption Fee</span>
                      <span className="text-2xl font-bold text-[#6D9886] font-['Poppins']">
                        LKR {selectedPet.adoptionFee?.toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-[#666666] mt-2 font-['Roboto']">
                      Includes spay/neuter, vaccinations, microchip, and health certificate
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-4 mb-4">
                    <button
                      onClick={() => {
                        if (status !== "authenticated") {
                          router.push(`/login?redirect=/adopt/${selectedPet._id || selectedPet.id}`);
                          return;
                        }
                        // Navigate to adoption application form
                        router.push(`/adopt/${selectedPet._id || selectedPet.id}`);
                      }}
                      className="flex-1 bg-[#6D9886] text-white py-3 rounded-xl font-semibold hover:bg-[#5a8070] transition-all transform hover:-translate-y-0.5"
                    >
                      Apply to Adopt
                    </button>
                <button
                  onClick={() => handleCheckMatch(selectedPet)}
                  disabled={isMatching}
                  className="flex-1 bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white py-4 px-6 rounded-2xl font-semibold text-lg hover:from-[#5a8070] hover:to-[#4a6b5a] transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:hover:shadow-none flex items-center justify-center space-x-2 group"
                >
                  {isMatching ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
                      <span>Check AI Match</span>
                    </>
                  )}
                </button>
                  </div>

                  {/* Secondary Action Buttons */}
                  <div className="flex space-x-4 mb-4">
                    <button
                      onClick={() => {
                        if (status !== "authenticated") {
                          router.push("/login?redirect=/pets");
                          return;
                        }
                        // Navigate to appointment scheduling (to be implemented)
                        router.push("/Appointment");
                      }}
                      className="flex-1 border-2 border-[#6D9886] text-[#6D9886] py-3 rounded-xl font-semibold hover:bg-[#6D9886] hover:text-white transition-all"
                    >
                      Schedule Visit
                    </button>
                  </div>

                  {/* Share Options */}
                  <div className="flex justify-center space-x-4">
                    <button 
                      onClick={() => handleShareProfile(selectedPet)}
                      disabled={isSharing}
                      className="flex items-center space-x-2 text-[#666666] hover:text-[#6D9886] transition-colors disabled:opacity-50 disabled:cursor-not-allowed px-3 py-2 rounded-lg hover:bg-[#F6F6F6]"
                    >
                      <Share2 className={`h-4 w-4 ${isSharing ? 'animate-pulse' : ''}`} />
                      <span className="text-sm font-['Roboto']">{isSharing ? 'Sharing...' : 'Share'}</span>
                    </button>
                    <button 
                      onClick={() => handlePrintProfile(selectedPet)}
                      disabled={isGeneratingPDF}
                      className="flex items-center space-x-2 text-[#666666] hover:text-[#6D9886] transition-colors disabled:opacity-50 disabled:cursor-not-allowed px-3 py-2 rounded-lg hover:bg-[#F6F6F6]"
                    >
                      <Printer className={`h-4 w-4 ${isGeneratingPDF ? 'animate-pulse' : ''}`} />
                      <span className="text-sm font-['Roboto']">{isGeneratingPDF ? 'Generating PDF...' : 'Print Profile'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Similar Pets Section */}
              {userPreferences && (
                <div className="mt-8">
                  <SimilarPetsSection 
                    pet={selectedPet} 
                    userPreferences={userPreferences} 
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Pet Match Form Modal */}
      <PetMatchForm
        isOpen={showMatchForm}
        onClose={closeMatchForm}
        onSubmit={handlePreferenceSubmit}
      />

      {/* Pet Match Result Modal */}
      {showMatchResult && matchData && (
        <PetMatchResult
          pet={selectedPet}
          matchData={matchData}
          onClose={closeMatchResult}
        />
      )}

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
