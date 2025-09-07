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
  Gift,
  Phone,
  Mail,
  FileText,
  Check,
  XCircle,
  Clock,
  AlertCircle,
  ExternalLink,
} from "lucide-react"
import jsPDF from "jspdf"

export default function DonationsManagement() {
  return (
    <SessionProvider>
      <AdminProtected>
        <DonationsManagementContent />
      </AdminProtected>
    </SessionProvider>
  )
}

function DonationsManagementContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [donations, setDonations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [selectedDonation, setSelectedDonation] = useState(null)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [showUpdateModal, setShowUpdateModal] = useState(false)
  const [updateStatus, setUpdateStatus] = useState('')
  const [adminNotes, setAdminNotes] = useState('')
  const [exporting, setExporting] = useState(false)
  const { data: session } = useSession()

  // Fetch donations from API
  const fetchDonations = async () => {
    setLoading(true)
    setError("")
    try {
      const params = new URLSearchParams()
      if (statusFilter && statusFilter !== 'all') params.append('status', statusFilter)
      if (categoryFilter && categoryFilter !== 'all') params.append('category', categoryFilter)
      
      const response = await fetch(`/api/donations?${params.toString()}`)
      const result = await response.json()
      
      if (result.success) {
        setDonations(result.donations)
      } else {
        setError(result.error || 'Failed to fetch donations')
      }
    } catch (error) {
      console.error('Fetch donations error:', error)
      setError('Failed to load donations')
    } finally {
      setLoading(false)
    }
  }

  // Load donations on component mount and filter changes
  useEffect(() => {
    fetchDonations()
  }, [statusFilter, categoryFilter])

  const getStatusColor = (status) => {
    switch (status) {
      case "accepted":
        return "bg-green-100 text-green-800"
      case "rejected":
        return "bg-red-100 text-red-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case "accepted":
        return <Check className="h-4 w-4" />
      case "rejected":
        return <XCircle className="h-4 w-4" />
      case "pending":
        return <Clock className="h-4 w-4" />
      default:
        return <AlertCircle className="h-4 w-4" />
    }
  }

  const updateDonationStatus = async (donationId, newStatus, adminNotes = '') => {
    try {
      const response = await fetch(`/api/donations/${donationId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus, adminNotes }),
      })
      
      const result = await response.json()
      
      if (result.success) {
        // Refresh donations list
        fetchDonations()
        setShowUpdateModal(false)
        setSelectedDonation(null)
        setUpdateStatus('')
        setAdminNotes('')
      } else {
        setError(result.error || 'Failed to update donation')
      }
    } catch (error) {
      console.error('Update donation error:', error)
      setError('Failed to update donation')
    }
  }

  const deleteDonation = async (donationId) => {
    if (!confirm('Are you sure you want to delete this donation? This action cannot be undone.')) {
      return
    }

    try {
      const response = await fetch(`/api/donations/${donationId}`, {
        method: 'DELETE',
      })
      
      const result = await response.json()
      
      if (result.success) {
        // Refresh donations list
        fetchDonations()
      } else {
        setError(result.error || 'Failed to delete donation')
      }
    } catch (error) {
      console.error('Delete donation error:', error)
      setError('Failed to delete donation')
    }
  }

  const exportDonationsToPDF = async () => {
    setExporting(true)
    try {
      const doc = new jsPDF()
      const pageWidth = doc.internal.pageSize.getWidth()
      const margin = 14
      let y = 20

      // Header
      doc.setFillColor(109, 152, 134) // #6D9886
      doc.rect(0, 0, pageWidth, 40, 'F')
      doc.setTextColor(255, 255, 255)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(20)
      doc.text('City Pet Animal Hospital', margin, 15)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(14)
      doc.text('Donations Report', margin, 28)

      // Summary Statistics
      y = 50
      doc.setTextColor(28, 28, 28)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(16)
      doc.text('Summary Statistics', margin, y)
      y += 15

      const totalDonations = donations.length
      const pendingCount = donations.filter(d => d.status === 'pending').length
      const acceptedCount = donations.filter(d => d.status === 'accepted').length
      const rejectedCount = donations.filter(d => d.status === 'rejected').length
      const totalCashAmount = donations
        .filter(d => d.category === 'cash' && d.status === 'accepted')
        .reduce((sum, d) => sum + (d.amount || 0), 0)

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(12)
      doc.text(`Total Donations: ${totalDonations}`, margin, y)
      y += 8
      doc.text(`Pending: ${pendingCount}`, margin, y)
      y += 8
      doc.text(`Accepted: ${acceptedCount}`, margin, y)
      y += 8
      doc.text(`Rejected: ${rejectedCount}`, margin, y)
      y += 8
      doc.text(`Total Cash Amount (Accepted): LKR ${totalCashAmount.toLocaleString()}`, margin, y)
      y += 20

      // Donations Table Header
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(14)
      doc.text('Donation Details', margin, y)
      y += 15

      // Table headers
      const headers = ['Donor', 'Type', 'Amount/Items', 'Date', 'Status']
      const colWidths = [50, 25, 40, 30, 25]
      let x = margin

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      headers.forEach((header, index) => {
        doc.text(header, x, y)
        x += colWidths[index]
      })
      y += 8

      // Draw header line
      doc.setDrawColor(200, 200, 200)
      doc.line(margin, y, pageWidth - margin, y)
      y += 5

      // Donations data
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)

      donations.forEach((donation, index) => {
        // Check if we need a new page
        if (y > 250) {
          doc.addPage()
          y = 20
        }

        x = margin
        const donorName = `${donation.firstName} ${donation.lastName}`
        const donorEmail = donation.email
        const type = donation.category === 'cash' ? 'Cash' : 'Non-Cash'
        const amountItems = donation.category === 'cash' 
          ? `LKR ${donation.amount?.toLocaleString() || 'N/A'}`
          : `${donation.items?.length || 0} items`
        const date = new Date(donation.submittedAt).toLocaleDateString()
        const status = donation.status.charAt(0).toUpperCase() + donation.status.slice(1)

        // Donor name and email
        doc.text(donorName, x, y)
        doc.setFontSize(8)
        doc.text(donorEmail, x, y + 4)
        doc.setFontSize(9)
        x += colWidths[0]

        // Type
        doc.text(type, x, y)
        x += colWidths[1]

        // Amount/Items
        doc.text(amountItems, x, y)
        x += colWidths[2]

        // Date
        doc.text(date, x, y)
        x += colWidths[3]

        // Status
        doc.text(status, x, y)

        y += 12

        // Add separator line every 5 rows
        if ((index + 1) % 5 === 0) {
          doc.setDrawColor(240, 240, 240)
          doc.line(margin, y, pageWidth - margin, y)
          y += 3
        }
      })

      // Footer
      const footerY = doc.internal.pageSize.getHeight() - 20
      doc.setTextColor(150, 150, 150)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10)
      doc.text(`Generated on: ${new Date().toLocaleString()}`, margin, footerY)
      doc.text(`Generated by: ${session?.user?.name || 'Admin'}`, margin, footerY + 5)

      // Save the PDF
      doc.save(`donations-report-${new Date().toISOString().split('T')[0]}.pdf`)
    } catch (error) {
      console.error('Export error:', error)
      setError('Failed to export donations report')
    } finally {
      setExporting(false)
    }
  }

  // Filter donations based on search term
  const filteredDonations = donations.filter(donation =>
    donation.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    donation.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    donation.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (donation.items && donation.items.some(item => 
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
    ))
  )

  const sidebarItems = [
    { name: "Dashboard", href: "/admin/dashboard", icon: BarChart3 },
    { name: "Pet Management", href: "/admin/pets", icon: Heart },
    { name: "Appointments", href: "/admin/appointments", icon: Calendar },
    { name: "Records", href: "/admin/records", icon: Activity },
    { name: "Donations", href: "/admin/donations", icon: DollarSign, active: true },
    { name: "Users & Staff", href: "/admin/users", icon: Users },
    { name: "Settings", href: "/admin/settings", icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex">
      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 flex flex-col min-h-screen`}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b flex-shrink-0">
          <Link href="/" className="flex items-center space-x-2">
            <Heart className="h-8 w-8 text-[#6D9886]" />
            <span className="text-xl font-bold text-[#1C1C1C] font-['Poppins']">City Pet Admin </span>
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
      <div className="flex-1 lg:ml-0">
        {/* Top Bar */}
        <header className="bg-white shadow-sm border-b h-16 flex items-center justify-between px-4 sm:px-6">
          <div className="flex items-center space-x-2 sm:space-x-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-[#666666] hover:text-[#6D9886]">
              <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
            <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-[#1C1C1C] font-['Poppins']">Donations Management</h1>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-4">
            <button 
              onClick={exportDonationsToPDF}
              disabled={exporting || donations.length === 0}
              className="flex items-center space-x-1 sm:space-x-2 px-3 sm:px-4 py-2 bg-[#6D9886] text-white rounded-lg hover:bg-[#5a8070] transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
            >
              {exporting ? (
                <>
                  <div className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-b-2 border-white"></div>
                  <span className="font-['Roboto'] hidden sm:inline">Exporting...</span>
                  <span className="font-['Roboto'] sm:hidden">...</span>
                </>
              ) : (
                <>
                  <Download className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="font-['Roboto'] hidden sm:inline">Export Records</span>
                  <span className="font-['Roboto'] sm:hidden">Export</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Donations Content */}
        <main className="p-4 sm:p-6">
          {/* Error Display */}
          {error && (
            <div className="mb-6 p-4 bg-red-100 rounded-xl">
              <p className="text-red-800 font-['Roboto']">{error}</p>
            </div>
          )}

          {/* Filters */}
          <div className="bg-white rounded-2xl shadow-lg mb-6">
            <div className="p-4 sm:p-6">
              <div className="flex flex-col space-y-3 sm:space-y-0 sm:flex-row sm:space-x-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#666666]" />
                  <input
                    type="text"
                    placeholder="Search donations..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] w-full text-sm sm:text-base"
                  />
                </div>
                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-sm sm:text-base"
                  >
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="accepted">Accepted</option>
                    <option value="rejected">Rejected</option>
                  </select>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="px-3 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-sm sm:text-base"
                  >
                    <option value="all">All Types</option>
                    <option value="cash">Cash Donations</option>
                    <option value="non-cash">Non-Cash Donations</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6">
            <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm text-[#666666] font-['Roboto']">Total Donations</p>
                  <p className="text-xl sm:text-2xl font-bold text-[#1C1C1C] font-['Poppins']">{donations.length}</p>
                </div>
                <div className="p-2 sm:p-3 bg-blue-100 rounded-full">
                  <Gift className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm text-[#666666] font-['Roboto']">Pending Review</p>
                  <p className="text-xl sm:text-2xl font-bold text-[#1C1C1C] font-['Poppins']">
                    {donations.filter(d => d.status === 'pending').length}
                  </p>
                </div>
                <div className="p-2 sm:p-3 bg-yellow-100 rounded-full">
                  <Clock className="h-5 w-5 sm:h-6 sm:w-6 text-yellow-600" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 sm:col-span-2 lg:col-span-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm text-[#666666] font-['Roboto']">Total Cash Amount</p>
                  <p className="text-lg sm:text-xl lg:text-2xl font-bold text-[#1C1C1C] font-['Poppins']">
                    LKR {donations
                      .filter(d => d.category === 'cash' && d.status === 'accepted')
                      .reduce((sum, d) => sum + (d.amount || 0), 0)
                      .toLocaleString()}
                  </p>
                </div>
                <div className="p-2 sm:p-3 bg-green-100 rounded-full">
                  <DollarSign className="h-5 w-5 sm:h-6 sm:w-6 text-green-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Donations Table */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            {loading ? (
              <div className="p-6 sm:p-8 text-center">
                <div className="inline-block animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-[#6D9886]"></div>
                <p className="mt-2 text-sm sm:text-base text-[#666666]">Loading donations...</p>
              </div>
            ) : (
              <>
                {/* Mobile View - Cards */}
                <div className="block lg:hidden">
                  {filteredDonations.length === 0 ? (
                    <div className="p-6 text-center text-[#666666] font-['Roboto']">
                      No donations found.
                    </div>
                  ) : (
                    <div className="space-y-4 p-4">
                      {filteredDonations.map((donation, index) => (
                        <div
                          key={donation._id}
                          className="bg-[#FAFAFA] rounded-xl p-4 border border-[#E5E5E5] animate-fade-in-up"
                          style={{ animationDelay: `${index * 0.05}s` }}
                        >
                          {/* Donor Info */}
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <p className="font-semibold text-[#1C1C1C] font-['Poppins'] text-sm sm:text-base">
                                {donation.firstName} {donation.lastName}
                              </p>
                              <p className="text-xs sm:text-sm text-[#666666] font-['Roboto']">{donation.email}</p>
                              {donation.phone && (
                                <p className="text-xs sm:text-sm text-[#666666] font-['Roboto']">{donation.phone}</p>
                              )}
                            </div>
                            <div className="flex items-center space-x-1">
                              {getStatusIcon(donation.status)}
                              <span className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(donation.status)}`}>
                                {donation.status.charAt(0).toUpperCase() + donation.status.slice(1)}
                              </span>
                            </div>
                          </div>

                          {/* Donation Details */}
                          <div className="space-y-2 mb-3">
                            <div className="flex items-center space-x-2">
                              {donation.category === 'cash' ? (
                                <DollarSign className="h-4 w-4 text-green-600" />
                              ) : (
                                <Gift className="h-4 w-4 text-blue-600" />
                              )}
                              <span className="text-sm font-['Roboto'] capitalize">{donation.category}</span>
                            </div>
                            
                            {donation.category === 'cash' ? (
                              <p className="font-semibold font-['Poppins'] text-green-600 text-sm sm:text-base">
                                {donation.currency} {donation.amount?.toLocaleString()}
                              </p>
                            ) : (
                              <div>
                                {donation.items && donation.items.slice(0, 2).map((item, idx) => (
                                  <p key={idx} className="text-xs sm:text-sm text-[#333333] font-['Roboto']">
                                    • {item.name}
                                  </p>
                                ))}
                                {donation.items && donation.items.length > 2 && (
                                  <p className="text-xs text-[#666666] font-['Roboto']">
                                    +{donation.items.length - 2} more items
                                  </p>
                                )}
                              </div>
                            )}
                            
                            <p className="text-xs sm:text-sm text-[#666666] font-['Roboto']">
                              {new Date(donation.submittedAt).toLocaleDateString()}
                            </p>
                          </div>

                          {/* Actions */}
                          <div className="flex items-center justify-end space-x-2 pt-2 border-t border-[#E5E5E5]">
                            <button 
                              onClick={() => {
                                setSelectedDonation(donation)
                                setShowDetailsModal(true)
                              }}
                              className="p-2 text-[#6D9886] hover:bg-[#6D9886] hover:bg-opacity-10 rounded-lg transition-colors"
                              title="View Details"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => {
                                setSelectedDonation(donation)
                                setShowUpdateModal(true)
                              }}
                              className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Update Status"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => deleteDonation(donation._id)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete Donation"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Desktop View - Table */}
                <div className="hidden lg:block overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-[#F6F6F6]">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                          Donor
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                          Type
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                          Amount/Items
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                          Date
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                          Status
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E5]">
                      {filteredDonations.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-8 text-center text-[#666666] font-['Roboto']">
                            No donations found.
                          </td>
                        </tr>
                      ) : (
                        filteredDonations.map((donation, index) => (
                          <tr
                            key={donation._id}
                            className="hover:bg-[#FAFAFA] transition-colors animate-fade-in-up"
                            style={{ animationDelay: `${index * 0.05}s` }}
                          >
                            <td className="px-6 py-4">
                              <div>
                                <p className="font-semibold text-[#1C1C1C] font-['Poppins']">
                                  {donation.firstName} {donation.lastName}
                                </p>
                                <p className="text-sm text-[#666666] font-['Roboto']">{donation.email}</p>
                                {donation.phone && (
                                  <p className="text-sm text-[#666666] font-['Roboto']">{donation.phone}</p>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center space-x-2">
                                {donation.category === 'cash' ? (
                                  <DollarSign className="h-4 w-4 text-green-600" />
                                ) : (
                                  <Gift className="h-4 w-4 text-blue-600" />
                                )}
                                <span className="font-['Roboto'] capitalize">{donation.category}</span>
                              </div>
                              {donation.category === 'cash' && donation.donationType && (
                                <p className="text-xs text-[#666666] font-['Roboto'] mt-1 capitalize">
                                  {donation.donationType}
                                </p>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              {donation.category === 'cash' ? (
                                <span className="font-semibold font-['Poppins'] text-green-600">
                                  {donation.currency} {donation.amount?.toLocaleString()}
                                </span>
                              ) : (
                                <div className="max-w-xs">
                                  {donation.items && donation.items.slice(0, 2).map((item, idx) => (
                                    <p key={idx} className="text-sm text-[#333333] font-['Roboto'] truncate">
                                      • {item.name}
                                    </p>
                                  ))}
                                  {donation.items && donation.items.length > 2 && (
                                    <p className="text-xs text-[#666666] font-['Roboto']">
                                      +{donation.items.length - 2} more items
                                    </p>
                                  )}
                                </div>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-[#333333] font-['Roboto']">
                                {new Date(donation.submittedAt).toLocaleDateString()}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center space-x-2">
                                {getStatusIcon(donation.status)}
                                <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(donation.status)}`}>
                                  {donation.status.charAt(0).toUpperCase() + donation.status.slice(1)}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center space-x-2">
                                <button 
                                  onClick={() => {
                                    setSelectedDonation(donation)
                                    setShowDetailsModal(true)
                                  }}
                                  className="p-2 text-[#6D9886] hover:bg-[#6D9886] hover:bg-opacity-10 rounded-lg transition-colors"
                                  title="View Details"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                                <button 
                                  onClick={() => {
                                    setSelectedDonation(donation)
                                    setShowUpdateModal(true)
                                  }}
                                  className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                                  title="Update Status"
                                >
                                  <Edit className="h-4 w-4" />
                                </button>
                                <button 
                                  onClick={() => deleteDonation(donation._id)}
                                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                  title="Delete Donation"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}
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

      {/* Donation Details Modal */}
      {showDetailsModal && selectedDonation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-2 sm:p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 sm:p-6 border-b">
              <h2 className="text-lg sm:text-xl font-bold text-[#1C1C1C] font-['Poppins']">Donation Details</h2>
              <button 
                onClick={() => {
                  setShowDetailsModal(false)
                  setSelectedDonation(null)
                }}
                className="text-[#666666] hover:text-[#1C1C1C]"
              >
                <X className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
            </div>
            
            <div className="p-4 sm:p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Donor Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins'] flex items-center space-x-2">
                    <Users className="h-5 w-5" />
                    <span>Donor Information</span>
                  </h3>
                  <div className="space-y-3 bg-[#F6F6F6] p-4 rounded-xl">
                    <div>
                      <label className="text-sm text-[#666666] font-['Roboto']">Full Name</label>
                      <p className="font-semibold text-[#1C1C1C] font-['Poppins']">
                        {selectedDonation.firstName} {selectedDonation.lastName}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm text-[#666666] font-['Roboto']">Email</label>
                      <p className="font-medium text-[#1C1C1C] font-['Roboto'] flex items-center space-x-2">
                        <Mail className="h-4 w-4" />
                        <span>{selectedDonation.email}</span>
                      </p>
                    </div>
                    {selectedDonation.phone && (
                      <div>
                        <label className="text-sm text-[#666666] font-['Roboto']">Phone</label>
                        <p className="font-medium text-[#1C1C1C] font-['Roboto'] flex items-center space-x-2">
                          <Phone className="h-4 w-4" />
                          <span>{selectedDonation.phone}</span>
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Donation Status & Dates */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins'] flex items-center space-x-2">
                    <Activity className="h-5 w-5" />
                    <span>Status & Timeline</span>
                  </h3>
                  <div className="space-y-3 bg-[#F6F6F6] p-4 rounded-xl">
                    <div>
                      <label className="text-sm text-[#666666] font-['Roboto']">Current Status</label>
                      <div className="flex items-center space-x-2 mt-1">
                        {getStatusIcon(selectedDonation.status)}
                        <span className={`inline-flex px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(selectedDonation.status)}`}>
                          {selectedDonation.status.charAt(0).toUpperCase() + selectedDonation.status.slice(1)}
                        </span>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm text-[#666666] font-['Roboto']">Submitted At</label>
                      <p className="font-medium text-[#1C1C1C] font-['Roboto']">
                        {new Date(selectedDonation.submittedAt).toLocaleString()}
                      </p>
                    </div>
                    {selectedDonation.reviewedAt && (
                      <div>
                        <label className="text-sm text-[#666666] font-['Roboto']">Reviewed At</label>
                        <p className="font-medium text-[#1C1C1C] font-['Roboto']">
                          {new Date(selectedDonation.reviewedAt).toLocaleString()}
                        </p>
                      </div>
                    )}
                    {selectedDonation.reviewedBy && (
                      <div>
                        <label className="text-sm text-[#666666] font-['Roboto']">Reviewed By</label>
                        <p className="font-medium text-[#1C1C1C] font-['Roboto']">
                          {selectedDonation.reviewedBy.name || selectedDonation.reviewedBy.email}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Donation Details */}
              <div className="mt-6 space-y-4">
                <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins'] flex items-center space-x-2">
                  <Gift className="h-5 w-5" />
                  <span>Donation Details</span>
                </h3>
                <div className="bg-[#F6F6F6] p-4 rounded-xl">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-[#666666] font-['Roboto']">Category</label>
                      <div className="flex items-center space-x-2 mt-1">
                        {selectedDonation.category === 'cash' ? (
                          <DollarSign className="h-4 w-4 text-green-600" />
                        ) : (
                          <Gift className="h-4 w-4 text-blue-600" />
                        )}
                        <span className="font-medium text-[#1C1C1C] font-['Roboto'] capitalize">
                          {selectedDonation.category}
                        </span>
                      </div>
                    </div>
                    
                    {selectedDonation.category === 'cash' && (
                      <>
                        <div>
                          <label className="text-sm text-[#666666] font-['Roboto']">Amount</label>
                          <p className="font-bold text-green-600 font-['Poppins'] text-lg">
                            {selectedDonation.currency} {selectedDonation.amount?.toLocaleString()}
                          </p>
                        </div>
                        <div>
                          <label className="text-sm text-[#666666] font-['Roboto']">Type</label>
                          <p className="font-medium text-[#1C1C1C] font-['Roboto'] capitalize">
                            {selectedDonation.donationType}
                          </p>
                        </div>
                      </>
                    )}
                    
                    {selectedDonation.category === 'non-cash' && (
                      <>
                        <div className="md:col-span-2">
                          <label className="text-sm text-[#666666] font-['Roboto']">Items</label>
                          <div className="mt-2 space-y-2">
                            {selectedDonation.items && selectedDonation.items.map((item, idx) => (
                              <div key={idx} className="bg-white p-3 rounded-lg border border-[#E5E5E5]">
                                <p className="font-semibold text-[#1C1C1C] font-['Poppins']">{item.name}</p>
                                <div className="flex items-center space-x-4 mt-1">
                                  <span className="text-sm text-[#666666] font-['Roboto']">Qty: {item.quantity}</span>
                                  {item.condition && (
                                    <span className="text-sm text-[#666666] font-['Roboto']">Condition: {item.condition}</span>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                        {selectedDonation.deliveryMethod && (
                          <div>
                            <label className="text-sm text-[#666666] font-['Roboto']">Delivery Method</label>
                            <p className="font-medium text-[#1C1C1C] font-['Roboto'] capitalize">
                              {selectedDonation.deliveryMethod.replace('-', ' ')}
                            </p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                  
                  {selectedDonation.description && (
                    <div className="mt-4">
                      <label className="text-sm text-[#666666] font-['Roboto']">Description</label>
                      <p className="font-medium text-[#1C1C1C] font-['Roboto'] mt-1">
                        {selectedDonation.description}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Receipt Image */}
              {selectedDonation.receipt && (
                <div className="mt-6 space-y-4">
                  <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins'] flex items-center space-x-2">
                    <FileText className="h-5 w-5" />
                    <span>Payment Receipt</span>
                  </h3>
                  <div className="bg-[#F6F6F6] p-4 rounded-xl">
                    <div className="flex items-start space-x-4">
                      <div className="flex-shrink-0">
                        <img 
                          src={selectedDonation.receipt.cloudinaryUrl} 
                          alt="Payment Receipt"
                          className="w-24 h-32 object-cover rounded-lg border border-gray-200"
                          loading="lazy"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-[#1C1C1C] font-['Roboto'] truncate">
                              📷 {selectedDonation.receipt.originalName}
                            </p>
                            <p className="text-xs text-[#666666] font-['Roboto'] mt-1">
                              Uploaded: {new Date(selectedDonation.receipt.uploadedAt).toLocaleString()}
                            </p>
                          </div>
                          <a 
                            href={selectedDonation.receipt.cloudinaryUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex-shrink-0 p-2 text-[#6D9886] hover:bg-[#6D9886] hover:bg-opacity-10 rounded-lg transition-colors ml-2"
                            title="View Full Image"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Admin Notes */}
              {selectedDonation.adminNotes && (
                <div className="mt-6 space-y-4">
                  <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins'] flex items-center space-x-2">
                    <FileText className="h-5 w-5" />
                    <span>Admin Notes</span>
                  </h3>
                  <div className="bg-[#F6F6F6] p-4 rounded-xl">
                    <p className="text-[#1C1C1C] font-['Roboto']">{selectedDonation.adminNotes}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Update Status Modal */}
      {showUpdateModal && selectedDonation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-2 sm:p-4">
          <div className="bg-white rounded-2xl max-w-md w-full mx-4">
            <div className="flex items-center justify-between p-4 sm:p-6 border-b">
              <h2 className="text-lg sm:text-xl font-bold text-[#1C1C1C] font-['Poppins']">Update Donation Status</h2>
              <button 
                onClick={() => {
                  setShowUpdateModal(false)
                  setSelectedDonation(null)
                  setUpdateStatus('')
                  setAdminNotes('')
                }}
                className="text-[#666666] hover:text-[#1C1C1C]"
              >
                <X className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
            </div>
            
            <div className="p-4 sm:p-6">
              <div className="space-y-4">
                {/* Donation Summary */}
                <div className="bg-[#F6F6F6] p-4 rounded-xl">
                  <h3 className="font-semibold text-[#1C1C1C] font-['Poppins'] mb-2">
                    {selectedDonation.firstName} {selectedDonation.lastName}
                  </h3>
                  <p className="text-sm text-[#666666] font-['Roboto']">
                    {selectedDonation.category === 'cash' 
                      ? `${selectedDonation.currency} ${selectedDonation.amount?.toLocaleString()}`
                      : `${selectedDonation.items?.length || 0} items`
                    }
                  </p>
                  <div className="flex items-center space-x-2 mt-2">
                    <span className="text-sm text-[#666666] font-['Roboto']">Current:</span>
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(selectedDonation.status)}`}>
                      {selectedDonation.status.charAt(0).toUpperCase() + selectedDonation.status.slice(1)}
                    </span>
                  </div>
                </div>

                {/* Status Selection */}
                <div>
                  <label className="block text-sm font-semibold text-[#1C1C1C] font-['Poppins'] mb-2">
                    New Status
                  </label>
                  <select
                    value={updateStatus}
                    onChange={(e) => setUpdateStatus(e.target.value)}
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                    required
                  >
                    <option value="">Select new status</option>
                    <option value="pending">Pending</option>
                    <option value="accepted">Accept</option>
                    <option value="rejected">Reject</option>
                  </select>
                </div>

                {/* Admin Notes */}
                <div>
                  <label className="block text-sm font-semibold text-[#1C1C1C] font-['Poppins'] mb-2">
                    Admin Notes (Optional)
                  </label>
                  <textarea
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] resize-none"
                    rows={3}
                    placeholder="Add any notes about this status change..."
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex items-center space-x-3 pt-4">
                  <button
                    onClick={() => {
                      if (!updateStatus) {
                        alert('Please select a status')
                        return
                      }
                      updateDonationStatus(selectedDonation._id, updateStatus, adminNotes)
                    }}
                    disabled={!updateStatus}
                    className="flex-1 bg-[#6D9886] text-white py-2 px-4 rounded-lg hover:bg-[#5a8070] transition-colors font-['Roboto'] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Update Status
                  </button>
                  <button
                    onClick={() => {
                      setShowUpdateModal(false)
                      setSelectedDonation(null)
                      setUpdateStatus('')
                      setAdminNotes('')
                    }}
                    className="flex-1 bg-[#E5E5E5] text-[#1C1C1C] py-2 px-4 rounded-lg hover:bg-[#D5D5D5] transition-colors font-['Roboto']"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}


