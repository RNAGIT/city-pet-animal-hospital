"use client"
import { useState, useEffect } from "react"
import { SessionProvider } from "next-auth/react"
import { useSession, signOut } from "next-auth/react"
import Link from "next/link"
import Image from "next/image"
import AdminProtected from "@/components/AdminProtected"
import {
  Heart,
  Users,
  Calendar,
  Search,
  Filter,
  Download,
  Activity,
  DollarSign,
  Menu,
  X,
  LogOut,
  Settings,
  BarChart3,
  Eye,
  Edit,
  Trash2,
  Plus,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Phone,
  Mail,
  PawPrint,
  FileText,
} from "lucide-react"

export default function RecordsManagement() {
  return (
    <SessionProvider>
      <AdminProtected>
        <RecordsManagementContent />
      </AdminProtected>
    </SessionProvider>
  )
}

function RecordsManagementContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeTab, setActiveTab] = useState("medical")
  const [searchTerm, setSearchTerm] = useState("")
  const [dateFilter, setDateFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [adoptionApplications, setAdoptionApplications] = useState([])
  const [medicalRecords, setMedicalRecords] = useState([])
  const [medicalHistory, setMedicalHistory] = useState([])
  const [selectedPetForHistory, setSelectedPetForHistory] = useState(null)
  const [loading, setLoading] = useState(false)
  const [selectedApplication, setSelectedApplication] = useState(null)
  const [selectedMedicalRecord, setSelectedMedicalRecord] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [showMedicalModal, setShowMedicalModal] = useState(false)
  const [showHistoryModal, setShowHistoryModal] = useState(false)
  const [modalMode, setModalMode] = useState('view') // 'view' or 'update'
  const [medicalModalMode, setMedicalModalMode] = useState('view') // 'view', 'update', or 'delete'
  const [updating, setUpdating] = useState(false)
  const [medicalFormData, setMedicalFormData] = useState({
    vaccinations: '',
    medicalConditions: '',
    medications: '',
    lastVetVisit: '',
    veterinarian: '',
    medicalInfo: ''
  })
  const { data: session } = useSession()

  // Reset filters when switching tabs
  const handleTabChange = (tabId) => {
    setActiveTab(tabId)
    setSearchTerm("")
    setDateFilter("all")
    setStatusFilter("all")
    setTypeFilter("all")
  }

  // Load adoption applications from API
  const loadAdoptionApplications = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/adoption-applications-simple?limit=100')
      const result = await response.json()
      
      if (result.success) {
        setAdoptionApplications(result.data)
      } else {
        console.error('Failed to load adoption applications:', result.error)
      }
    } catch (error) {
      console.error('Error loading adoption applications:', error)
    } finally {
      setLoading(false)
    }
  }

  // Load medical records from pets
  const loadMedicalRecords = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/pets?adminOnly=true')
      const result = await response.json()
      
      if (result.success) {
        // Transform pets data into medical records format
        const records = result.data
          .filter(pet => pet.medicalInfo || pet.vaccinations || pet.medicalConditions || pet.medications)
          .map(pet => ({
            id: pet._id,
            petName: pet.name,
            petId: pet._id,
            type: pet.type,
            breed: pet.breed,
            age: pet.age,
            gender: pet.gender,
            status: pet.status,
            vaccinations: pet.vaccinations || '',
            medicalConditions: pet.medicalConditions || '',
            medications: pet.medications || '',
            lastVetVisit: pet.lastVetVisit || '',
            veterinarian: pet.veterinarian || '',
            medicalInfo: pet.medicalInfo || '',
            createdAt: pet.createdAt,
            updatedAt: pet.updatedAt,
            medicalHistoryCount: 0 // Will be updated below
          }))
        
        // Fetch medical history count for each pet
        const recordsWithHistory = await Promise.all(
          records.map(async (record) => {
            try {
              const historyResponse = await fetch(`/api/medical-history?petId=${record.petId}&limit=1`)
              const historyResult = await historyResponse.json()
              return {
                ...record,
                medicalHistoryCount: historyResult.stats?.totalRecords || 0
              }
            } catch (error) {
              console.error(`Error fetching history for pet ${record.petName}:`, error)
              return record
            }
          })
        )
        
        setMedicalRecords(recordsWithHistory)
      } else {
        console.error('Failed to load medical records:', result.error)
      }
    } catch (error) {
      console.error('Error loading medical records:', error)
    } finally {
      setLoading(false)
    }
  }

  // Load medical history for a specific pet
  const loadMedicalHistory = async (petId, petName) => {
    try {
      setLoading(true)
      setSelectedPetForHistory({ id: petId, name: petName })
      
      const response = await fetch(`/api/medical-history?petId=${petId}&limit=100`)
      const result = await response.json()
      
      if (result.success) {
        setMedicalHistory(result.data)
        setShowHistoryModal(true)
      } else {
        console.error('Failed to load medical history:', result.error)
      }
    } catch (error) {
      console.error('Error loading medical history:', error)
    } finally {
      setLoading(false)
    }
  }

  // Load data when tab changes
  useEffect(() => {
    if (activeTab === "adoption") {
      loadAdoptionApplications()
    } else if (activeTab === "medical") {
      loadMedicalRecords()
    }
  }, [activeTab])

  // Update application status
  const updateApplicationStatus = async (applicationId, newStatus) => {
    try {
      setUpdating(true)
      const response = await fetch(`/api/adoption-applications-simple/${applicationId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      })

      const result = await response.json()
      
      if (result.success) {
        // Refresh the applications list
        await loadAdoptionApplications()
        if (selectedApplication && selectedApplication._id === applicationId) {
          setSelectedApplication(result.data)
        }
      } else {
        console.error('Failed to update application:', result.error)
        alert('Failed to update application status')
      }
    } catch (error) {
      console.error('Error updating application:', error)
      alert('Error updating application status')
    } finally {
      setUpdating(false)
    }
  }

  // Delete application
  const deleteApplication = async (applicationId) => {
    if (!confirm('Are you sure you want to delete this application? This action cannot be undone.')) {
      return
    }

    try {
      setUpdating(true)
      const response = await fetch(`/api/adoption-applications-simple/${applicationId}`, {
        method: 'DELETE'
      })

      const result = await response.json()
      
      if (result.success) {
        // Refresh the applications list
        await loadAdoptionApplications()
        // Close modal if the deleted application was selected
        if (selectedApplication && selectedApplication._id === applicationId) {
          setShowModal(false)
          setSelectedApplication(null)
        }
        alert('Application deleted successfully')
      } else {
        console.error('Failed to delete application:', result.error)
        alert('Failed to delete application')
      }
    } catch (error) {
      console.error('Error deleting application:', error)
      alert('Error deleting application')
    } finally {
      setUpdating(false)
    }
  }

  // Medical Record CRUD Functions
  const handleViewMedicalRecord = (record) => {
    setSelectedMedicalRecord(record)
    setMedicalModalMode('view')
    setShowMedicalModal(true)
  }

  const handleEditMedicalRecord = (record) => {
    setSelectedMedicalRecord(record)
    setMedicalFormData({
      vaccinations: record.vaccinations || '',
      medicalConditions: record.medicalConditions || '',
      medications: record.medications || '',
      lastVetVisit: record.lastVetVisit || '',
      veterinarian: record.veterinarian || '',
      medicalInfo: record.medicalInfo || ''
    })
    setMedicalModalMode('update')
    setShowMedicalModal(true)
  }

  const handleDeleteMedicalRecord = (record) => {
    setSelectedMedicalRecord(record)
    setMedicalModalMode('delete')
    setShowMedicalModal(true)
  }

  const updateMedicalRecord = async () => {
    if (!selectedMedicalRecord) return

    try {
      setUpdating(true)
      console.log('Updating medical record for pet:', selectedMedicalRecord.petId)
      console.log('Medical form data:', medicalFormData)
      
      const response = await fetch(`/api/pets/${selectedMedicalRecord.petId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(medicalFormData)
      })

      const result = await response.json()
      console.log('Update response:', result)
      
      if (result.success) {
        // Refresh the medical records list
        await loadMedicalRecords()
        setShowMedicalModal(false)
        setSelectedMedicalRecord(null)
        alert('Medical record updated successfully')
      } else {
        console.error('Failed to update medical record:', result.error)
        console.error('Validation details:', result.details)
        alert(`Failed to update medical record: ${result.error}${result.details ? '\nDetails: ' + result.details.join(', ') : ''}`)
      }
    } catch (error) {
      console.error('Error updating medical record:', error)
      alert('Error updating medical record: ' + error.message)
    } finally {
      setUpdating(false)
    }
  }

  const deleteMedicalRecord = async () => {
    if (!selectedMedicalRecord) return

    try {
      setUpdating(true)
      const response = await fetch(`/api/pets/${selectedMedicalRecord.petId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          vaccinations: '',
          medicalConditions: '',
          medications: '',
          lastVetVisit: '',
          veterinarian: '',
          medicalInfo: ''
        })
      })

      const result = await response.json()
      
      if (result.success) {
        // Refresh the medical records list
        await loadMedicalRecords()
        setShowMedicalModal(false)
        setSelectedMedicalRecord(null)
        alert('Medical record deleted successfully')
      } else {
        console.error('Failed to delete medical record:', result.error)
        alert('Failed to delete medical record')
      }
    } catch (error) {
      console.error('Error deleting medical record:', error)
      alert('Error deleting medical record')
    } finally {
      setUpdating(false)
    }
  }


  const adoptionRecords = [
    {
      id: 1,
      petName: "Charlie",
      adopter: "Sarah Johnson",
      applicationDate: "2024-01-15",
      approvalDate: "2024-01-20",
      adoptionDate: "2024-01-25",
      status: "Completed",
      fee: 250,
      followUpDate: "2024-02-25",
    },
    {
      id: 2,
      petName: "Milo",
      adopter: "Mike Chen",
      applicationDate: "2024-02-01",
      approvalDate: "2024-02-05",
      adoptionDate: null,
      status: "Approved",
      fee: 200,
      followUpDate: null,
    },
  ]


  const getCurrentRecords = () => {
    switch (activeTab) {
      case "medical":
        return medicalRecords
      case "adoption":
        return adoptionApplications
      default:
        return []
    }
  }

  // Filter adoption applications by search term
  const filteredAdoptionApplications = adoptionApplications.filter(app => 
    app.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    app.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    app.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (app.pet && app.pet[0]?.name.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  // Filter medical records by search term, date, status, and type
  const getFilteredMedicalRecords = () => {
    let filtered = medicalRecords

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(record => 
        record.petName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.breed?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.vaccinations?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.medicalConditions?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.medications?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.veterinarian?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.medicalInfo?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(record => record.status === statusFilter)
    }

    // Apply type filter
    if (typeFilter !== 'all') {
      filtered = filtered.filter(record => record.type?.toLowerCase() === typeFilter.toLowerCase())
    }

    // Apply date filter
    if (dateFilter !== 'all') {
      const now = new Date()
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      
      filtered = filtered.filter(record => {
        const recordDate = new Date(record.updatedAt || record.createdAt)
        
        switch (dateFilter) {
          case 'today':
            return recordDate >= today
          case 'week':
            const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
            return recordDate >= weekAgo
          case 'month':
            const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
            return recordDate >= monthAgo
          case 'year':
            const yearAgo = new Date(today.getTime() - 365 * 24 * 60 * 60 * 1000)
            return recordDate >= yearAgo
          default:
            return true
        }
      })
    }

    return filtered
  }

  const filteredMedicalRecords = getFilteredMedicalRecords()

  const getStatusColor = (status) => {
    switch (status) {
      case "Completed":
      case "adopted":
        return "bg-purple-100 text-purple-800"
      case "Scheduled":
        return "bg-blue-100 text-blue-800"
      case "Approved":
      case "approved":
        return "bg-green-100 text-green-800"
      case "Pending":
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "under_review":
        return "bg-blue-100 text-blue-800"
      case "rejected":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4" />
      case 'under_review':
        return <Eye className="h-4 w-4" />
      case 'approved':
        return <CheckCircle className="h-4 w-4" />
      case 'rejected':
        return <XCircle className="h-4 w-4" />
      case 'adopted':
        return <Heart className="h-4 w-4" />
      default:
        return <AlertCircle className="h-4 w-4" />
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return "N/A"
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const sidebarItems = [
    { name: "Dashboard", href: "/admin/dashboard", icon: BarChart3 },
    { name: "Pet Management", href: "/admin/pets", icon: Heart },
    { name: "Pet Owner Records", href: "/admin/owner-pets", icon: PawPrint },
    { name: "Adoption Records", href: "/admin/adoption-records", icon: FileText },
    { name: "Appointments", href: "/admin/appointments", icon: Calendar },
    { name: "Records", href: "/admin/records", icon: Activity, active: true },
    { name: "Donations", href: "/admin/donations", icon: DollarSign },
    { name: "Users & Staff", href: "/admin/users", icon: Users },
    { name: "Settings", href: "/admin/settings", icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex">
      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 flex flex-col min-h-screen`}
      >
        <div className="flex items-center justify-between h-16 px-4 sm:px-6 border-b flex-shrink-0">
          <Link href="/" className="flex items-center space-x-2 min-w-0">
            <Heart className="h-6 w-6 sm:h-8 sm:w-8 text-[#6D9886] flex-shrink-0" />
            <span className="text-lg sm:text-xl font-bold text-[#1C1C1C] font-['Poppins'] truncate">City Pet Admin</span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-[#666666] hover:text-[#6D9886] flex-shrink-0">
            <X className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>
        </div>

        <nav className="flex flex-col flex-1 overflow-hidden">
          <div className="px-4 sm:px-6 py-4 sm:py-6 flex-shrink-0">
            <div className="flex items-center space-x-3 p-2 sm:p-3 bg-gradient-to-r from-green-100 to-green-50 rounded-xl sm:rounded-2xl">
              <div className="relative flex-shrink-0">
                <Image
                  src="/placeholder.svg?height=40&width=40"
                  alt="Admin Avatar"
                  width={32}
                  height={32}
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-full ring-2 ring-green-300 shadow-lg"
                />
                <div className="absolute -bottom-0.5 -right-0.5 sm:-bottom-1 sm:-right-1 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-green-500 border-2 border-white rounded-full"></div>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm font-semibold text-[#1C1C1C] font-['Poppins'] truncate">{session?.user?.name || "Admin"}</p>
                <p className="text-xs text-[#666666] font-['Roboto'] truncate flex items-center">
                  <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-[#6D9886] rounded-full mr-1.5 sm:mr-2 flex-shrink-0"></span>
                  <span className="truncate capitalize">
                    {session?.user?.role === "superAdmin" ? "Super Administrator" : "Administrator"}
                  </span>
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
      <div className="flex-1 lg:ml-0">
        {/* Top Bar */}
        <header className="bg-white shadow-sm border-b h-16 flex items-center justify-between px-4 sm:px-6">
          <div className="flex items-center space-x-3 sm:space-x-4 flex-1 min-w-0">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-[#666666] hover:text-[#6D9886] flex-shrink-0">
              <Menu className="h-6 w-6" />
            </button>
            <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-[#1C1C1C] font-['Poppins'] truncate">Records Management</h1>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-4 flex-shrink-0">
            
          
            
          </div>
        </header>

        {/* Records Content */}
        <main className="p-3 sm:p-4 lg:p-6">
          {/* Tab Navigation */}
          <div className="bg-white rounded-xl lg:rounded-2xl shadow-lg mb-4 sm:mb-6">
            <div className="border-b border-[#E5E5E5]">
              <nav className="flex space-x-4 sm:space-x-6 lg:space-x-8 px-3 sm:px-4 lg:px-6 overflow-x-auto">
                {[
                  { id: "medical", name: "Medical Records", icon: Activity },
                  { id: "adoption", name: "Adoption Records", icon: Heart },
                ].map((tab) => {
                  const IconComponent = tab.icon
                  return (
                    <button
                      key={tab.id}
                      onClick={() => handleTabChange(tab.id)}
                      className={`flex items-center space-x-2 py-3 sm:py-4 border-b-2 font-semibold transition-colors whitespace-nowrap ${
                        activeTab === tab.id
                          ? "border-[#6D9886] text-[#6D9886]"
                          : "border-transparent text-[#666666] hover:text-[#6D9886]"
                      }`}
                    >
                      <IconComponent className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                      <span className="font-['Roboto'] text-sm sm:text-base">{tab.name}</span>
                    </button>
                  )
                })}
              </nav>
            </div>

            {/* Statistics Summary for Medical Records */}
            {activeTab === "medical" && (
              <div className="p-3 sm:p-4 lg:p-6 border-b border-[#E5E5E5]">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                  <div className="text-center">
                    <div className="text-lg sm:text-xl lg:text-2xl font-bold text-[#6D9886] font-['Poppins']">
                      {medicalRecords.length}
                    </div>
                    <div className="text-xs sm:text-sm text-[#666666] font-['Roboto']">Total Records</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg sm:text-xl lg:text-2xl font-bold text-green-600 font-['Poppins']">
                      {medicalRecords.filter(record => record.status === 'available').length}
                    </div>
                    <div className="text-xs sm:text-sm text-[#666666] font-['Roboto']">Available</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg sm:text-xl lg:text-2xl font-bold text-purple-600 font-['Poppins']">
                      {medicalRecords.filter(record => record.status === 'adopted').length}
                    </div>
                    <div className="text-xs sm:text-sm text-[#666666] font-['Roboto']">Adopted</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg sm:text-xl lg:text-2xl font-bold text-blue-600 font-['Poppins']">
                      {medicalRecords.filter(record => record.type === 'dog').length}
                    </div>
                    <div className="text-xs sm:text-sm text-[#666666] font-['Roboto']">Dogs</div>
                  </div>
                  <div className="text-center col-span-2 sm:col-span-1">
                    <div className="text-lg sm:text-xl lg:text-2xl font-bold text-orange-600 font-['Poppins']">
                      {medicalRecords.filter(record => record.type === 'cat').length}
                    </div>
                    <div className="text-xs sm:text-sm text-[#666666] font-['Roboto']">Cats</div>
                  </div>
                </div>
              </div>
            )}

            {/* Statistics Summary for Adoption Records */}
            {activeTab === "adoption" && (
              <div className="p-3 sm:p-4 lg:p-6 border-b border-[#E5E5E5]">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                  <div className="text-center">
                    <div className="text-lg sm:text-xl lg:text-2xl font-bold text-[#6D9886] font-['Poppins']">
                      {adoptionApplications.length}
                    </div>
                    <div className="text-xs sm:text-sm text-[#666666] font-['Roboto']">Total Applications</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg sm:text-xl lg:text-2xl font-bold text-yellow-600 font-['Poppins']">
                      {adoptionApplications.filter(app => app.status === 'pending').length}
                    </div>
                    <div className="text-xs sm:text-sm text-[#666666] font-['Roboto']">Pending</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg sm:text-xl lg:text-2xl font-bold text-blue-600 font-['Poppins']">
                      {adoptionApplications.filter(app => app.status === 'under_review').length}
                    </div>
                    <div className="text-xs sm:text-sm text-[#666666] font-['Roboto']">Under Review</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg sm:text-xl lg:text-2xl font-bold text-green-600 font-['Poppins']">
                      {adoptionApplications.filter(app => app.status === 'approved').length}
                    </div>
                    <div className="text-xs sm:text-sm text-[#666666] font-['Roboto']">Approved</div>
                  </div>
                  <div className="text-center col-span-2 sm:col-span-1">
                    <div className="text-lg sm:text-xl lg:text-2xl font-bold text-purple-600 font-['Poppins']">
                      {adoptionApplications.filter(app => app.status === 'adopted').length}
                    </div>
                    <div className="text-xs sm:text-sm text-[#666666] font-['Roboto']">Adopted</div>
                  </div>
                </div>
              </div>
            )}

            {/* Filters */}
            <div className="p-3 sm:p-4 lg:p-6">
              <div className="flex flex-col space-y-3 sm:space-y-4">
                {/* Search bar - full width on mobile */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#666666]" />
                  <input
                    type="text"
                    placeholder="Search records..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 sm:py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] w-full text-sm sm:text-base"
                  />
                </div>
                
                {/* Filter buttons - stack on mobile */}
                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                  <select
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="px-3 sm:px-4 py-2 sm:py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-sm sm:text-base"
                  >
                    <option value="all">All Time</option>
                    <option value="today">Today</option>
                    <option value="week">This Week</option>
                    <option value="month">This Month</option>
                    <option value="year">This Year</option>
                  </select>
                  
                  {/* Medical Records specific filters */}
                  {activeTab === "medical" && (
                    <>
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-3 sm:px-4 py-2 sm:py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-sm sm:text-base"
                      >
                        <option value="all">All Status</option>
                        <option value="available">Available</option>
                        <option value="adopted">Adopted</option>
                        <option value="pending">Pending</option>
                        <option value="inactive">Inactive</option>
                      </select>
                      
                      <select
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                        className="px-3 sm:px-4 py-2 sm:py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-sm sm:text-base"
                      >
                        <option value="all">All Types</option>
                        <option value="dog">Dog</option>
                        <option value="cat">Cat</option>
                        <option value="bird">Bird</option>
                        <option value="rabbit">Rabbit</option>
                        <option value="other">Other</option>
                      </select>
                    </>
                  )}
                  
                  <button 
                    onClick={() => {
                      setSearchTerm("")
                      setDateFilter("all")
                      setStatusFilter("all")
                      setTypeFilter("all")
                    }}
                    className="flex items-center justify-center space-x-2 px-3 sm:px-4 py-2 sm:py-3 border border-[#E5E5E5] rounded-lg hover:bg-[#F6F6F6] transition-colors text-sm sm:text-base"
                  >
                    <Filter className="h-4 w-4" />
                    <span className="font-['Roboto']">Clear Filters</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Results Counter */}
          <div className="mb-4 px-1">
            <p className="text-sm text-[#666666] font-['Roboto']">
              {activeTab === "medical" 
                ? `Showing ${filteredMedicalRecords.length} of ${medicalRecords.length} medical records`
                : `Showing ${filteredAdoptionApplications.length} of ${adoptionApplications.length} adoption applications`
              }
            </p>
          </div>

          {/* Records Table */}
          <div className="bg-white rounded-xl lg:rounded-2xl shadow-lg overflow-hidden">
            {/* Desktop Table View - Hidden on mobile */}
            <div className="hidden md:block">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-[#F6F6F6]">
                    <tr>
                      {activeTab === "medical" && (
                        <>
                          <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs lg:text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                            Pet Information
                          </th>
                          <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs lg:text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                            Vaccinations
                          </th>
                          <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs lg:text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                            Medical Conditions
                          </th>
                          <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs lg:text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                            Last Vet Visit
                          </th>
                          <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs lg:text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                            Veterinarian
                          </th>
                          <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs lg:text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                            Actions
                          </th>
                        </>
                      )}
                      {activeTab === "adoption" && (
                        <>
                          <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs lg:text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                            Pet & Adopter
                          </th>
                          <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs lg:text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                            Application Date
                          </th>
                          <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs lg:text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                            Adoption Date
                          </th>
                          <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs lg:text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                            Fee
                          </th>
                          <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs lg:text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                            Status
                          </th>
                          <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs lg:text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                            Actions
                          </th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E5]">
                    {loading ? (
                      <tr>
                        <td colSpan={activeTab === "medical" ? "6" : "6"} className="px-4 lg:px-6 py-8 lg:py-12 text-center">
                          <div className="flex flex-col items-center space-y-4">
                            <div className="animate-spin rounded-full h-6 lg:h-8 w-6 lg:w-8 border-b-2 border-[#6D9886]"></div>
                            <p className="text-[#666666] font-['Roboto'] text-sm lg:text-base">
                              {activeTab === "medical" ? "Loading medical records..." : "Loading adoption applications..."}
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (activeTab === "medical" && filteredMedicalRecords.length === 0) ? (
                      <tr>
                        <td colSpan="6" className="px-4 lg:px-6 py-8 lg:py-12 text-center">
                          <div className="flex flex-col items-center space-y-4">
                            <Activity className="h-8 lg:h-12 w-8 lg:w-12 text-[#E5E5E5]" />
                            <div>
                              <h3 className="text-base lg:text-lg font-semibold text-[#1C1C1C] font-['Poppins']">No medical records yet</h3>
                              <p className="text-[#666666] font-['Roboto'] mt-1 text-sm lg:text-base">Medical records will appear here when pets are added with medical information.</p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ) : (activeTab === "adoption" && adoptionApplications.length === 0) ? (
                      <tr>
                        <td colSpan="6" className="px-4 lg:px-6 py-8 lg:py-12 text-center">
                          <div className="flex flex-col items-center space-y-4">
                            <Heart className="h-8 lg:h-12 w-8 lg:w-12 text-[#E5E5E5]" />
                            <div>
                              <h3 className="text-base lg:text-lg font-semibold text-[#1C1C1C] font-['Poppins']">No adoption applications yet</h3>
                              <p className="text-[#666666] font-['Roboto'] mt-1 text-sm lg:text-base">Applications will appear here once users submit them.</p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ) : (activeTab === "adoption" 
                      ? (searchTerm ? filteredAdoptionApplications : adoptionApplications)
                      : activeTab === "medical" 
                        ? filteredMedicalRecords
                        : getCurrentRecords()
                    ).map((record, index) => (
                    <tr
                      key={record.id || record._id}
                      className="hover:bg-[#FAFAFA] transition-colors animate-fade-in-up"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                        {activeTab === "medical" && (
                          <>
                            <td className="px-4 lg:px-6 py-3 lg:py-4">
                              <div>
                                <p className="font-semibold text-[#1C1C1C] font-['Poppins'] text-sm lg:text-base">{record.petName}</p>
                                <p className="text-xs lg:text-sm text-[#666666] font-['Roboto']">{record.type} • {record.breed}</p>
                                <p className="text-xs lg:text-sm text-[#666666] font-['Roboto']">{record.age} years • {record.gender}</p>
                                <span
                                  className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold mt-1 ${getStatusColor(record.status)}`}
                                >
                                  {record.status}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 lg:px-6 py-3 lg:py-4">
                              <div className="max-w-xs">
                                <span className="text-[#333333] font-['Roboto'] text-xs lg:text-sm">
                                  {record.vaccinations || 'No vaccinations recorded'}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 lg:px-6 py-3 lg:py-4">
                              <div className="max-w-xs">
                                <span className="text-[#333333] font-['Roboto'] text-xs lg:text-sm">
                                  {record.medicalConditions || 'No conditions recorded'}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 lg:px-6 py-3 lg:py-4">
                              <span className="text-[#333333] font-['Roboto'] text-xs lg:text-sm">
                                {record.lastVetVisit ? new Date(record.lastVetVisit).toLocaleDateString() : 'Not recorded'}
                              </span>
                            </td>
                            <td className="px-4 lg:px-6 py-3 lg:py-4">
                              <span className="text-[#333333] font-['Roboto'] text-xs lg:text-sm">
                                {record.veterinarian || 'Not specified'}
                              </span>
                            </td>
                            <td className="px-4 lg:px-6 py-3 lg:py-4">
                              <div className="flex items-center space-x-1 lg:space-x-2">
                                <button 
                                  onClick={() => handleViewMedicalRecord(record)}
                                  className="p-1.5 lg:p-2 text-[#6D9886] hover:bg-[#6D9886] hover:bg-opacity-10 rounded-lg transition-colors"
                                  title="View Medical Record"
                                >
                                  <Eye className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                                </button>
                                <button 
                                  onClick={() => loadMedicalHistory(record.petId, record.petName)}
                                  className="p-1.5 lg:p-2 text-green-500 hover:bg-green-50 rounded-lg transition-colors"
                                  title="View Medical History"
                                >
                                  <Activity className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                                </button>
                                <button 
                                  onClick={() => handleEditMedicalRecord(record)}
                                  className="p-1.5 lg:p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                                  title="Edit Medical Record"
                                >
                                  <Edit className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                                </button>
                                <button 
                                  onClick={() => handleDeleteMedicalRecord(record)}
                                  className="p-1.5 lg:p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                  title="Delete Medical Record"
                                >
                                  <Trash2 className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                                </button>
                              </div>
                            </td>
                          </>
                        )}
                        {activeTab === "adoption" && (
                          <>
                            <td className="px-4 lg:px-6 py-3 lg:py-4">
                              <div>
                                <p className="font-semibold text-[#1C1C1C] font-['Poppins'] text-sm lg:text-base">
                                  {record.pet && record.pet[0] ? record.pet[0].name : 'Unknown Pet'}
                                </p>
                                <p className="text-xs lg:text-sm text-[#666666] font-['Roboto']">
                                  {record.firstName} {record.lastName}
                                </p>
                                <div className="flex items-center space-x-2 mt-1">
                                  <Mail className="h-3 w-3 text-[#999999]" />
                                  <span className="text-xs text-[#999999] truncate">{record.email}</span>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 lg:px-6 py-3 lg:py-4">
                              <span className="text-[#333333] font-['Roboto'] text-xs lg:text-sm">{formatDate(record.submittedAt)}</span>
                            </td>
                            <td className="px-4 lg:px-6 py-3 lg:py-4">
                              <span className="text-[#333333] font-['Roboto'] text-xs lg:text-sm">
                                {record.status === 'adopted' && record.statusUpdatedAt ? formatDate(record.statusUpdatedAt) : "Pending"}
                              </span>
                            </td>
                            <td className="px-4 lg:px-6 py-3 lg:py-4">
                              <span className="font-semibold text-[#6D9886] font-['Poppins'] text-xs lg:text-sm">
                                LKR {record.pet && record.pet[0] ? record.pet[0].adoptionFee?.toLocaleString() : 'N/A'}
                              </span>
                            </td>
                            <td className="px-4 lg:px-6 py-3 lg:py-4">
                              <span
                                className={`inline-flex items-center space-x-1 px-2 lg:px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(record.status)}`}
                              >
                                {getStatusIcon(record.status)}
                                <span className="capitalize">{record.status.replace('_', ' ')}</span>
                              </span>
                            </td>
                            <td className="px-4 lg:px-6 py-3 lg:py-4">
                              <div className="flex items-center space-x-1 lg:space-x-2">
                                {/* View Button */}
                                <button 
                                  onClick={() => {
                                    setSelectedApplication(record)
                                    setModalMode('view')
                                    setShowModal(true)
                                  }}
                                  className="p-1.5 lg:p-2 text-[#6D9886] hover:bg-[#6D9886] hover:bg-opacity-10 rounded-lg transition-colors"
                                  title="View Details"
                                >
                                  <Eye className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                                </button>
                                
                                {/* Update Button - Opens modal for status management */}
                                <button 
                                  onClick={() => {
                                    setSelectedApplication(record)
                                    setModalMode('update')
                                    setShowModal(true)
                                  }}
                                  disabled={updating}
                                  className="p-1.5 lg:p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
                                  title="Update Status"
                                >
                                  <Edit className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                                </button>
                                
                                {/* Delete Button */}
                                <button 
                                  onClick={() => deleteApplication(record._id)}
                                  disabled={updating}
                                  className="p-1.5 lg:p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                                  title="Delete Application"
                                >
                                  <Trash2 className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                                </button>
                              </div>
                            </td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            
            {/* Mobile Card View - Visible only on mobile */}
            <div className="md:hidden">
              {loading ? (
                <div className="p-6 text-center">
                  <div className="flex flex-col items-center space-y-4">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#6D9886]"></div>
                    <p className="text-[#666666] font-['Roboto']">
                      {activeTab === "medical" ? "Loading medical records..." : "Loading adoption applications..."}
                    </p>
                  </div>
                </div>
              ) : (activeTab === "medical" && filteredMedicalRecords.length === 0) ? (
                <div className="p-6 text-center">
                  <div className="flex flex-col items-center space-y-4">
                    <Activity className="h-12 w-12 text-[#E5E5E5]" />
                    <div>
                      <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins']">No medical records yet</h3>
                      <p className="text-[#666666] font-['Roboto'] mt-1">Medical records will appear here when pets are added with medical information.</p>
                    </div>
                  </div>
                </div>
              ) : (activeTab === "adoption" && adoptionApplications.length === 0) ? (
                <div className="p-6 text-center">
                  <div className="flex flex-col items-center space-y-4">
                    <Heart className="h-12 w-12 text-[#E5E5E5]" />
                    <div>
                      <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins']">No adoption applications yet</h3>
                      <p className="text-[#666666] font-['Roboto'] mt-1">Applications will appear here once users submit them.</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-3 space-y-3">
                  {(activeTab === "adoption" 
                    ? (searchTerm ? filteredAdoptionApplications : adoptionApplications)
                    : activeTab === "medical" 
                      ? filteredMedicalRecords
                      : getCurrentRecords()
                  ).map((record, index) => (
                    <div key={record.id || record._id} className="bg-white border border-[#E5E5E5] rounded-xl p-4 space-y-3 shadow-sm">
                      {activeTab === "medical" && (
                        <>
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h3 className="font-semibold text-[#1C1C1C] font-['Poppins']">{record.petName}</h3>
                              <p className="text-sm text-[#666666] font-['Roboto']">{record.type} • {record.breed}</p>
                              <p className="text-sm text-[#666666] font-['Roboto']">{record.age} years • {record.gender}</p>
                            </div>
                            <span
                              className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(record.status)}`}
                            >
                              {record.status}
                            </span>
                          </div>
                          <div className="space-y-3 text-sm">
                            <div>
                              <span className="text-[#666666] font-['Roboto']">Vaccinations:</span>
                              <p className="font-medium text-[#333333] mt-1">{record.vaccinations || 'No vaccinations recorded'}</p>
                            </div>
                            <div>
                              <span className="text-[#666666] font-['Roboto']">Medical Conditions:</span>
                              <p className="font-medium text-[#333333] mt-1">{record.medicalConditions || 'No conditions recorded'}</p>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <span className="text-[#666666] font-['Roboto']">Last Vet Visit:</span>
                                <p className="font-medium text-[#333333]">{record.lastVetVisit ? new Date(record.lastVetVisit).toLocaleDateString() : 'Not recorded'}</p>
                              </div>
                              <div>
                                <span className="text-[#666666] font-['Roboto']">Veterinarian:</span>
                                <p className="font-medium text-[#333333]">{record.veterinarian || 'Not specified'}</p>
                              </div>
                            </div>
                            {record.medications && (
                              <div>
                                <span className="text-[#666666] font-['Roboto']">Medications:</span>
                                <p className="font-medium text-[#333333] mt-1">{record.medications}</p>
                              </div>
                            )}
                            {record.medicalInfo && (
                              <div>
                                <span className="text-[#666666] font-['Roboto']">Additional Notes:</span>
                                <p className="font-medium text-[#333333] mt-1">{record.medicalInfo}</p>
                              </div>
                            )}
                          </div>
                          <div className="flex items-center justify-end space-x-2 pt-2 border-t border-[#E5E5E5]">
                            <button 
                              onClick={() => handleViewMedicalRecord(record)}
                              className="p-2 text-[#6D9886] hover:bg-[#6D9886] hover:bg-opacity-10 rounded-lg transition-colors"
                              title="View Medical Record"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => handleEditMedicalRecord(record)}
                              className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Edit Medical Record"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteMedicalRecord(record)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete Medical Record"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </>
                      )}
                      {activeTab === "adoption" && (
                        <>
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h3 className="font-semibold text-[#1C1C1C] font-['Poppins']">
                                {record.pet && record.pet[0] ? record.pet[0].name : 'Unknown Pet'}
                              </h3>
                              <p className="text-sm text-[#666666] font-['Roboto']">
                                {record.firstName} {record.lastName}
                              </p>
                              <div className="flex items-center space-x-2 mt-1">
                                <Mail className="h-3 w-3 text-[#999999]" />
                                <span className="text-xs text-[#999999] truncate">{record.email}</span>
                              </div>
                            </div>
                            <span
                              className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(record.status)}`}
                            >
                              {getStatusIcon(record.status)}
                              <span className="capitalize">{record.status.replace('_', ' ')}</span>
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>
                              <span className="text-[#666666] font-['Roboto']">Applied:</span>
                              <p className="font-medium text-[#333333]">{formatDate(record.submittedAt)}</p>
                            </div>
                            <div>
                              <span className="text-[#666666] font-['Roboto']">Fee:</span>
                              <p className="font-medium text-[#6D9886]">
                                LKR {record.pet && record.pet[0] ? record.pet[0].adoptionFee?.toLocaleString() : 'N/A'}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center justify-end space-x-2 pt-2 border-t border-[#E5E5E5]">
                            {/* View Button */}
                            <button 
                              onClick={() => {
                                setSelectedApplication(record)
                                setModalMode('view')
                                setShowModal(true)
                              }}
                              className="p-2 text-[#6D9886] hover:bg-[#6D9886] hover:bg-opacity-10 rounded-lg transition-colors"
                              title="View Details"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            
                            {/* Update Button - Opens modal for status management */}
                            <button 
                              onClick={() => {
                                setSelectedApplication(record)
                                setModalMode('update')
                                setShowModal(true)
                              }}
                              disabled={updating}
                              className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
                              title="Update Status"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            
                            {/* Delete Button */}
                            <button 
                              onClick={() => deleteApplication(record._id)}
                              disabled={updating}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                              title="Delete Application"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* Application Detail Modal */}
      {showModal && selectedApplication && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
          <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[95vh] overflow-y-auto mx-2 sm:mx-4">
            <div className="flex items-center justify-between p-4 sm:p-6 border-b border-[#E5E5E5]">
              <h2 className="text-lg sm:text-2xl font-bold text-[#1C1C1C] font-['Poppins']">
                {modalMode === 'view' ? 'Application Details' : 'Update Application Status'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-[#F6F6F6] rounded-lg transition-colors flex-shrink-0"
              >
                <X className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
            </div>

            <div className="p-4 sm:p-6">
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:gap-8">
                {/* Pet Information */}
                <div>
                  <h3 className="text-lg sm:text-xl font-semibold text-[#1C1C1C] font-['Poppins'] mb-4">
                    Pet Information
                  </h3>
                  {selectedApplication.pet?.[0] && (
                    <div className="bg-[#F9F7F4] p-3 sm:p-4 rounded-xl mb-4 sm:mb-6">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
                        <Image
                          src={selectedApplication.pet[0].images?.[0] || "/placeholder.svg"}
                          alt={selectedApplication.pet[0].name}
                          width={80}
                          height={80}
                          className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg flex-shrink-0 mx-auto sm:mx-0"
                        />
                        <div className="text-center sm:text-left flex-1">
                          <h4 className="text-base sm:text-lg font-semibold text-[#1C1C1C] font-['Poppins']">
                            {selectedApplication.pet[0].name}
                          </h4>
                          <p className="text-sm text-[#666666] font-['Roboto']">
                            {selectedApplication.pet[0].breed} • {selectedApplication.pet[0].age} years old
                          </p>
                          <p className="text-sm text-[#666666] font-['Roboto']">
                            {selectedApplication.pet[0].gender} • {selectedApplication.pet[0].size}
                          </p>
                          <p className="text-[#6D9886] font-semibold font-['Poppins'] mt-1">
                            LKR {selectedApplication.pet[0].adoptionFee?.toLocaleString()}
                          </p>
                          {selectedApplication.pet[0].temperament && (
                            <p className="text-xs text-[#666666] font-['Roboto'] mt-1">
                              {selectedApplication.pet[0].temperament}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Personal Information */}
                  <h3 className="text-lg sm:text-xl font-semibold text-[#1C1C1C] font-['Poppins'] mb-4">
                    Applicant Information
                  </h3>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Name:</label>
                        <p className="font-['Roboto'] text-sm sm:text-base">{selectedApplication.firstName} {selectedApplication.lastName}</p>
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Age:</label>
                        <p className="font-['Roboto'] text-sm sm:text-base">{selectedApplication.age}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <label className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Email:</label>
                        <div className="flex items-center space-x-2">
                          <Mail className="h-4 w-4 text-[#6D9886] flex-shrink-0" />
                          <p className="font-['Roboto'] text-sm sm:text-base break-all">{selectedApplication.email}</p>
                        </div>
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Phone:</label>
                        <div className="flex items-center space-x-2">
                          <Phone className="h-4 w-4 text-[#6D9886] flex-shrink-0" />
                          <p className="font-['Roboto'] text-sm sm:text-base">{selectedApplication.phone}</p>
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Occupation:</label>
                      <p className="font-['Roboto'] text-sm sm:text-base">{selectedApplication.occupation}</p>
                    </div>
                  </div>
                </div>

                {/* Housing and Lifestyle */}
                <div>
                  <h3 className="text-lg sm:text-xl font-semibold text-[#1C1C1C] font-['Poppins'] mb-4">
                    Housing & Lifestyle
                  </h3>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Housing Type:</label>
                        <p className="font-['Roboto'] text-sm sm:text-base capitalize">{selectedApplication.housingType}</p>
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Own/Rent:</label>
                        <p className="font-['Roboto'] text-sm sm:text-base capitalize">{selectedApplication.ownRent}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Has Yard:</label>
                        <p className="font-['Roboto'] text-sm sm:text-base capitalize">{selectedApplication.hasYard}</p>
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Hours Alone:</label>
                        <p className="font-['Roboto'] text-sm sm:text-base">{selectedApplication.hoursAlone} hrs/day</p>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Pet Experience:</label>
                      <p className="font-['Roboto'] capitalize">
                        {selectedApplication.hadPetsNow === 'yes-current' ? 'Currently has pets' : 
                         selectedApplication.hadPetsNow === 'yes-past' ? 'Had pets in the past' : 'First pet'}
                      </p>
                    </div>
                    {selectedApplication.currentPets && (
                      <div>
                        <label className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Current/Past Pets:</label>
                        <p className="font-['Roboto'] text-sm bg-gray-50 p-3 rounded-lg mt-1">{selectedApplication.currentPets}</p>
                      </div>
                    )}
                    <div>
                      <label className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Exercise Plan:</label>
                      <p className="font-['Roboto'] text-sm bg-gray-50 p-3 rounded-lg mt-1">{selectedApplication.exercisePlan}</p>
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Why Adopt This Pet:</label>
                      <p className="font-['Roboto'] text-sm bg-gray-50 p-3 rounded-lg mt-1">{selectedApplication.whyAdopt}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status and Actions */}
              <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-[#E5E5E5]">
                <div className="flex flex-col space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
                    <span className="text-base sm:text-lg font-semibold text-[#1C1C1C] font-['Poppins']">Status:</span>
                    <span className={`inline-flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(selectedApplication.status)} w-fit`}>
                      {getStatusIcon(selectedApplication.status)}
                      <span className="capitalize">{selectedApplication.status.replace('_', ' ')}</span>
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm text-[#666666] font-['Roboto'] space-y-1">
                    <p>Applied: {formatDate(selectedApplication.submittedAt)}</p>
                    <p className="break-all">Application ID: {selectedApplication._id}</p>
                    {selectedApplication.statusUpdatedAt && (
                      <p>Last Updated: {formatDate(selectedApplication.statusUpdatedAt)}</p>
                    )}
                  </div>
                  
                  {/* Only show action buttons in update mode */}
                  {modalMode === 'update' && (
                    <div className="flex flex-col sm:flex-row justify-between space-y-4 sm:space-y-0">
                      <div className="flex flex-wrap gap-2">
                        {selectedApplication.status === 'pending' && (
                          <>
                            <button
                              onClick={() => updateApplicationStatus(selectedApplication._id, 'under_review')}
                              disabled={updating}
                              className="px-3 sm:px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 text-sm"
                            >
                              Under Review
                            </button>
                            <button
                              onClick={() => updateApplicationStatus(selectedApplication._id, 'approved')}
                              disabled={updating}
                              className="px-3 sm:px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50 text-sm"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => updateApplicationStatus(selectedApplication._id, 'rejected')}
                              disabled={updating}
                              className="px-3 sm:px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 text-sm"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {selectedApplication.status === 'under_review' && (
                          <>
                            <button
                              onClick={() => updateApplicationStatus(selectedApplication._id, 'approved')}
                              disabled={updating}
                              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => updateApplicationStatus(selectedApplication._id, 'rejected')}
                              disabled={updating}
                              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {selectedApplication.status === 'approved' && (
                          <button
                            onClick={() => updateApplicationStatus(selectedApplication._id, 'adopted')}
                            disabled={updating}
                            className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors disabled:opacity-50"
                          >
                            Mark as Adopted
                          </button>
                        )}
                      </div>
                      
                      {/* Delete Button - only in update mode */}
                      <button
                        onClick={() => {
                          deleteApplication(selectedApplication._id)
                        }}
                        disabled={updating}
                        className="px-3 sm:px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 flex items-center space-x-2 text-sm"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="hidden sm:inline">Delete Application</span>
                        <span className="sm:hidden">Delete</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Medical Record Modal */}
      {showMedicalModal && selectedMedicalRecord && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[95vh] overflow-y-auto mx-2 sm:mx-4">
            <div className="flex items-center justify-between p-4 sm:p-6 border-b border-[#E5E5E5]">
              <h2 className="text-lg sm:text-2xl font-bold text-[#1C1C1C] font-['Poppins']">
                {medicalModalMode === 'view' ? 'Medical Record Details' : 
                 medicalModalMode === 'update' ? 'Update Medical Record' : 
                 'Delete Medical Record'}
              </h2>
              <button
                onClick={() => {
                  setShowMedicalModal(false)
                  setSelectedMedicalRecord(null)
                  setMedicalModalMode('view')
                }}
                className="p-2 hover:bg-[#F6F6F6] rounded-lg transition-colors flex-shrink-0"
              >
                <X className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
            </div>

            <div className="p-4 sm:p-6">
              {medicalModalMode === 'delete' ? (
                <div className="text-center">
                  <div className="mb-6">
                    <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                      <Trash2 className="h-6 w-6 text-red-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins'] mb-2">
                      Delete Medical Record
                    </h3>
                    <p className="text-[#666666] font-['Roboto']">
                      Are you sure you want to delete the medical record for <strong>{selectedMedicalRecord.petName}</strong>? 
                      This action will remove all medical information and cannot be undone.
                    </p>
                  </div>
                  <div className="flex justify-center space-x-4">
                    <button
                      onClick={() => {
                        setShowMedicalModal(false)
                        setSelectedMedicalRecord(null)
                        setMedicalModalMode('view')
                      }}
                      className="px-4 py-2 border border-[#E5E5E5] text-[#666666] rounded-lg hover:bg-[#F6F6F6] transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={deleteMedicalRecord}
                      disabled={updating}
                      className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
                    >
                      {updating ? 'Deleting...' : 'Delete Medical Record'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Pet Information */}
                  <div className="bg-[#F9F7F4] p-4 rounded-xl">
                    <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins'] mb-2">
                      Pet Information
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <span className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Name:</span>
                        <p className="font-['Roboto']">{selectedMedicalRecord.petName}</p>
                      </div>
                      <div>
                        <span className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Type & Breed:</span>
                        <p className="font-['Roboto']">{selectedMedicalRecord.type} • {selectedMedicalRecord.breed}</p>
                      </div>
                      <div>
                        <span className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Age & Gender:</span>
                        <p className="font-['Roboto']">{selectedMedicalRecord.age} years • {selectedMedicalRecord.gender}</p>
                      </div>
                      <div>
                        <span className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Status:</span>
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(selectedMedicalRecord.status)}`}>
                          {selectedMedicalRecord.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Medical Information */}
                  {medicalModalMode === 'view' ? (
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins']">Medical Information</h3>
                      
                      {selectedMedicalRecord.vaccinations && (
                        <div>
                          <h4 className="text-md font-semibold text-[#1C1C1C] font-['Poppins'] mb-1">Vaccinations</h4>
                          <p className="text-[#333333] font-['Roboto'] bg-gray-50 p-3 rounded-lg">{selectedMedicalRecord.vaccinations}</p>
                        </div>
                      )}
                      
                      {selectedMedicalRecord.medicalConditions && (
                        <div>
                          <h4 className="text-md font-semibold text-[#1C1C1C] font-['Poppins'] mb-1">Medical Conditions</h4>
                          <p className="text-[#333333] font-['Roboto'] bg-gray-50 p-3 rounded-lg">{selectedMedicalRecord.medicalConditions}</p>
                        </div>
                      )}
                      
                      {selectedMedicalRecord.medications && (
                        <div>
                          <h4 className="text-md font-semibold text-[#1C1C1C] font-['Poppins'] mb-1">Current Medications</h4>
                          <p className="text-[#333333] font-['Roboto'] bg-gray-50 p-3 rounded-lg">{selectedMedicalRecord.medications}</p>
                        </div>
                      )}
                      
                      {(selectedMedicalRecord.lastVetVisit || selectedMedicalRecord.veterinarian) && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {selectedMedicalRecord.lastVetVisit && (
                            <div>
                              <h4 className="text-md font-semibold text-[#1C1C1C] font-['Poppins'] mb-1">Last Vet Visit</h4>
                              <p className="text-[#333333] font-['Roboto'] bg-gray-50 p-3 rounded-lg">
                                {new Date(selectedMedicalRecord.lastVetVisit).toLocaleDateString()}
                              </p>
                            </div>
                          )}
                          
                          {selectedMedicalRecord.veterinarian && (
                            <div>
                              <h4 className="text-md font-semibold text-[#1C1C1C] font-['Poppins'] mb-1">Veterinarian</h4>
                              <p className="text-[#333333] font-['Roboto'] bg-gray-50 p-3 rounded-lg">{selectedMedicalRecord.veterinarian}</p>
                            </div>
                          )}
                        </div>
                      )}
                      
                      {selectedMedicalRecord.medicalInfo && (
                        <div>
                          <h4 className="text-md font-semibold text-[#1C1C1C] font-['Poppins'] mb-1">Additional Medical Notes</h4>
                          <p className="text-[#333333] font-['Roboto'] bg-gray-50 p-3 rounded-lg">{selectedMedicalRecord.medicalInfo}</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins']">Update Medical Information</h3>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                            Vaccinations
                          </label>
                          <textarea
                            value={medicalFormData.vaccinations}
                            onChange={(e) => setMedicalFormData(prev => ({ ...prev, vaccinations: e.target.value }))}
                            rows={3}
                            className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                            placeholder="Rabies, DHPP, Bordetella, etc."
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                            Medical Conditions
                          </label>
                          <textarea
                            value={medicalFormData.medicalConditions}
                            onChange={(e) => setMedicalFormData(prev => ({ ...prev, medicalConditions: e.target.value }))}
                            rows={3}
                            className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                            placeholder="Any known health issues or conditions"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                            Current Medications
                          </label>
                          <textarea
                            value={medicalFormData.medications}
                            onChange={(e) => setMedicalFormData(prev => ({ ...prev, medications: e.target.value }))}
                            rows={3}
                            className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                            placeholder="Any current medications or treatments"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                            Last Vet Visit
                          </label>
                          <input
                            type="date"
                            value={medicalFormData.lastVetVisit}
                            onChange={(e) => setMedicalFormData(prev => ({ ...prev, lastVetVisit: e.target.value }))}
                            className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                          Veterinarian
                        </label>
                        <input
                          type="text"
                          value={medicalFormData.veterinarian}
                          onChange={(e) => setMedicalFormData(prev => ({ ...prev, veterinarian: e.target.value }))}
                          className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                          placeholder="Dr. Name - Clinic Name"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                          Additional Medical Notes
                        </label>
                        <textarea
                          value={medicalFormData.medicalInfo}
                          onChange={(e) => setMedicalFormData(prev => ({ ...prev, medicalInfo: e.target.value }))}
                          rows={4}
                          className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                          placeholder="Any additional medical information, special care instructions, etc."
                        />
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex justify-end space-x-4 pt-6 border-t border-[#E5E5E5]">
                    <button
                      onClick={() => {
                        setShowMedicalModal(false)
                        setSelectedMedicalRecord(null)
                        setMedicalModalMode('view')
                      }}
                      className="px-4 py-2 border border-[#E5E5E5] text-[#666666] rounded-lg hover:bg-[#F6F6F6] transition-colors"
                    >
                      {medicalModalMode === 'view' ? 'Close' : 'Cancel'}
                    </button>
                    {medicalModalMode === 'update' && (
                      <button
                        onClick={updateMedicalRecord}
                        disabled={updating}
                        className="px-4 py-2 bg-[#6D9886] text-white rounded-lg hover:bg-[#5a8070] transition-colors disabled:opacity-50"
                      >
                        {updating ? 'Updating...' : 'Update Medical Record'}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Medical History Modal */}
      {showHistoryModal && selectedPetForHistory && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
          <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[95vh] overflow-y-auto mx-2 sm:mx-4">
            <div className="flex items-center justify-between p-4 sm:p-6 border-b border-[#E5E5E5]">
              <h2 className="text-lg sm:text-2xl font-bold text-[#1C1C1C] font-['Poppins']">
                Medical History - {selectedPetForHistory.name}
              </h2>
              <button
                onClick={() => {
                  setShowHistoryModal(false)
                  setSelectedPetForHistory(null)
                  setMedicalHistory([])
                }}
                className="p-2 hover:bg-[#F6F6F6] rounded-lg transition-colors"
              >
                <X className="h-5 w-5 text-[#666666]" />
              </button>
            </div>

            <div className="p-4 sm:p-6">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#6D9886]"></div>
                  <span className="ml-2 text-[#666666]">Loading medical history...</span>
                </div>
              ) : medicalHistory.length === 0 ? (
                <div className="text-center py-8">
                  <Activity className="h-12 w-12 text-[#999999] mx-auto mb-4" />
                  <p className="text-[#666666] font-['Roboto']">No medical history found for this pet.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {medicalHistory.map((record) => (
                    <div key={record._id} className="border border-[#E5E5E5] rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins']">
                            {record.title}
                          </h3>
                          <div className="flex items-center space-x-4 mt-1">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${
                              record.recordType === 'vaccination' ? 'bg-green-100 text-green-800' :
                              record.recordType === 'treatment' ? 'bg-blue-100 text-blue-800' :
                              record.recordType === 'emergency' ? 'bg-red-100 text-red-800' :
                              record.recordType === 'checkup' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {record.recordType.charAt(0).toUpperCase() + record.recordType.slice(1)}
                            </span>
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${
                              record.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                              record.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                              record.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-green-100 text-green-800'
                            }`}>
                              {record.priority.charAt(0).toUpperCase() + record.priority.slice(1)} Priority
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-[#666666] font-['Roboto']">
                            {new Date(record.date).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </p>
                          <p className="text-xs text-[#999999] font-['Roboto']">
                            by {record.createdByName || 'System'}
                          </p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                        <div>
                          <p className="text-sm font-semibold text-[#1C1C1C] font-['Poppins'] mb-1">Veterinarian</p>
                          <p className="text-sm text-[#666666] font-['Roboto']">{record.veterinarian}</p>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#1C1C1C] font-['Poppins'] mb-1">Clinic</p>
                          <p className="text-sm text-[#666666] font-['Roboto']">{record.clinic}</p>
                        </div>
                      </div>

                      <div className="mb-3">
                        <p className="text-sm font-semibold text-[#1C1C1C] font-['Poppins'] mb-1">Description</p>
                        <p className="text-sm text-[#666666] font-['Roboto'] whitespace-pre-wrap">{record.description}</p>
                      </div>

                      {record.medications && record.medications.length > 0 && (
                        <div className="mb-3">
                          <p className="text-sm font-semibold text-[#1C1C1C] font-['Poppins'] mb-1">Medications</p>
                          <div className="space-y-1">
                            {record.medications.map((med, index) => (
                              <div key={index} className="text-sm text-[#666666] font-['Roboto']">
                                <strong>{med.name}</strong> - {med.dosage} {med.frequency && `(${med.frequency})`}
                                {med.notes && <span className="text-[#999999]"> - {med.notes}</span>}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {record.vaccinations && record.vaccinations.length > 0 && (
                        <div className="mb-3">
                          <p className="text-sm font-semibold text-[#1C1C1C] font-['Poppins'] mb-1">Vaccinations</p>
                          <div className="space-y-1">
                            {record.vaccinations.map((vacc, index) => (
                              <div key={index} className="text-sm text-[#666666] font-['Roboto']">
                                <strong>{vacc.name}</strong>
                                {vacc.batchNumber && <span> - Batch: {vacc.batchNumber}</span>}
                                {vacc.nextDue && <span> - Next due: {new Date(vacc.nextDue).toLocaleDateString()}</span>}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {record.vitalSigns && (
                        <div className="mb-3">
                          <p className="text-sm font-semibold text-[#1C1C1C] font-['Poppins'] mb-1">Vital Signs</p>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm text-[#666666] font-['Roboto']">
                            {record.vitalSigns.temperature && <div>Temp: {record.vitalSigns.temperature}</div>}
                            {record.vitalSigns.heartRate && <div>HR: {record.vitalSigns.heartRate}</div>}
                            {record.vitalSigns.weight && <div>Weight: {record.vitalSigns.weight}</div>}
                            {record.vitalSigns.bloodPressure && <div>BP: {record.vitalSigns.bloodPressure}</div>}
                          </div>
                        </div>
                      )}

                      {record.cost && record.cost.amount > 0 && (
                        <div className="mb-3">
                          <p className="text-sm font-semibold text-[#1C1C1C] font-['Poppins'] mb-1">Cost</p>
                          <p className="text-sm text-[#666666] font-['Roboto']">
                            {record.cost.currency} {record.cost.amount.toLocaleString()}
                          </p>
                        </div>
                      )}

                      {record.notes && (
                        <div className="mb-3">
                          <p className="text-sm font-semibold text-[#1C1C1C] font-['Poppins'] mb-1">Notes</p>
                          <p className="text-sm text-[#666666] font-['Roboto'] whitespace-pre-wrap">{record.notes}</p>
                        </div>
                      )}

                      {record.nextAppointment && (
                        <div className="mt-3 pt-3 border-t border-[#E5E5E5]">
                          <p className="text-sm font-semibold text-[#1C1C1C] font-['Poppins'] mb-1">Next Appointment</p>
                          <p className="text-sm text-[#666666] font-['Roboto']">
                            {new Date(record.nextAppointment).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

