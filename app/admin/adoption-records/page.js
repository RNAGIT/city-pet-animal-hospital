"use client"
import { useState, useEffect } from "react"
import { SessionProvider } from "next-auth/react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import Image from "next/image"
import AdminProtected from "@/components/AdminProtected"
import {
  Heart,
  Users,
  Calendar,
  Search,
  Filter,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Phone,
  Mail,
  Home,
  User,
  Edit,
  X,
  ChevronLeft,
  ChevronRight
} from "lucide-react"
import Head from "next/head"

export default function AdoptionRecordsWrapper() {
  return (
    <SessionProvider>
      <Head>
        <title>Adoption Records - Admin Dashboard</title>
        <meta name="description" content="View and manage adoption applications" />
      </Head>
      <AdminProtected>
        <AdoptionRecordsPage />
      </AdminProtected>
    </SessionProvider>
  )
}

function AdoptionRecordsPage() {
  const { data: session } = useSession()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedApplication, setSelectedApplication] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [statusFilter, setStatusFilter] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [updating, setUpdating] = useState(false)

  // Load applications
  const loadApplications = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (statusFilter) params.append('status', statusFilter)
      params.append('page', currentPage.toString())
      params.append('limit', '10')

      const response = await fetch(`/api/adoption-applications?${params}`)
      const result = await response.json()
      
      if (result.success) {
        setApplications(result.data)
        setTotalPages(result.pagination.totalPages)
      } else {
        console.error('Failed to load applications:', result.error)
      }
    } catch (error) {
      console.error('Error loading applications:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadApplications()
  }, [statusFilter, currentPage])

  // Filter applications by search term
  const filteredApplications = applications.filter(app => 
    app.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    app.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    app.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (app.pet && app.pet[0]?.name.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  // Update application status
  const updateApplicationStatus = async (applicationId, newStatus, notes = '') => {
    try {
      setUpdating(true)
      const response = await fetch(`/api/adoption-applications/${applicationId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: newStatus,
          notes
        })
      })

      const result = await response.json()
      
      if (result.success) {
        // Refresh the applications list
        await loadApplications()
        // Update selected application if it's the one being updated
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

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'under_review':
        return 'bg-blue-100 text-blue-800'
      case 'approved':
        return 'bg-green-100 text-green-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      case 'adopted':
        return 'bg-purple-100 text-purple-800'
      default:
        return 'bg-gray-100 text-gray-800'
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
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-[#1C1C1C] font-['Poppins']">
                Adoption Records
              </h1>
              <p className="text-[#666666] mt-2 font-['Roboto']">
                Manage and review pet adoption applications
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                href="/admin/dashboard"
                className="flex items-center space-x-2 px-4 py-2 border border-[#E5E5E5] rounded-lg hover:bg-[#F6F6F6] transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
                <span className="font-['Roboto']">Back to Dashboard</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters and Search */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-8">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[#666666]" />
                <input
                  type="text"
                  placeholder="Search by applicant name, email, or pet name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                />
              </div>
            </div>
            <div className="sm:w-64">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] font-['Roboto']"
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="under_review">Under Review</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="adopted">Adopted</option>
              </select>
            </div>
          </div>
        </div>

        {/* Applications Grid */}
        {loading ? (
          <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#6D9886] mx-auto mb-4"></div>
            <p className="text-[#666666] font-['Roboto']">Loading applications...</p>
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
            <Users className="h-16 w-16 text-[#E5E5E5] mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
              No applications found
            </h3>
            <p className="text-[#666666] font-['Roboto']">
              {searchTerm || statusFilter 
                ? "No applications match your current filters."
                : "No adoption applications have been submitted yet."}
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 mb-8">
              {filteredApplications.map((application) => {
                const pet = application.pet?.[0]
                const user = application.user?.[0]
                
                return (
                  <div
                    key={application._id}
                    className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 p-6"
                  >
                    <div className="flex items-start space-x-6">
                      {/* Pet Image */}
                      {pet && (
                        <div className="flex-shrink-0">
                          <Image
                            src={pet.images?.[0] || "/placeholder.svg"}
                            alt={pet.name}
                            width={120}
                            height={120}
                            className="w-24 h-24 object-cover rounded-xl"
                          />
                        </div>
                      )}

                      {/* Application Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="text-xl font-bold text-[#1C1C1C] font-['Poppins'] mb-1">
                              {application.firstName} {application.lastName}
                            </h3>
                            <p className="text-[#666666] font-['Roboto'] mb-2">
                              Applying for: <span className="font-semibold text-[#6D9886]">{pet?.name}</span>
                            </p>
                            <div className="flex items-center space-x-4 text-sm text-[#666666] font-['Roboto']">
                              <div className="flex items-center space-x-1">
                                <Mail className="h-4 w-4" />
                                <span>{application.email}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Phone className="h-4 w-4" />
                                <span>{application.phone}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Calendar className="h-4 w-4" />
                                <span>{formatDate(application.submittedAt)}</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-3">
                            <span className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(application.status)}`}>
                              {getStatusIcon(application.status)}
                              <span className="capitalize">{application.status.replace('_', ' ')}</span>
                            </span>
                          </div>
                        </div>

                        {/* Quick Info */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                          <div className="flex items-center space-x-2">
                            <User className="h-4 w-4 text-[#666666]" />
                            <span className="text-sm font-['Roboto']">
                              Age {application.age}, {application.occupation}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Home className="h-4 w-4 text-[#666666]" />
                            <span className="text-sm font-['Roboto'] capitalize">
                              {application.housingType} ({application.ownRent})
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Clock className="h-4 w-4 text-[#666666]" />
                            <span className="text-sm font-['Roboto']">
                              Pet alone {application.hoursAlone} hrs/day
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Heart className="h-4 w-4 text-[#666666]" />
                            <span className="text-sm font-['Roboto']">
                              {application.hadPetsNow === 'yes-current' ? 'Has pets' : 
                               application.hadPetsNow === 'yes-past' ? 'Had pets' : 'First pet'}
                            </span>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center justify-between">
                          <button
                            onClick={() => {
                              setSelectedApplication(application)
                              setShowModal(true)
                            }}
                            className="flex items-center space-x-2 px-4 py-2 bg-[#6D9886] text-white rounded-lg hover:bg-[#5a8070] transition-colors font-['Roboto']"
                          >
                            <Eye className="h-4 w-4" />
                            <span>View Details</span>
                          </button>

                          <div className="flex items-center space-x-2">
                            {application.status === 'pending' && (
                              <>
                                <button
                                  onClick={() => updateApplicationStatus(application._id, 'under_review')}
                                  disabled={updating}
                                  className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors disabled:opacity-50"
                                >
                                  Review
                                </button>
                                <button
                                  onClick={() => updateApplicationStatus(application._id, 'approved')}
                                  disabled={updating}
                                  className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600 transition-colors disabled:opacity-50"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => updateApplicationStatus(application._id, 'rejected')}
                                  disabled={updating}
                                  className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600 transition-colors disabled:opacity-50"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            {application.status === 'approved' && (
                              <button
                                onClick={() => updateApplicationStatus(application._id, 'adopted')}
                                disabled={updating}
                                className="px-3 py-1 bg-purple-500 text-white rounded text-sm hover:bg-purple-600 transition-colors disabled:opacity-50"
                              >
                                Mark Adopted
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="flex items-center space-x-2 px-4 py-2 border border-[#E5E5E5] rounded-lg hover:bg-[#F6F6F6] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Previous</span>
                </button>

                <span className="px-4 py-2 text-[#666666] font-['Roboto']">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="flex items-center space-x-2 px-4 py-2 border border-[#E5E5E5] rounded-lg hover:bg-[#F6F6F6] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Application Detail Modal */}
      {showModal && selectedApplication && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-[#E5E5E5]">
              <h2 className="text-2xl font-bold text-[#1C1C1C] font-['Poppins']">
                Application Details
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-[#F6F6F6] rounded-lg transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Pet Information */}
                <div>
                  <h3 className="text-xl font-semibold text-[#1C1C1C] font-['Poppins'] mb-4">
                    Pet Information
                  </h3>
                  {selectedApplication.pet?.[0] && (
                    <div className="bg-[#F9F7F4] p-4 rounded-xl">
                      <div className="flex items-center space-x-4 mb-4">
                        <Image
                          src={selectedApplication.pet[0].images?.[0] || "/placeholder.svg"}
                          alt={selectedApplication.pet[0].name}
                          width={80}
                          height={80}
                          className="w-20 h-20 object-cover rounded-lg"
                        />
                        <div>
                          <h4 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins']">
                            {selectedApplication.pet[0].name}
                          </h4>
                          <p className="text-[#666666] font-['Roboto']">
                            {selectedApplication.pet[0].breed} • {selectedApplication.pet[0].age} years old
                          </p>
                          <p className="text-[#666666] font-['Roboto']">
                            {selectedApplication.pet[0].gender} • {selectedApplication.pet[0].size}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Applicant Information */}
                  <h3 className="text-xl font-semibold text-[#1C1C1C] font-['Poppins'] mb-4 mt-8">
                    Personal Information
                  </h3>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Name:</label>
                        <p className="font-['Roboto']">{selectedApplication.firstName} {selectedApplication.lastName}</p>
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Age:</label>
                        <p className="font-['Roboto']">{selectedApplication.age}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Email:</label>
                        <p className="font-['Roboto']">{selectedApplication.email}</p>
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Phone:</label>
                        <p className="font-['Roboto']">{selectedApplication.phone}</p>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Occupation:</label>
                      <p className="font-['Roboto']">{selectedApplication.occupation}</p>
                    </div>
                  </div>
                </div>

                {/* Housing and Lifestyle */}
                <div>
                  <h3 className="text-xl font-semibold text-[#1C1C1C] font-['Poppins'] mb-4">
                    Housing Information
                  </h3>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Housing Type:</label>
                        <p className="font-['Roboto'] capitalize">{selectedApplication.housingType}</p>
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Own/Rent:</label>
                        <p className="font-['Roboto'] capitalize">{selectedApplication.ownRent}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Has Yard:</label>
                        <p className="font-['Roboto'] capitalize">{selectedApplication.hasYard}</p>
                      </div>
                      {selectedApplication.yardFenced && (
                        <div>
                          <label className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Yard Fenced:</label>
                          <p className="font-['Roboto'] capitalize">{selectedApplication.yardFenced}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <h3 className="text-xl font-semibold text-[#1C1C1C] font-['Poppins'] mb-4 mt-8">
                    Pet Experience & Lifestyle
                  </h3>
                  <div className="space-y-4">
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
                        <p className="font-['Roboto']">{selectedApplication.currentPets}</p>
                      </div>
                    )}
                    <div>
                      <label className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Hours Alone Per Day:</label>
                      <p className="font-['Roboto']">{selectedApplication.hoursAlone}</p>
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Exercise Plan:</label>
                      <p className="font-['Roboto']">{selectedApplication.exercisePlan}</p>
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Why Adopt This Pet:</label>
                      <p className="font-['Roboto']">{selectedApplication.whyAdopt}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status Update */}
              <div className="mt-8 pt-8 border-t border-[#E5E5E5]">
                <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins'] mb-4">
                  Update Application Status
                </h3>
                <div className="flex items-center space-x-4">
                  <span className={`inline-flex items-center space-x-2 px-4 py-2 rounded-full ${getStatusColor(selectedApplication.status)}`}>
                    {getStatusIcon(selectedApplication.status)}
                    <span className="font-semibold capitalize">{selectedApplication.status.replace('_', ' ')}</span>
                  </span>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => updateApplicationStatus(selectedApplication._id, 'under_review')}
                      disabled={updating}
                      className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
                    >
                      Under Review
                    </button>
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
                    <button
                      onClick={() => updateApplicationStatus(selectedApplication._id, 'adopted')}
                      disabled={updating}
                      className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors disabled:opacity-50"
                    >
                      Mark Adopted
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
