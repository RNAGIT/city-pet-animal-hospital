"use client"
import { useState, useEffect } from "react"
import { SessionProvider } from "next-auth/react"
import { useSession, signOut } from "next-auth/react"
import Link from "next/link"
import Image from "next/image"
import AdminProtected from "@/components/AdminProtected"
import PetForm from "@/components/PetForm"
import PetDetailsModal from "@/components/PetDetailsModal"
import { downloadExport } from "@/lib/export-utils"
import { petStatuses } from "@/lib/pet-schema"
import {
  Heart,
  Users,
  Calendar,
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  Menu,
  X,
  LogOut,
  Settings,
  BarChart3,
  Activity,
  Download,
  Upload,
  FileSpreadsheet,
  FileText,
  MoreHorizontal,
  DollarSign,
} from "lucide-react"

export default function PetManagement() {
  return (
    <SessionProvider>
      <AdminProtected>
        <PetManagementContent />
      </AdminProtected>
    </SessionProvider>
  )
}

function PetManagementContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [pets, setPets] = useState([])
  const [filteredPets, setFilteredPets] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [selectedPets, setSelectedPets] = useState([])
  const [showFilters, setShowFilters] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const petsPerPage = 10
  
  // Modal states
  const [showPetForm, setShowPetForm] = useState(false)
  const [showPetDetails, setShowPetDetails] = useState(false)
  const [editingPet, setEditingPet] = useState(null)
  const [viewingPet, setViewingPet] = useState(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deletingPet, setDeletingPet] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showExportMenu, setShowExportMenu] = useState(false)
  const [showStatusModal, setShowStatusModal] = useState(false)
  const [newStatus, setNewStatus] = useState('')
  const [showBulkExportModal, setShowBulkExportModal] = useState(false)
  const [bulkExportType, setBulkExportType] = useState('selected') // 'selected' or 'all'

  // Load pets from database
  const loadPets = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/pets?adminOnly=true')
      const result = await response.json()
      
      if (result.success) {
        setPets(result.data)
        setFilteredPets(result.data)
      } else {
        console.error('Failed to load pets:', result.error)
        // Fallback to mock data if API fails
        const mockPets = [
          {
            _id: "1",
            name: "Buddy",
            type: "Dog",
            breed: "Golden Retriever",
            age: 2,
            gender: "Male",
            status: "Available",
            adoptionFee: 250,
            createdAt: "2024-01-15",
            images: ["/placeholder.svg?height=80&width=80"],
            medicalInfo: "Up to date on vaccinations",
            specialNeeds: false,
          }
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
  }, [])

  useEffect(() => {
    const filtered = pets.filter((pet) => {
      const matchesSearch =
        pet.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pet.breed.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesStatus = statusFilter === "all" || pet.status === statusFilter
      const matchesType = typeFilter === "all" || pet.type === typeFilter

      return matchesSearch && matchesStatus && matchesType
    })

    setFilteredPets(filtered)
    setCurrentPage(1)
  }, [pets, searchTerm, statusFilter, typeFilter])

  const handleSelectPet = (petId) => {
    setSelectedPets((prev) => (prev.includes(petId) ? prev.filter((id) => id !== petId) : [...prev, petId]))
  }

  const handleSelectAll = () => {
    if (selectedPets.length === currentPets.length) {
      setSelectedPets([])
    } else {
      setSelectedPets(currentPets.map((pet) => pet._id || pet.id))
    }
  }

  // CRUD Operations
  const handleAddPet = () => {
    setEditingPet(null)
    setShowPetForm(true)
  }

  const handleEditPet = (pet) => {
    setEditingPet(pet)
    setShowPetForm(true)
  }

  const handleViewPet = (pet) => {
    setViewingPet(pet)
    setShowPetDetails(true)
  }

  const handleDeletePet = (pet) => {
    setDeletingPet(pet)
    setShowDeleteConfirm(true)
  }

  const handleSavePet = async (petData) => {
    try {
      if (editingPet) {
        // Update existing pet
        const response = await fetch(`/api/pets/${editingPet._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(petData)
        })
        
        const result = await response.json()
        
        if (result.success) {
          await loadPets()
          setShowPetForm(false)
          setEditingPet(null)
          alert('Pet updated successfully!')
        } else {
          alert('Failed to update pet: ' + result.error)
        }
      } else {
        // Create new pet
        const response = await fetch('/api/pets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(petData)
        })
        
        const result = await response.json()
        
        if (result.success) {
          await loadPets()
          setShowPetForm(false)
          alert('Pet added successfully!')
        } else {
          alert('Failed to add pet: ' + result.error)
        }
      }
    } catch (error) {
      console.error('Error saving pet:', error)
      alert('Failed to save pet')
    }
  }

  const confirmDeletePet = async () => {
    if (!deletingPet) return
    
    try {
      const response = await fetch(`/api/pets/${deletingPet._id}`, {
        method: 'DELETE'
      })
      
      const result = await response.json()
      
      if (result.success) {
        await loadPets()
        setShowDeleteConfirm(false)
        setDeletingPet(null)
        alert('Pet deleted successfully!')
      } else {
        alert('Failed to delete pet: ' + result.error)
      }
    } catch (error) {
      console.error('Error deleting pet:', error)
      alert('Failed to delete pet')
    }
  }

  const handleBulkAction = async (action) => {
    if (selectedPets.length === 0) return
    
    try {
      if (action === 'delete') {
        if (confirm(`Are you sure you want to delete ${selectedPets.length} pets?`)) {
          const response = await fetch('/api/pets', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ petIds: selectedPets })
          })
          
          const result = await response.json()
          
          if (result.success) {
            await loadPets()
            setSelectedPets([])
            alert(`${result.data.deletedCount} pets deleted successfully!`)
          } else {
            alert('Failed to delete pets: ' + result.error)
          }
        }
      } else if (action === 'export') {
        setBulkExportType('selected')
        setShowBulkExportModal(true)
      } else if (action === 'update-status') {
        setShowStatusModal(true)
      }
    } catch (error) {
      console.error('Bulk action error:', error)
      alert('Failed to perform bulk action')
    }
  }

  const handleStatusUpdate = async () => {
    if (!newStatus || selectedPets.length === 0) return
    
    try {
      const response = await fetch('/api/pets/status', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          petIds: selectedPets,
          status: newStatus 
        })
      })
      
      const result = await response.json()
      
      if (result.success) {
        await loadPets()
        setSelectedPets([])
        setShowStatusModal(false)
        setNewStatus('')
        alert(`Successfully updated ${result.modifiedCount} pet(s) to ${newStatus} status`)
      } else {
        alert('Failed to update status: ' + result.error)
      }
    } catch (error) {
      console.error('Error updating status:', error)
      alert('Failed to update pet status')
    }
  }

  const handleExport = async (format, petIds = []) => {
    try {
      const filters = {
        status: statusFilter !== 'all' ? statusFilter : undefined,
        type: typeFilter !== 'all' ? typeFilter : undefined
      }
      
      const result = await downloadExport(format, filters, petIds)
      
      if (result.success) {
        alert(`Successfully exported ${result.count} pets!`)
      } else {
        alert('Export failed: ' + result.error)
      }
    } catch (error) {
      console.error('Export error:', error)
      alert('Export failed')
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "Available":
        return "bg-green-100 text-green-800"
      case "Pending":
        return "bg-yellow-100 text-yellow-800"
      case "Adopted":
        return "bg-blue-100 text-blue-800"
      case "Medical Hold":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  // Pagination
  const indexOfLastPet = currentPage * petsPerPage
  const indexOfFirstPet = indexOfLastPet - petsPerPage
  const currentPets = filteredPets.slice(indexOfFirstPet, indexOfLastPet)
  const totalPages = Math.ceil(filteredPets.length / petsPerPage)

  const sidebarItems = [
    { name: "Dashboard", href: "/admin/dashboard", icon: BarChart3 },
    { name: "Pet Management", href: "/admin/pets", icon: Heart, active: true },
    { name: "Appointments", href: "/admin/appointments", icon: Calendar },
    { name: "Records", href: "/admin/records", icon: Activity },
    { name: "Donations", href: "/admin/donations", icon: DollarSign },
    { name: "Users & Staff", href: "/admin/users", icon: Users },
    { name: "Settings", href: "/admin/settings", icon: Settings },
  ]

  const { data: session } = useSession()

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex">
      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 flex flex-col min-h-screen`}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b flex-shrink-0">
          <Link href="/" className="flex items-center space-x-2">
            <Heart className="h-8 w-8 text-[#6D9886]" />
            <span className="text-xl font-bold text-[#1C1C1C] font-['Poppins']">City Pet Admin</span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-[#666666] hover:text-[#6D9886]">
            <X className="h-6 w-6" />
          </button>
        </div>

        <nav className="flex flex-col flex-1 overflow-hidden">
          <div className="px-6 py-6 flex-shrink-0">
            <div className="flex items-center space-x-3 p-3 bg-gradient-to-r from-green-100 to-green-50 rounded-2xl">
              <div className="relative flex-shrink-0">
                <Image
                  src="/placeholder.svg?height=40&width=40"
                  alt="Admin Avatar"
                  width={40}
                  height={40}
                  className="rounded-full ring-2 ring-green-300 shadow-lg"
                />
                <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#1C1C1C] font-['Poppins'] truncate">{session?.user?.name || "Admin"}</p>
                <p className="text-xs text-[#666666] font-['Roboto'] truncate flex items-center">
                  <span className="w-2 h-2 bg-[#6D9886] rounded-full mr-2 flex-shrink-0"></span>
                  <span className="truncate">Super Administrator</span>
                </p>
              </div>
            </div>
          </div>

          <ul className="flex-1 space-y-2 px-4 overflow-y-auto">
            {sidebarItems.map((item) => {
              const IconComponent = item.icon
              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className={`group flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 min-h-[48px] relative overflow-hidden ${
                      item.active 
                        ? "bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white shadow-lg transform scale-[1.02]" 
                        : "text-[#666666] hover:bg-gradient-to-r hover:from-green-100 hover:to-green-50 hover:text-[#6D9886] hover:transform hover:scale-[1.02] transition-all"
                    }`}
                  >
                    <IconComponent className={`h-5 w-5 flex-shrink-0 transition-transform duration-300 ${
                      item.active ? "" : "group-hover:scale-110"
                    }`} />
                    <span className="font-['Roboto'] font-medium truncate">{item.name}</span>
                    {item.active && (
                      <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-1 h-6 bg-white rounded-l-full"></div>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>

          <div className="p-4 flex-shrink-0 border-t border-gray-100">
            <button 
              onClick={() => signOut({ callbackUrl: "/" })}
              className="group flex items-center space-x-3 w-full px-4 py-3 text-[#666666] hover:bg-red-50 hover:text-red-600 rounded-xl transition-all duration-300 min-h-[48px] border border-transparent hover:border-red-200"
            >
              <LogOut className="h-5 w-5 flex-shrink-0 transition-transform duration-300 group-hover:scale-110" />
              <span className="font-['Roboto'] font-medium">Sign Out</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:ml-0 w-full min-w-0">
        {/* Top Bar */}
        <header className="bg-white shadow-sm border-b min-h-[64px] flex items-center justify-between px-4 py-3">
          <div className="flex items-center space-x-3 flex-1 min-w-0">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-[#666666] hover:text-[#6D9886] p-2">
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-base sm:text-xl lg:text-2xl font-bold text-[#1C1C1C] font-['Poppins'] truncate">City Pet Animal Hospital</h1>
          </div>

          <div className="flex items-center ml-3">
            <button
              onClick={handleAddPet}
              className="bg-[#6D9886] text-white px-3 py-2 rounded-lg hover:bg-[#5a8070] transition-all flex items-center justify-center min-w-[44px] h-[44px]"
              title="Add Pet"
            >
              <Plus className="h-4 w-4" />
              <span className="font-['Roboto'] ml-2 hidden sm:inline">Add Pet</span>
            </button>
          </div>
        </header>

        {/* Pet Management Content */}
        <main className="p-3 sm:p-6">
          {/* Filters and Search */}
          <div className="bg-white p-4 rounded-2xl shadow-lg mb-6">
            <div className="flex flex-col space-y-4">
              {/* Search Bar - Full width on mobile */}
              <div className="w-full">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#666666]" />
                  <input
                    type="text"
                    placeholder="Search pets..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] w-full text-base"
                  />
                </div>
              </div>

              {/* Filters Row - Stack on mobile */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] w-full text-base bg-white"
                >
                  <option value="all">All Status</option>
                  <option value="Available">Available</option>
                  <option value="Pending">Pending</option>
                  <option value="Adopted">Adopted</option>
                  <option value="Medical Hold">Medical Hold</option>
                </select>

                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="px-4 py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] w-full text-base bg-white"
                >
                  <option value="all">All Types</option>
                  <option value="Dog">Dogs</option>
                  <option value="Cat">Cats</option>
                  <option value="Bird">Birds</option>
                  <option value="Other">Other</option>
                </select>

                <button 
                  onClick={() => {
                    setBulkExportType('all')
                    setShowBulkExportModal(true)
                  }}
                  className="flex items-center justify-center space-x-2 px-4 py-3 border border-[#E5E5E5] rounded-lg hover:bg-[#F6F6F6] transition-colors w-full min-h-[48px]"
                >
                  <Download className="h-4 w-4" />
                  <span className="font-['Roboto'] text-base">Export</span>
                </button>
              </div>
            </div>

            {/* Bulk Actions */}
            {selectedPets.length > 0 && (
              <div className="mt-4 p-4 bg-[#6D9886] bg-opacity-10 rounded-xl">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-3 sm:space-y-0">
                  <span className="text-sm font-semibold text-[#6D9886] font-['Roboto']">
                    {selectedPets.length} pet{selectedPets.length !== 1 ? "s" : ""} selected
                  </span>
                  <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                    <button
                      onClick={() => handleBulkAction("update-status")}
                      className="px-3 py-2 bg-[#6D9886] text-white rounded-lg text-sm hover:bg-[#5a8070] transition-colors flex-1 sm:flex-none"
                    >
                      Update Status
                    </button>
                    <button
                      onClick={() => handleBulkAction("export")}
                      className="px-3 py-2 bg-blue-500 text-white rounded-lg text-sm hover:bg-blue-600 transition-colors flex-1 sm:flex-none"
                    >
                      Export Selected
                    </button>
                    <button
                      onClick={() => handleBulkAction("delete")}
                      className="px-3 py-2 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600 transition-colors flex-1 sm:flex-none"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Results Summary */}
          <div className="mb-6">
            <p className="text-[#666666] font-['Roboto']">
              Showing {indexOfFirstPet + 1}-{Math.min(indexOfLastPet, filteredPets.length)} of {filteredPets.length}{" "}
              pets
            </p>
          </div>

          {/* Pet Table - Desktop View */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[#F6F6F6]">
                  <tr>
                    <th className="px-6 py-4 text-left">
                      <input
                        type="checkbox"
                        checked={selectedPets.length === currentPets.length && currentPets.length > 0}
                        onChange={handleSelectAll}
                        className="text-[#6D9886] focus:ring-[#6D9886] rounded"
                      />
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Pet</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                      Type & Breed
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                      Age & Gender
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                      Adoption Fee
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                      Medical
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]">
                  {currentPets.map((pet, index) => (
                    <tr
                      key={pet._id || pet.id}
                      className="hover:bg-[#FAFAFA] transition-colors animate-fade-in-up"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      <td className="px-6 py-4">
                        <input
                          type="checkbox"
                          checked={selectedPets.includes(pet._id || pet.id)}
                          onChange={() => handleSelectPet(pet._id || pet.id)}
                          className="text-[#6D9886] focus:ring-[#6D9886] rounded"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <Image
                            src={(pet.images && pet.images[0]) || pet.image || "/placeholder.svg"}
                            alt={pet.name}
                            width={48}
                            height={48}
                            className="rounded-full object-cover"
                          />
                          <div>
                            <p className="font-semibold text-[#1C1C1C] font-['Poppins']">{pet.name}</p>
                            <p className="text-sm text-[#666666] font-['Roboto']">ID: {pet._id || pet.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-[#333333] font-['Roboto']">{pet.type}</p>
                        <p className="text-sm text-[#666666] font-['Roboto']">{pet.breed}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-[#333333] font-['Roboto']">{pet.age} years</p>
                        <p className="text-sm text-[#666666] font-['Roboto']">{pet.gender}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(pet.status)}`}
                        >
                          {pet.status}
                        </span>
                        {pet.specialNeeds && (
                          <span className="block mt-1 text-xs text-[#FFB344] font-semibold">Special Needs</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-semibold text-[#6D9886] font-['Poppins']">LKR {pet.adoptionFee?.toLocaleString()}</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="max-w-xs">
                          <p className="text-sm text-[#333333] font-['Roboto']">
                            {pet.vaccinations ? `Vaccinations: ${pet.vaccinations}` : ''}
                            {pet.medicalConditions ? `\nConditions: ${pet.medicalConditions}` : ''}
                            {pet.medications ? `\nMedications: ${pet.medications}` : ''}
                            {pet.medicalInfo ? `\nNotes: ${pet.medicalInfo}` : ''}
                            {!pet.vaccinations && !pet.medicalConditions && !pet.medications && !pet.medicalInfo ? 'No medical info' : ''}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <button 
                            onClick={() => handleViewPet(pet)}
                            className="p-2 text-[#6D9886] hover:bg-[#6D9886] hover:bg-opacity-10 rounded-lg transition-colors"
                            title="View Details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={() => handleEditPet(pet)}
                            className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit Pet"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={() => handleDeletePet(pet)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Pet"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pet Cards - Mobile View */}
          <div className="md:hidden space-y-4">
            {currentPets.map((pet, index) => (
              <div
                key={pet._id || pet.id}
                className="bg-white rounded-2xl shadow-lg p-4 sm:p-5 animate-fade-in-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex items-start space-x-3 sm:space-x-4">
                  <input
                    type="checkbox"
                    checked={selectedPets.includes(pet._id || pet.id)}
                    onChange={() => handleSelectPet(pet._id || pet.id)}
                    className="text-[#6D9886] focus:ring-[#6D9886] rounded mt-1 transform scale-110"
                  />
                  <Image
                    src={(pet.images && pet.images[0]) || pet.image || "/placeholder.svg"}
                    alt={pet.name}
                    width={64}
                    height={64}
                    className="rounded-lg object-cover sm:w-16 sm:h-16 w-14 h-14"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between space-y-2 sm:space-y-0">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-[#1C1C1C] font-['Poppins'] text-base sm:text-lg truncate">{pet.name}</h3>
                        <p className="text-xs sm:text-sm text-[#666666] font-['Roboto'] truncate">ID: {pet._id || pet.id}</p>
                      </div>
                      <div className="flex items-center space-x-1 flex-shrink-0">
                        <button 
                          onClick={() => handleViewPet(pet)}
                          className="p-2 text-[#6D9886] hover:bg-[#6D9886] hover:bg-opacity-10 rounded-lg transition-colors touch-manipulation"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleEditPet(pet)}
                          className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors touch-manipulation"
                          title="Edit Pet"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleDeletePet(pet)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors touch-manipulation"
                          title="Delete Pet"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    
                    <div className="mt-3 grid grid-cols-1 xs:grid-cols-2 gap-2 sm:gap-3 text-sm">
                      <div className="flex justify-between xs:block">
                        <span className="text-[#666666] font-['Roboto']">Type:</span>
                        <span className="ml-1 text-[#333333] font-['Roboto'] font-medium">{pet.type}</span>
                      </div>
                      <div className="flex justify-between xs:block">
                        <span className="text-[#666666] font-['Roboto']">Age:</span>
                        <span className="ml-1 text-[#333333] font-['Roboto'] font-medium">{pet.age} years</span>
                      </div>
                      <div className="flex justify-between xs:block">
                        <span className="text-[#666666] font-['Roboto']">Breed:</span>
                        <span className="ml-1 text-[#333333] font-['Roboto'] font-medium truncate">{pet.breed}</span>
                      </div>
                      <div className="flex justify-between xs:block">
                        <span className="text-[#666666] font-['Roboto']">Gender:</span>
                        <span className="ml-1 text-[#333333] font-['Roboto'] font-medium">{pet.gender}</span>
                      </div>
                    </div>
                    
                    <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(pet.status)}`}
                        >
                          {pet.status}
                        </span>
                        {pet.specialNeeds && (
                          <span className="inline-flex px-2 py-1 bg-[#FFB344] bg-opacity-10 text-[#FFB344] rounded-full text-xs font-semibold">
                            Special Needs
                          </span>
                        )}
                      </div>
                      <p className="font-semibold text-[#6D9886] font-['Poppins'] text-base sm:text-lg">LKR {pet.adoptionFee?.toLocaleString()}</p>
                    </div>
                    
                    {(pet.medicalInfo || pet.vaccinations || pet.medicalConditions || pet.medications) && (
                      <div className="mt-3 p-3 bg-[#F6F6F6] rounded-lg">
                        <p className="text-xs sm:text-sm text-[#666666] font-['Roboto'] leading-relaxed">
                          <span className="font-semibold">Medical Info:</span>
                          {pet.vaccinations && <><br />Vaccinations: {pet.vaccinations}</>}
                          {pet.medicalConditions && <><br />Conditions: {pet.medicalConditions}</>}
                          {pet.medications && <><br />Medications: {pet.medications}</>}
                          {pet.medicalInfo && <><br />Notes: {pet.medicalInfo}</>}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="bg-white rounded-2xl shadow-lg p-4 mt-6">
              <div className="flex flex-col sm:flex-row items-center justify-between space-y-3 sm:space-y-0">
                <div className="text-sm text-[#666666] font-['Roboto']">
                  Page {currentPage} of {totalPages}
                </div>
                <div className="flex items-center space-x-2 flex-wrap justify-center">
                  <button
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1 border border-[#E5E5E5] rounded-lg hover:bg-[#F6F6F6] disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
                  >
                    Previous
                  </button>

                  {/* Page numbers - responsive */}
                  <div className="hidden sm:flex items-center space-x-2">
                    {[...Array(totalPages)].map((_, index) => (
                      <button
                        key={index + 1}
                        onClick={() => setCurrentPage(index + 1)}
                        className={`px-3 py-1 rounded-lg transition-colors text-sm ${
                          currentPage === index + 1
                            ? "bg-[#6D9886] text-white"
                            : "border border-[#E5E5E5] hover:bg-[#F6F6F6]"
                        }`}
                      >
                        {index + 1}
                      </button>
                    ))}
                  </div>
                  
                  {/* Mobile: show fewer page numbers */}
                  <div className="flex sm:hidden items-center space-x-2">
                    {[...Array(Math.min(totalPages, 3))].map((_, index) => {
                      const startPage = Math.max(1, currentPage - 1)
                      const pageNum = Math.min(startPage + index, totalPages)
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`px-3 py-1 rounded-lg transition-colors text-sm ${
                            currentPage === pageNum
                              ? "bg-[#6D9886] text-white"
                              : "border border-[#E5E5E5] hover:bg-[#F6F6F6]"
                          }`}
                        >
                          {pageNum}
                        </button>
                      )
                    })}
                  </div>

                  <button
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 border border-[#E5E5E5] rounded-lg hover:bg-[#F6F6F6] disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* Pet Form Modal */}
      <PetForm
        pet={editingPet}
        isOpen={showPetForm}
        onSave={handleSavePet}
        onCancel={() => {
          setShowPetForm(false)
          setEditingPet(null)
        }}
      />

      {/* Pet Details Modal */}
      <PetDetailsModal
        pet={viewingPet}
        isOpen={showPetDetails}
        onClose={() => {
          setShowPetDetails(false)
          setViewingPet(null)
        }}
        onEdit={handleEditPet}
        onDelete={handleDeletePet}
      />

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins']">Confirm Delete</h3>
              <button
                onClick={() => {
                  setShowDeleteConfirm(false)
                  setDeletingPet(null)
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <p className="text-[#666666] mb-6 font-['Roboto']">
              Are you sure you want to delete <strong>{deletingPet?.name}</strong>? This action cannot be undone.
            </p>
            
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => {
                  setShowDeleteConfirm(false)
                  setDeletingPet(null)
                }}
                className="px-4 py-2 border border-[#E5E5E5] text-[#666666] rounded-lg hover:bg-[#F6F6F6] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeletePet}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Status Update Modal */}
      {showStatusModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins']">Update Pet Status</h3>
              <button
                onClick={() => {
                  setShowStatusModal(false)
                  setNewStatus('')
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <p className="text-[#666666] mb-4 font-['Roboto']">
              Update status for <strong>{selectedPets.length}</strong> selected pet{selectedPets.length !== 1 ? 's' : ''}:
            </p>
            
            <div className="mb-6">
              <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">New Status</label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
              >
                <option value="">Select new status...</option>
                {petStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => {
                  setShowStatusModal(false)
                  setNewStatus('')
                }}
                className="px-4 py-2 border border-[#E5E5E5] text-[#666666] rounded-lg hover:bg-[#F6F6F6] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleStatusUpdate}
                disabled={!newStatus}
                className="px-4 py-2 bg-[#6D9886] text-white rounded-lg hover:bg-[#5a8070] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Update Status
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Export Format Modal */}
      {showBulkExportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins']">Export Pets</h3>
              <button
                onClick={() => {
                  setShowBulkExportModal(false)
                  setBulkExportType('selected')
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <p className="text-[#666666] mb-6 font-['Roboto']">
              {bulkExportType === 'selected' 
                ? `Export ${selectedPets.length} selected pet${selectedPets.length !== 1 ? 's' : ''}`
                : 'Export all pets (with current filters applied)'
              }
            </p>
            
            <div className="space-y-3 mb-6">
              <button
                onClick={async () => {
                  const petIds = bulkExportType === 'selected' ? selectedPets : []
                  await handleExport('excel', petIds)
                  setShowBulkExportModal(false)
                  setBulkExportType('selected')
                }}
                className="flex items-center justify-center space-x-3 w-full p-4 border-2 border-[#E5E5E5] rounded-lg hover:border-[#6D9886] hover:bg-[#6D9886] hover:bg-opacity-5 transition-colors"
              >
                <FileSpreadsheet className="h-6 w-6 text-green-600" />
                <div className="text-left">
                  <p className="font-semibold text-[#1C1C1C] font-['Poppins']">Excel (.xlsx)</p>
                  <p className="text-sm text-[#666666] font-['Roboto']">Best for data analysis and spreadsheets</p>
                </div>
              </button>
              
              <button
                onClick={async () => {
                  const petIds = bulkExportType === 'selected' ? selectedPets : []
                  await handleExport('pdf', petIds)
                  setShowBulkExportModal(false)
                  setBulkExportType('selected')
                }}
                className="flex items-center justify-center space-x-3 w-full p-4 border-2 border-[#E5E5E5] rounded-lg hover:border-[#6D9886] hover:bg-[#6D9886] hover:bg-opacity-5 transition-colors"
              >
                <FileText className="h-6 w-6 text-red-600" />
                <div className="text-left">
                  <p className="font-semibold text-[#1C1C1C] font-['Poppins']">PDF</p>
                  <p className="text-sm text-[#666666] font-['Roboto']">Best for printing and sharing reports</p>
                </div>
              </button>
            </div>
            
            <div className="flex justify-end">
              <button
                onClick={() => {
                  setShowBulkExportModal(false)
                  setBulkExportType('selected')
                }}
                className="px-4 py-2 border border-[#E5E5E5] text-[#666666] rounded-lg hover:bg-[#F6F6F6] transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
