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
  Ban,
  Shield,
  UserX,
  CheckSquare,
  Square,
  PawPrint,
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
  const [showBannedUsers, setShowBannedUsers] = useState(false)
  const [bannedUsers, setBannedUsers] = useState([])
  const [loadingBannedUsers, setLoadingBannedUsers] = useState(false)
  const [showBanModal, setShowBanModal] = useState(false)
  const [donorToBan, setDonorToBan] = useState(null)
  const [banReason, setBanReason] = useState('')
  const [selectedDonations, setSelectedDonations] = useState([])
  const [showBulkActions, setShowBulkActions] = useState(false)
  const [showChartsView, setShowChartsView] = useState(true)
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

  const handleSelectDonation = (donationId) => {
    setSelectedDonations(prev => 
      prev.includes(donationId) 
        ? prev.filter(id => id !== donationId)
        : [...prev, donationId]
    )
  }

  const handleSelectAll = () => {
    if (selectedDonations.length === filteredDonations.length) {
      setSelectedDonations([])
    } else {
      setSelectedDonations(filteredDonations.map(d => d._id))
    }
  }

  const handleBulkDelete = async () => {
    if (selectedDonations.length === 0) return

    const confirmed = confirm(
      `⚠️ CONFIRM BULK DELETE\n\n` +
      `You are about to delete ${selectedDonations.length} donation(s).\n` +
      `This action cannot be undone.\n\n` +
      `Are you sure you want to proceed?`
    )

    if (!confirmed) return

    try {
      // Delete all selected donations
      const deletePromises = selectedDonations.map(donationId =>
        fetch(`/api/donations/${donationId}`, { method: 'DELETE' })
      )

      const results = await Promise.all(deletePromises)
      const successCount = results.filter(r => r.ok).length

      setSelectedDonations([])
      setShowBulkActions(false)
      fetchDonations()

      // Show success message
      const successDiv = document.createElement('div')
      successDiv.className = 'fixed top-4 right-4 z-50 bg-green-600 text-white px-6 py-4 rounded-lg shadow-lg flex items-center space-x-3 animate-slide-in-right'
      successDiv.innerHTML = `
        <div class="flex items-center space-x-2">
          <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
          </svg>
          <span class="font-medium">Successfully deleted ${successCount} donation(s)</span>
        </div>
      `
      document.body.appendChild(successDiv)
      setTimeout(() => successDiv.remove(), 4000)
    } catch (error) {
      console.error('Bulk delete error:', error)
      setError('Failed to delete some donations')
    }
  }

  const openBanModal = (donation) => {
    setDonorToBan(donation)
    setBanReason('')
    setShowBanModal(true)
  }

  const banUser = async () => {
    if (!banReason.trim()) {
      alert('Please provide a reason for banning this donor.')
      return
    }

    if (!donorToBan) return

    try {
      const response = await fetch('/api/donors/ban', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          email: donorToBan.email, 
          reason: banReason,
          donorName: `${donorToBan.firstName} ${donorToBan.lastName}`
        }),
      })
      
      const result = await response.json()
      
      if (result.success) {
        setShowBanModal(false)
        setDonorToBan(null)
        setBanReason('')
        fetchDonations()
        
        // Show professional success message
        const successDiv = document.createElement('div')
        successDiv.className = 'fixed top-4 right-4 z-50 bg-green-600 text-white px-6 py-4 rounded-lg shadow-lg flex items-center space-x-3 animate-slide-in-right'
        successDiv.innerHTML = `
          <div class="flex items-center space-x-2">
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
            </svg>
            <span class="font-medium">Donor Banned Successfully. Email notification sent.</span>
          </div>
        `
        document.body.appendChild(successDiv)
        setTimeout(() => {
          successDiv.remove()
        }, 4000)
      } else {
        setError(result.error || 'Failed to ban donor')
      }
    } catch (error) {
      console.error('Ban donor error:', error)
      setError('Failed to ban donor')
    }
  }

  const unbanUser = async (userEmail) => {
    const confirmed = window.confirm(
      `✅ CONFIRM DONOR UNBAN\n\n` +
      `Email: ${userEmail}\n` +
      `Action: Restore donor access to donation system\n` +
      `Effect: Donor will be able to make donations again\n\n` +
      `Are you sure you want to proceed?`
    )
    
    if (!confirmed) return

    try {
      const response = await fetch('/api/donors/unban', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: userEmail }),
      })
      
      const result = await response.json()
      
      if (result.success) {
        fetchDonations()
        fetchBannedUsers()
        
        // Show professional success message
        const successDiv = document.createElement('div')
        successDiv.className = 'fixed top-4 right-4 z-50 bg-blue-600 text-white px-6 py-4 rounded-lg shadow-lg flex items-center space-x-3 animate-slide-in-right'
        successDiv.innerHTML = `
          <div class="flex items-center space-x-2">
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
            </svg>
            <span class="font-medium">Donor Successfully Unbanned</span>
          </div>
        `
        document.body.appendChild(successDiv)
        setTimeout(() => {
          successDiv.remove()
        }, 4000)
      } else {
        setError(result.error || 'Failed to unban donor')
      }
    } catch (error) {
      console.error('Unban donor error:', error)
      setError('Failed to unban donor')
    }
  }

  const fetchBannedUsers = async () => {
    setLoadingBannedUsers(true)
    try {
      const response = await fetch('/api/donors/banned')
      const result = await response.json()
      
      if (result.success) {
        setBannedUsers(result.donors)
      } else {
        setError(result.error || 'Failed to fetch banned donors')
      }
    } catch (error) {
      console.error('Fetch banned donors error:', error)
      setError('Failed to fetch banned donors')
    } finally {
      setLoadingBannedUsers(false)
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
      const colWidths = [45, 20, 35, 28, 22]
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
        const isBanned = donation.isBanned || false
        const type = donation.category === 'cash' ? 'Cash' : 'Non-Cash'
        const amountItems = donation.category === 'cash' 
          ? `LKR ${donation.amount?.toLocaleString() || 'N/A'}`
          : `${donation.items?.length || 0} items`
        const date = new Date(donation.submittedAt).toLocaleDateString()
        const status = donation.status.charAt(0).toUpperCase() + donation.status.slice(1)

        // Donor name and email
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(9)
        doc.text(donorName, x, y)
        doc.setFontSize(8)
        doc.text(donorEmail, x, y + 4)
        
        // Add "BANNED" badge if donor is banned
        if (isBanned) {
          doc.setFillColor(220, 38, 38) // Red background
          doc.roundedRect(x, y + 6, 18, 5, 1, 1, 'F')
          doc.setTextColor(255, 255, 255) // White text
          doc.setFont('helvetica', 'bold')
          doc.setFontSize(7)
          doc.text('BANNED', x + 1, y + 9.5)
          doc.setTextColor(28, 28, 28) // Reset to black
        }
        
        doc.setFont('helvetica', 'normal')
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

        y += 14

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

  // Calculate statistics for charts
  const stats = {
    total: donations.length,
    pending: donations.filter(d => d.status === 'pending').length,
    accepted: donations.filter(d => d.status === 'accepted').length,
    rejected: donations.filter(d => d.status === 'rejected').length,
    cash: donations.filter(d => d.category === 'cash').length,
    nonCash: donations.filter(d => d.category === 'non-cash').length,
    totalCashAmount: donations
      .filter(d => d.category === 'cash' && d.status === 'accepted')
      .reduce((sum, d) => sum + (d.amount || 0), 0),
    monthlyDonations: getMonthlyStats(donations),
  }

  function getMonthlyStats(donations) {
    const monthlyData = {}
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    
    donations.forEach(donation => {
      const date = new Date(donation.submittedAt)
      const monthKey = `${months[date.getMonth()]} ${date.getFullYear()}`
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { count: 0, amount: 0 }
      }
      monthlyData[monthKey].count++
      if (donation.category === 'cash' && donation.status === 'accepted') {
        monthlyData[monthKey].amount += donation.amount || 0
      }
    })
    
    return Object.entries(monthlyData).slice(-6).map(([month, data]) => ({
      month,
      ...data
    }))
  }

  const sidebarItems = [
    { name: "Dashboard", href: "/admin/dashboard", icon: BarChart3 },
    { name: "Pet Management", href: "/admin/pets", icon: Heart },
    { name: "Pet Owner Records", href: "/admin/owner-pets", icon: PawPrint },
    { name: "Adoption Records", href: "/admin/adoption-records", icon: FileText },
    { name: "Appointments", href: "/admin/appointments", icon: Calendar },
    { name: "Records", href: "/admin/records", icon: Activity },
    { name: "Donations", href: "/admin/donations", icon: DollarSign, active: true },
    { name: "Users & Staff", href: "/admin/users", icon: Users },
    { name: "Settings", href: "/admin/settings", icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex overflow-x-hidden">
      {/* Fully Responsive Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-[280px] sm:w-[320px] md:w-72 lg:w-64 xl:w-72 bg-white shadow-xl transform ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 flex flex-col min-h-screen`}
      >
        <div className="flex items-center justify-between h-16 sm:h-18 md:h-20 lg:h-16 xl:h-18 px-3 sm:px-4 md:px-6 border-b border-gray-100 flex-shrink-0">
          <Link href="/" className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
            <Heart className="h-7 w-7 sm:h-8 sm:w-8 md:h-10 md:w-10 lg:h-8 lg:w-8 xl:h-9 xl:w-9 text-[#6D9886] flex-shrink-0" />
            <span className="text-lg sm:text-xl md:text-2xl lg:text-xl xl:text-2xl font-bold text-[#1C1C1C] font-['Poppins'] truncate">City Pet Admin</span>
          </Link>
          <button 
            onClick={() => setSidebarOpen(false)} 
            className="lg:hidden text-[#666666] hover:text-[#6D9886] flex-shrink-0 p-2 sm:p-3 rounded-xl hover:bg-gray-100 transition-all touch-manipulation min-h-[44px] min-w-[44px] sm:min-h-[48px] sm:min-w-[48px] flex items-center justify-center"
          >
            <X className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>
        </div>

        <nav className="flex flex-col flex-1 overflow-hidden">
          <div className="px-3 sm:px-4 md:px-6 py-4 sm:py-6 flex-shrink-0">
            <div className="flex items-center space-x-3 sm:space-x-4 p-3 sm:p-4 bg-gradient-to-r from-green-100 to-green-50 rounded-2xl">
              <div className="relative flex-shrink-0">
                <Image
                  src="/placeholder.svg?height=40&width=40"
                  alt="Admin Avatar"
                  width={48}
                  height={48}
                  className="rounded-full w-10 h-10 sm:w-12 sm:h-12 flex-shrink-0 ring-2 ring-green-300 shadow-lg"
                />
                <div className="absolute -bottom-1 -right-1 w-3 h-3 sm:w-4 sm:h-4 bg-green-500 border-2 border-white rounded-full"></div>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-base sm:text-lg font-semibold text-[#1C1C1C] font-['Poppins'] truncate">{session?.user?.name || "Admin"}</p>
                <p className="text-xs text-[#666666] font-['Roboto'] truncate flex items-center">
                  <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-[#6D9886] rounded-full mr-1.5 sm:mr-2 flex-shrink-0"></span>
                  <span className="truncate capitalize">
                    {session?.user?.role === "superAdmin" ? "Super Administrator" : "Administrator"}
                  </span>
                </p>
              </div>
            </div>
          </div>

          <ul className="flex-1 space-y-1.5 sm:space-y-2 px-3 sm:px-4 overflow-y-auto">
            {sidebarItems.map((item) => {
              const IconComponent = item.icon
              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className={`group flex items-center space-x-3 sm:space-x-4 px-3 sm:px-4 py-3 sm:py-4 rounded-xl sm:rounded-2xl transition-all duration-300 touch-manipulation min-h-[48px] sm:min-h-[56px] relative overflow-hidden text-sm sm:text-base ${
                      item.active 
                        ? "bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white shadow-lg transform scale-[1.02]" 
                        : "text-[#666666] hover:bg-gradient-to-r hover:from-green-100 hover:to-green-50 hover:text-[#6D9886] hover:transform hover:scale-[1.02] transition-all"
                    }`}
                  >
                    <IconComponent className={`h-5 w-5 sm:h-6 sm:w-6 flex-shrink-0 transition-transform duration-300 ${
                      item.active ? "" : "group-hover:scale-110"
                    }`} />
                    <span className="font-['Roboto'] font-medium truncate">{item.name}</span>
                    {item.active && (
                      <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-1 h-6 sm:h-8 bg-white rounded-l-full"></div>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>

          <div className="p-3 sm:p-4 flex-shrink-0 border-t border-gray-100">
            <button 
              onClick={() => signOut({ callbackUrl: "/" })}
              className="group flex items-center space-x-3 sm:space-x-4 w-full px-3 sm:px-4 py-3 sm:py-4 text-[#666666] hover:bg-red-50 hover:text-red-600 rounded-xl sm:rounded-2xl transition-all duration-300 touch-manipulation min-h-[48px] sm:min-h-[56px] border border-transparent hover:border-red-200 text-sm sm:text-base"
            >
              <LogOut className="h-5 w-5 sm:h-6 sm:w-6 flex-shrink-0 transition-transform duration-300 group-hover:scale-110" />
              <span className="font-['Roboto'] font-medium">Sign Out</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Main Content - Fully Responsive */}
      <div className="flex-1 lg:ml-0 w-full min-w-0">
        {/* Professional Responsive Header with Safe Area */}
        <header className="bg-gradient-to-r from-white to-gray-50 shadow-lg border-b border-gray-200 sticky top-0 z-30 w-full">
          <div className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 md:py-6">
            {/* Title Section */}
            <div className="flex items-center justify-between mb-3 sm:mb-4 md:mb-6">
              <div className="flex items-center space-x-2 sm:space-x-3 md:space-x-4 min-w-0 flex-1">
                <button 
                  onClick={() => setSidebarOpen(true)} 
                  className="lg:hidden p-2 sm:p-3 text-gray-600 hover:text-[#6D9886] hover:bg-gray-100 rounded-lg sm:rounded-xl transition-all duration-200 touch-manipulation min-h-[44px] min-w-[44px] flex items-center justify-center"
                >
                  <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
                </button>
                <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
                  <div className="p-2 sm:p-2.5 md:p-3 bg-gradient-to-br from-[#6D9886] to-[#5a8070] rounded-lg sm:rounded-xl shadow-lg flex-shrink-0">
                    <DollarSign className="h-5 w-5 sm:h-6 sm:w-6 md:h-7 md:w-7 text-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h1 className="text-base sm:text-lg md:text-xl lg:text-2xl xl:text-3xl font-bold text-gray-900 font-['Poppins'] truncate">
                      Donations Management
                    </h1>
                    <p className="text-xs sm:text-sm text-gray-600 font-['Roboto'] mt-0.5 sm:mt-1 hidden sm:block truncate">
                      Manage and review all donation submissions
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Professional Responsive Controls Section */}
            <div className="space-y-3 sm:space-y-4">
              {/* Search Bar - Full Width on Mobile */}
              <div className="relative">
                <Search className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-gray-400 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Search donations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 sm:pl-12 pr-3 sm:pr-4 py-3 sm:py-4 border-2 border-gray-200 rounded-xl sm:rounded-2xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886]/20 font-['Roboto'] text-sm sm:text-base bg-white shadow-sm transition-all duration-200 touch-manipulation"
                />
              </div>

              {/* Responsive Filters and Actions Row */}
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 md:gap-4">
                {/* Filter Dropdowns */}
                <div className="flex flex-col xs:flex-row gap-2 sm:gap-3 flex-1">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 sm:px-4 py-3 sm:py-3.5 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886]/20 font-['Roboto'] text-sm sm:text-base bg-white shadow-sm transition-all duration-200 touch-manipulation min-h-[44px] flex-1"
                  >
                    <option value="all">📊 All Status</option>
                    <option value="pending">⏳ Pending</option>
                    <option value="accepted">✅ Accepted</option>
                    <option value="rejected">❌ Rejected</option>
                  </select>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="px-3 sm:px-4 py-3 sm:py-3.5 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886]/20 font-['Roboto'] text-sm sm:text-base bg-white shadow-sm transition-all duration-200 touch-manipulation min-h-[44px] flex-1"
                  >
                    <option value="all">🎁 All Types</option>
                    <option value="cash">💰 Cash Donations</option>
                    <option value="non-cash">📦 Non-Cash Donations</option>
                  </select>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col xs:flex-row gap-2 sm:gap-3">
                  <button 
                    onClick={() => {
                      setShowBannedUsers(true)
                      fetchBannedUsers()
                    }}
                    className="flex items-center justify-center space-x-2 px-3 sm:px-4 md:px-6 py-3 sm:py-3.5 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg sm:rounded-xl hover:from-red-700 hover:to-red-800 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 text-sm sm:text-base font-medium touch-manipulation min-h-[44px] flex-1 xs:flex-none"
                  >
                    <UserX className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                    <span className="font-['Roboto'] whitespace-nowrap">Banned Users</span>
                  </button>
                  <button 
                    onClick={exportDonationsToPDF}
                    disabled={exporting || donations.length === 0}
                    className="flex items-center justify-center space-x-2 px-3 sm:px-4 md:px-6 py-3 sm:py-3.5 bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white rounded-lg sm:rounded-xl hover:from-[#5a8070] hover:to-[#4a6b5a] transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-sm sm:text-base font-medium touch-manipulation min-h-[44px] flex-1 xs:flex-none"
                  >
                    {exporting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-b-2 border-white flex-shrink-0"></div>
                        <span className="font-['Roboto'] whitespace-nowrap">Exporting...</span>
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                        <span className="font-['Roboto'] whitespace-nowrap">Export PDF</span>
                      </>
                    )}
                  </button>
                  <button 
                    onClick={() => setShowChartsView(!showChartsView)}
                    className="flex items-center justify-center space-x-2 px-3 sm:px-4 md:px-6 py-3 sm:py-3.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg sm:rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 text-sm sm:text-base font-medium touch-manipulation min-h-[44px] flex-1 xs:flex-none"
                  >
                    <BarChart3 className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                    <span className="font-['Roboto'] whitespace-nowrap">{showChartsView ? 'Hide' : 'Show'} Charts</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Fully Responsive Donations Content with Safe Areas */}
        <main className="p-3 sm:p-4 md:p-5 lg:p-6 pb-24 sm:pb-28 md:pb-32 lg:pb-6 min-h-screen w-full">
          {/* Error Display */}
          {error && (
            <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-red-100 rounded-xl sm:rounded-2xl">
              <p className="text-sm sm:text-base text-red-800 font-['Roboto']">{error}</p>
            </div>
          )}


          {/* Professional Responsive Summary Cards */}
          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-5 lg:gap-6 mb-4 sm:mb-6 md:mb-8">
            {/* Total Donations Card */}
            <div className="bg-gradient-to-br from-white to-blue-50 rounded-xl sm:rounded-2xl shadow-lg border border-blue-100 p-4 sm:p-5 md:p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm text-gray-600 font-['Roboto'] mb-1">Total Donations</p>
                  <p className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 font-['Poppins'] mb-1 sm:mb-2">
                    {donations.length}
                  </p>
                  <div className="flex items-center text-xs sm:text-sm text-gray-500">
                    <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-blue-500 rounded-full mr-1.5 sm:mr-2 flex-shrink-0"></span>
                    <span className="truncate">All time</span>
                  </div>
                </div>
                <div className="p-2.5 sm:p-3 md:p-4 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl sm:rounded-2xl shadow-lg flex-shrink-0">
                  <Gift className="h-5 w-5 sm:h-6 sm:w-6 md:h-8 md:w-8 text-white" />
                </div>
              </div>
            </div>

            {/* Pending Review Card */}
            <div className="bg-gradient-to-br from-white to-yellow-50 rounded-xl sm:rounded-2xl shadow-lg border border-yellow-100 p-4 sm:p-5 md:p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm text-gray-600 font-['Roboto'] mb-1">Pending Review</p>
                  <p className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 font-['Poppins'] mb-1 sm:mb-2">
                    {donations.filter(d => d.status === 'pending').length}
                  </p>
                  <div className="flex items-center text-xs sm:text-sm text-gray-500">
                    <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-yellow-500 rounded-full mr-1.5 sm:mr-2 flex-shrink-0"></span>
                    <span className="truncate">Awaiting</span>
                  </div>
                </div>
                <div className="p-2.5 sm:p-3 md:p-4 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl sm:rounded-2xl shadow-lg flex-shrink-0">
                  <Clock className="h-5 w-5 sm:h-6 sm:w-6 md:h-8 md:w-8 text-white" />
                </div>
              </div>
            </div>

            {/* Total Cash Amount Card */}
            <div className="bg-gradient-to-br from-white to-green-50 rounded-xl sm:rounded-2xl shadow-lg border border-green-100 p-4 sm:p-5 md:p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 xs:col-span-2 lg:col-span-1">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm text-gray-600 font-['Roboto'] mb-1">Total Cash</p>
                  <p className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-gray-900 font-['Poppins'] mb-1 sm:mb-2 truncate">
                    LKR {donations
                      .filter(d => d.category === 'cash' && d.status === 'accepted')
                      .reduce((sum, d) => sum + (d.amount || 0), 0)
                      .toLocaleString()}
                  </p>
                  <div className="flex items-center text-xs sm:text-sm text-gray-500">
                    <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-500 rounded-full mr-1.5 sm:mr-2 flex-shrink-0"></span>
                    <span className="truncate">Accepted</span>
                  </div>
                </div>
                <div className="p-2.5 sm:p-3 md:p-4 bg-gradient-to-br from-green-500 to-green-600 rounded-xl sm:rounded-2xl shadow-lg flex-shrink-0">
                  <DollarSign className="h-5 w-5 sm:h-6 sm:w-6 md:h-8 md:w-8 text-white" />
                </div>
              </div>
            </div>
          </div>

          {/* Charts and Analytics Section */}
          {showChartsView && donations.length > 0 && (
            <div className="mb-6 space-y-4 sm:space-y-6">
              {/* Charts Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                
                {/* Donation Status Pie Chart */}
                <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 border border-gray-100">
                  <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-4 sm:mb-6 font-['Poppins'] flex items-center">
                    <Activity className="h-5 w-5 mr-2 text-[#6D9886]" />
                    Donation Status Distribution
                  </h3>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-8">
                    {/* Donut Chart */}
                    <div className="relative w-40 h-40 sm:w-48 sm:h-48">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                        {/* Background circle */}
                        <circle cx="50" cy="50" r="40" fill="none" stroke="#f3f4f6" strokeWidth="20" />
                        
                        {/* Accepted (Green) */}
                        {stats.accepted > 0 && (
                          <circle
                            cx="50"
                            cy="50"
                            r="40"
                            fill="none"
                            stroke="#10b981"
                            strokeWidth="20"
                            strokeDasharray={`${(stats.accepted / stats.total) * 251.2} 251.2`}
                            strokeDashoffset="0"
                          />
                        )}
                        
                        {/* Pending (Yellow) */}
                        {stats.pending > 0 && (
                          <circle
                            cx="50"
                            cy="50"
                            r="40"
                            fill="none"
                            stroke="#eab308"
                            strokeWidth="20"
                            strokeDasharray={`${(stats.pending / stats.total) * 251.2} 251.2`}
                            strokeDashoffset={`-${(stats.accepted / stats.total) * 251.2}`}
                          />
                        )}
                        
                        {/* Rejected (Red) */}
                        {stats.rejected > 0 && (
                          <circle
                            cx="50"
                            cy="50"
                            r="40"
                            fill="none"
                            stroke="#ef4444"
                            strokeWidth="20"
                            strokeDasharray={`${(stats.rejected / stats.total) * 251.2} 251.2`}
                            strokeDashoffset={`-${((stats.accepted + stats.pending) / stats.total) * 251.2}`}
                          />
                        )}
                      </svg>
                      
                      {/* Center text */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl sm:text-3xl font-bold text-gray-900 font-['Poppins']">{stats.total}</span>
                        <span className="text-xs sm:text-sm text-gray-600 font-['Roboto']">Total</span>
                      </div>
                    </div>
                    
                    {/* Legend */}
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <div className="w-4 h-4 bg-green-500 rounded"></div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 font-['Poppins']">Accepted</p>
                          <p className="text-xs text-gray-600 font-['Roboto']">{stats.accepted} ({stats.total > 0 ? Math.round((stats.accepted / stats.total) * 100) : 0}%)</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 font-['Poppins']">Pending</p>
                          <p className="text-xs text-gray-600 font-['Roboto']">{stats.pending} ({stats.total > 0 ? Math.round((stats.pending / stats.total) * 100) : 0}%)</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-4 h-4 bg-red-500 rounded"></div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 font-['Poppins']">Rejected</p>
                          <p className="text-xs text-gray-600 font-['Roboto']">{stats.rejected} ({stats.total > 0 ? Math.round((stats.rejected / stats.total) * 100) : 0}%)</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Cash vs Non-Cash Bar Chart */}
                <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 border border-gray-100">
                  <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-4 sm:mb-6 font-['Poppins'] flex items-center">
                    <Gift className="h-5 w-5 mr-2 text-[#6D9886]" />
                    Donation Type Distribution
                  </h3>
                  <div className="space-y-6">
                    {/* Cash Donations */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <DollarSign className="h-4 w-4 text-green-600" />
                          <span className="text-sm font-medium text-gray-900 font-['Poppins']">Cash Donations</span>
                        </div>
                        <span className="text-sm font-bold text-green-600 font-['Poppins']">{stats.cash}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-4">
                        <div
                          className="bg-gradient-to-r from-green-500 to-green-600 h-4 rounded-full transition-all duration-500"
                          style={{ width: `${stats.total > 0 ? (stats.cash / stats.total) * 100 : 0}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-600 mt-1 font-['Roboto']">
                        {stats.total > 0 ? Math.round((stats.cash / stats.total) * 100) : 0}% of total donations
                      </p>
                    </div>
                    
                    {/* Non-Cash Donations */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <Gift className="h-4 w-4 text-blue-600" />
                          <span className="text-sm font-medium text-gray-900 font-['Poppins']">Non-Cash Donations</span>
                        </div>
                        <span className="text-sm font-bold text-blue-600 font-['Poppins']">{stats.nonCash}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-4">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-blue-600 h-4 rounded-full transition-all duration-500"
                          style={{ width: `${stats.total > 0 ? (stats.nonCash / stats.total) * 100 : 0}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-600 mt-1 font-['Roboto']">
                        {stats.total > 0 ? Math.round((stats.nonCash / stats.total) * 100) : 0}% of total donations
                      </p>
                    </div>

                    {/* Total Cash Amount */}
                    <div className="pt-4 border-t border-gray-200">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 font-['Roboto']">Total Cash Collected:</span>
                        <span className="text-lg font-bold text-green-600 font-['Poppins']">LKR {stats.totalCashAmount.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Monthly Trend Chart */}
              {stats.monthlyDonations.length > 0 && (
                <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 border border-gray-100">
                  <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-4 sm:mb-6 font-['Poppins'] flex items-center">
                    <Calendar className="h-5 w-5 mr-2 text-[#6D9886]" />
                    Monthly Donation Trends (Last 6 Months)
                  </h3>
                  <div className="space-y-4">
                    {stats.monthlyDonations.map((monthData, index) => {
                      const maxCount = Math.max(...stats.monthlyDonations.map(m => m.count), 1)
                      const maxAmount = Math.max(...stats.monthlyDonations.map(m => m.amount), 1)
                      return (
                        <div key={index} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-700 font-['Poppins'] w-24">{monthData.month}</span>
                            <div className="flex-1 mx-4">
                              <div className="w-full bg-gray-200 rounded-full h-8 overflow-hidden">
                                <div className="h-full flex">
                                  <div
                                    className="bg-gradient-to-r from-[#6D9886] to-[#5a8070] flex items-center justify-end pr-2 transition-all duration-500"
                                    style={{ width: `${(monthData.count / maxCount) * 100}%` }}
                                  >
                                    <span className="text-xs font-bold text-white">{monthData.count}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <span className="text-xs font-bold text-green-600 font-['Poppins'] w-32 text-right">
                              LKR {monthData.amount.toLocaleString()}
                            </span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                  <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between text-xs text-gray-600">
                    <span className="font-['Roboto']">📊 Count of donations per month</span>
                    <span className="font-['Roboto']">💰 Total cash amount (accepted)</span>
                  </div>
                </div>
              )}
            </div>
          )}


          {/* Responsive Donations Table */}
          <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg overflow-hidden">
            {loading ? (
              <div className="p-6 sm:p-8 md:p-12 text-center">
                <div className="inline-block animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 md:h-10 md:w-10 border-b-2 border-[#6D9886]"></div>
                <p className="mt-2 sm:mt-3 text-sm sm:text-base text-[#666666]">Loading donations...</p>
              </div>
            ) : (
              <>
                {/* Professional Responsive Mobile View - Cards */}
                <div className="block lg:hidden">
                  {filteredDonations.length === 0 ? (
                    <div className="p-6 sm:p-8 md:p-12 text-center">
                      <div className="mx-auto w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-gray-100 rounded-full flex items-center justify-center mb-3 sm:mb-4">
                        <Gift className="h-7 w-7 sm:h-8 sm:w-8 md:h-10 md:w-10 text-gray-400" />
                      </div>
                      <h3 className="text-base sm:text-lg md:text-xl font-semibold text-gray-900 font-['Poppins'] mb-2">
                        No donations found
                      </h3>
                      <p className="text-sm sm:text-base text-gray-600 font-['Roboto']">
                        Try adjusting your search or filter criteria
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3 sm:space-y-4 p-3 sm:p-4">
                      {filteredDonations.map((donation, index) => (
                        <div
                          key={donation._id}
                          className="bg-white rounded-xl sm:rounded-2xl shadow-lg border border-gray-100 p-4 sm:p-5 md:p-6 hover:shadow-xl transition-all duration-300 animate-fade-in-up touch-manipulation"
                          style={{ animationDelay: `${index * 0.05}s` }}
                        >
                          {/* Header with Donor Info */}
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center space-x-2 mb-2">
                                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-[#6D9886] to-[#5a8070] rounded-full flex items-center justify-center">
                                  <span className="text-white font-bold text-sm sm:text-base">
                                    {donation.firstName.charAt(0)}{donation.lastName.charAt(0)}
                                  </span>
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center space-x-2">
                                    <p className="font-semibold text-gray-900 font-['Poppins'] text-sm sm:text-base truncate">
                                      {donation.firstName} {donation.lastName}
                                    </p>
                                    {donation.isBanned && (
                                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800 border border-red-200">
                                        <Ban className="h-3 w-3 mr-1" />
                                        Banned
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs sm:text-sm text-gray-600 font-['Roboto'] truncate">{donation.email}</p>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2 ml-3">
                              {getStatusIcon(donation.status)}
                              <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(donation.status)}`}>
                                {donation.status.charAt(0).toUpperCase() + donation.status.slice(1)}
                              </span>
                            </div>
                          </div>

                          {/* Donation Details */}
                          <div className="space-y-3 mb-4">
                            <div className="flex items-center space-x-3">
                              <div className={`p-2 rounded-lg ${donation.category === 'cash' ? 'bg-green-100' : 'bg-blue-100'}`}>
                                {donation.category === 'cash' ? (
                                  <DollarSign className="h-4 w-4 text-green-600" />
                                ) : (
                                  <Gift className="h-4 w-4 text-blue-600" />
                                )}
                              </div>
                              <div className="flex-1">
                                <span className="text-sm font-medium text-gray-900 font-['Roboto'] capitalize">
                                  {donation.category === 'cash' ? 'Cash Donation' : 'Non-Cash Donation'}
                                </span>
                                {donation.category === 'cash' ? (
                                  <p className="font-bold font-['Poppins'] text-green-600 text-sm sm:text-base">
                                    {donation.currency} {donation.amount?.toLocaleString()}
                                  </p>
                                ) : (
                                  <div>
                                    {donation.items && donation.items.slice(0, 2).map((item, idx) => (
                                      <p key={idx} className="text-xs sm:text-sm text-gray-700 font-['Roboto']">
                                        • {item.name}
                                      </p>
                                    ))}
                                    {donation.items && donation.items.length > 2 && (
                                      <p className="text-xs text-gray-500 font-['Roboto']">
                                        +{donation.items.length - 2} more items
                                      </p>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-2 text-xs sm:text-sm text-gray-500">
                              <Calendar className="h-3 w-3 sm:h-4 sm:w-4" />
                              <span className="font-['Roboto']">
                                {new Date(donation.submittedAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>

                          {/* Responsive Action Buttons */}
                          <div className="pt-3 sm:pt-4 border-t border-gray-100">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-1.5 sm:space-x-2">
                                <button 
                                  onClick={() => {
                                    setSelectedDonation(donation)
                                    setShowDetailsModal(true)
                                  }}
                                  className="flex items-center space-x-1 px-2.5 sm:px-3 py-2 sm:py-2.5 text-[#6D9886] hover:bg-[#6D9886] hover:bg-opacity-10 rounded-lg sm:rounded-xl transition-all duration-200 touch-manipulation min-h-[40px]"
                                >
                                  <Eye className="h-4 w-4 sm:h-4 sm:w-4 flex-shrink-0" />
                                  <span className="text-xs sm:text-sm font-medium">View</span>
                                </button>
                                <button 
                                  onClick={() => {
                                    setSelectedDonation(donation)
                                    setShowUpdateModal(true)
                                  }}
                                  className="flex items-center space-x-1 px-2.5 sm:px-3 py-2 sm:py-2.5 text-blue-600 hover:bg-blue-50 rounded-lg sm:rounded-xl transition-all duration-200 touch-manipulation min-h-[40px]"
                                >
                                  <Edit className="h-4 w-4 sm:h-4 sm:w-4 flex-shrink-0" />
                                  <span className="text-xs sm:text-sm font-medium">Edit</span>
                                </button>
                              </div>
                              <button 
                                onClick={() => deleteDonation(donation._id)}
                                className="flex items-center space-x-1 px-2.5 sm:px-3 py-2 sm:py-2.5 text-red-600 hover:bg-red-50 rounded-lg sm:rounded-xl transition-all duration-200 touch-manipulation min-h-[40px]"
                              >
                                <Trash2 className="h-4 w-4 sm:h-4 sm:w-4 flex-shrink-0" />
                                <span className="text-xs sm:text-sm font-medium">Delete</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Professional Desktop View - Table */}
                <div className="hidden lg:block">
                  <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                      <table className="w-full table-auto" style={{ minWidth: '1100px' }}>
                      <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                        <tr>
                          <th className="px-4 py-4 text-left text-sm font-bold text-gray-900 font-['Poppins'] uppercase tracking-wider" style={{ width: '20%' }}>
                            Donor Information
                          </th>
                          <th className="px-4 py-4 text-left text-sm font-bold text-gray-900 font-['Poppins'] uppercase tracking-wider" style={{ width: '12%' }}>
                            Type
                          </th>
                          <th className="px-4 py-4 text-left text-sm font-bold text-gray-900 font-['Poppins'] uppercase tracking-wider" style={{ width: '15%' }}>
                            Amount/Items
                          </th>
                          <th className="px-4 py-4 text-left text-sm font-bold text-gray-900 font-['Poppins'] uppercase tracking-wider" style={{ width: '12%' }}>
                            Date
                          </th>
                          <th className="px-4 py-4 text-left text-sm font-bold text-gray-900 font-['Poppins'] uppercase tracking-wider" style={{ width: '10%' }}>
                            Status
                          </th>
                          <th className="px-4 py-4 text-center text-sm font-bold text-gray-900 font-['Poppins'] uppercase tracking-wider" style={{ width: '150px', minWidth: '150px' }}>
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-100">
                        {filteredDonations.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="px-6 py-16 text-center">
                              <div className="flex flex-col items-center">
                                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                  <Gift className="h-8 w-8 text-gray-400" />
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 font-['Poppins'] mb-2">
                                  No donations found
                                </h3>
                                <p className="text-sm text-gray-600 font-['Roboto']">
                                  Try adjusting your search or filter criteria
                                </p>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          filteredDonations.map((donation, index) => (
                            <tr
                              key={donation._id}
                              className="hover:bg-gray-50 transition-all duration-200 animate-fade-in-up group"
                              style={{ animationDelay: `${index * 0.05}s` }}
                            >
                              <td className="px-4 py-5">
                                <div className="flex items-center space-x-3">
                                  <div className="w-10 h-10 bg-gradient-to-br from-[#6D9886] to-[#5a8070] rounded-full flex items-center justify-center flex-shrink-0">
                                    <span className="text-white font-bold text-sm">
                                      {donation.firstName.charAt(0)}{donation.lastName.charAt(0)}
                                    </span>
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center space-x-2">
                                      <p className="font-semibold text-gray-900 font-['Poppins'] text-sm truncate">
                                        {donation.firstName} {donation.lastName}
                                      </p>
                                      {donation.isBanned && (
                                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800 border border-red-200 flex-shrink-0">
                                          <Ban className="h-3 w-3 mr-1" />
                                          Banned
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-sm text-gray-600 font-['Roboto'] truncate">{donation.email}</p>
                                    {donation.phone && (
                                      <p className="text-xs text-gray-500 font-['Roboto'] truncate">{donation.phone}</p>
                                    )}
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-5">
                                <div className="flex items-center space-x-2">
                                  <div className={`p-2 rounded-lg flex-shrink-0 ${donation.category === 'cash' ? 'bg-green-100' : 'bg-blue-100'}`}>
                                    {donation.category === 'cash' ? (
                                      <DollarSign className="h-4 w-4 text-green-600" />
                                    ) : (
                                      <Gift className="h-4 w-4 text-blue-600" />
                                    )}
                                  </div>
                                  <div>
                                    <span className="font-medium text-gray-900 font-['Roboto'] capitalize text-sm">
                                      {donation.category === 'cash' ? 'Cash' : 'Non-Cash'}
                                    </span>
                                    {donation.category === 'cash' && donation.donationType && (
                                      <p className="text-xs text-gray-500 font-['Roboto'] mt-1 capitalize">
                                        {donation.donationType}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-5">
                                {donation.category === 'cash' ? (
                                  <div>
                                    <span className="font-bold font-['Poppins'] text-green-600 text-sm">
                                      {donation.currency} {donation.amount?.toLocaleString()}
                                    </span>
                                  </div>
                                ) : (
                                  <div>
                                    {donation.items && donation.items.slice(0, 1).map((item, idx) => (
                                      <p key={idx} className="text-sm text-gray-700 font-['Roboto'] truncate">
                                        • {item.name}
                                      </p>
                                    ))}
                                    {donation.items && donation.items.length > 1 && (
                                      <p className="text-xs text-gray-500 font-['Roboto']">
                                        +{donation.items.length - 1} more
                                      </p>
                                    )}
                                  </div>
                                )}
                              </td>
                              <td className="px-4 py-5">
                                <div className="flex items-center space-x-2">
                                  <Calendar className="h-4 w-4 text-gray-400 flex-shrink-0" />
                                  <span className="text-sm text-gray-700 font-['Roboto']">
                                    {new Date(donation.submittedAt).toLocaleDateString()}
                                  </span>
                                </div>
                              </td>
                              <td className="px-4 py-5">
                                <div className="flex items-center space-x-2">
                                  {getStatusIcon(donation.status)}
                                  <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(donation.status)}`}>
                                    {donation.status.charAt(0).toUpperCase() + donation.status.slice(1)}
                                  </span>
                                </div>
                              </td>
                              <td className="px-4 py-5" style={{ width: '150px', minWidth: '150px' }}>
                                <div className="flex items-center justify-center gap-2">
                                  <button 
                                    onClick={() => {
                                      setSelectedDonation(donation)
                                      setShowDetailsModal(true)
                                    }}
                                    className="p-2 text-[#6D9886] hover:bg-[#6D9886] hover:bg-opacity-10 rounded-lg transition-all duration-200 hover:scale-110"
                                    title="View Details"
                                  >
                                    <Eye className="h-5 w-5" />
                                  </button>
                                  <button 
                                    onClick={() => {
                                      setSelectedDonation(donation)
                                      setShowUpdateModal(true)
                                    }}
                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200 hover:scale-110"
                                    title="Update Status"
                                  >
                                    <Edit className="h-5 w-5" />
                                  </button>
                                  <button 
                                    onClick={() => deleteDonation(donation._id)}
                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 hover:scale-110"
                                    title="Delete Donation"
                                  >
                                    <Trash2 className="h-5 w-5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                    </div>
                  </div>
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

      {/* Responsive Donation Details Modal */}
      {showDetailsModal && selectedDonation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-2 sm:p-3 md:p-4">
          <div className="bg-white rounded-xl sm:rounded-2xl max-w-4xl w-full max-h-[95vh] sm:max-h-[92vh] md:max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-3 sm:p-4 md:p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
              <h2 className="text-base sm:text-lg md:text-xl font-bold text-[#1C1C1C] font-['Poppins']">Donation Details</h2>
              <button 
                onClick={() => {
                  setShowDetailsModal(false)
                  setSelectedDonation(null)
                }}
                className="text-[#666666] hover:text-[#1C1C1C] p-2 rounded-lg hover:bg-gray-100 transition-all touch-manipulation min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <X className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
            </div>
            
            <div className="p-3 sm:p-4 md:p-6">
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
                      <div className="flex items-center space-x-2">
                        <p className="font-semibold text-[#1C1C1C] font-['Poppins']">
                          {selectedDonation.firstName} {selectedDonation.lastName}
                        </p>
                        {selectedDonation.isBanned && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
                            <Ban className="h-3 w-3 mr-1" />
                            Banned
                          </span>
                        )}
                      </div>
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

              {/* Action Buttons */}
              <div className="mt-6 space-y-4">
                <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins'] flex items-center space-x-2">
                  <Settings className="h-5 w-5" />
                  <span>Actions</span>
                </h3>
                <div className="bg-[#F6F6F6] p-4 rounded-xl">
                  <div className="flex flex-col sm:flex-row gap-3">
                    {/* Accept/Reject Buttons */}
                    {selectedDonation.status === 'pending' && (
                      <>
                        <button
                          onClick={() => {
                            const confirmed = window.confirm(
                              `✅ CONFIRM DONATION ACCEPTANCE\n\n` +
                              `Donor: ${selectedDonation.firstName} ${selectedDonation.lastName}\n` +
                              `Email: ${selectedDonation.email}\n` +
                              `Amount: ${selectedDonation.category === 'cash' ? `${selectedDonation.currency} ${selectedDonation.amount?.toLocaleString()}` : `${selectedDonation.items?.length || 0} items`}\n\n` +
                              `This will mark the donation as accepted.\nAre you sure you want to proceed?`
                            )
                            if (confirmed) {
                              updateDonationStatus(selectedDonation._id, 'accepted', '')
                              // Show success message
                              const successDiv = document.createElement('div')
                              successDiv.className = 'fixed top-4 right-4 z-50 bg-green-600 text-white px-6 py-4 rounded-lg shadow-lg flex items-center space-x-3 animate-slide-in-right'
                              successDiv.innerHTML = `
                                <div class="flex items-center space-x-2">
                                  <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                                  </svg>
                                  <span class="font-medium">Donation Successfully Accepted</span>
                                </div>
                              `
                              document.body.appendChild(successDiv)
                              setTimeout(() => successDiv.remove(), 4000)
                            }
                          }}
                          className="flex items-center justify-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-['Roboto']"
                        >
                          <Check className="h-4 w-4" />
                          <span>Accept Donation</span>
                        </button>
                        <button
                          onClick={() => {
                            const confirmed = window.confirm(
                              `❌ CONFIRM DONATION REJECTION\n\n` +
                              `Donor: ${selectedDonation.firstName} ${selectedDonation.lastName}\n` +
                              `Email: ${selectedDonation.email}\n` +
                              `Amount: ${selectedDonation.category === 'cash' ? `${selectedDonation.currency} ${selectedDonation.amount?.toLocaleString()}` : `${selectedDonation.items?.length || 0} items`}\n\n` +
                              `This will mark the donation as rejected.\nAre you sure you want to proceed?`
                            )
                            if (confirmed) {
                              updateDonationStatus(selectedDonation._id, 'rejected', '')
                              // Show success message
                              const successDiv = document.createElement('div')
                              successDiv.className = 'fixed top-4 right-4 z-50 bg-orange-600 text-white px-6 py-4 rounded-lg shadow-lg flex items-center space-x-3 animate-slide-in-right'
                              successDiv.innerHTML = `
                                <div class="flex items-center space-x-2">
                                  <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                                  </svg>
                                  <span class="font-medium">Donation Successfully Rejected</span>
                                </div>
                              `
                              document.body.appendChild(successDiv)
                              setTimeout(() => successDiv.remove(), 4000)
                            }
                          }}
                          className="flex items-center justify-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-['Roboto']"
                        >
                          <XCircle className="h-4 w-4" />
                          <span>Reject Donation</span>
                        </button>
                      </>
                    )}
                    
                    {/* Ban User Button - Only show if not banned */}
                    {!selectedDonation.isBanned && (
                      <div className="flex flex-col sm:flex-row gap-2">
                        <button
                          onClick={() => openBanModal(selectedDonation)}
                          className="flex items-center justify-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-['Roboto']"
                        >
                          <Ban className="h-4 w-4" />
                          <span>Ban Donor</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Responsive Update Status Modal */}
      {showUpdateModal && selectedDonation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-2 sm:p-3 md:p-4">
          <div className="bg-white rounded-xl sm:rounded-2xl max-w-md w-full mx-3 sm:mx-4 max-h-[95vh] overflow-y-auto">
            <div className="flex items-center justify-between p-3 sm:p-4 md:p-6 border-b border-gray-200 sticky top-0 bg-white">
              <h2 className="text-base sm:text-lg md:text-xl font-bold text-[#1C1C1C] font-['Poppins']">Update Status</h2>
              <button 
                onClick={() => {
                  setShowUpdateModal(false)
                  setSelectedDonation(null)
                  setUpdateStatus('')
                  setAdminNotes('')
                }}
                className="text-[#666666] hover:text-[#1C1C1C] p-2 rounded-lg hover:bg-gray-100 transition-all touch-manipulation min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <X className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
            </div>
            
            <div className="p-3 sm:p-4 md:p-6">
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

      {/* Responsive Ban Reason Modal */}
      {showBanModal && donorToBan && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-2 sm:p-3 md:p-4">
          <div className="bg-white rounded-xl sm:rounded-2xl max-w-md w-full mx-3 sm:mx-4 max-h-[95vh] overflow-y-auto">
            <div className="flex items-center justify-between p-3 sm:p-4 md:p-6 border-b border-gray-200 sticky top-0 bg-white">
              <h2 className="text-base sm:text-lg md:text-xl font-bold text-[#1C1C1C] font-['Poppins']">Ban Donor</h2>
              <button 
                onClick={() => {
                  setShowBanModal(false)
                  setDonorToBan(null)
                  setBanReason('')
                }}
                className="text-[#666666] hover:text-[#1C1C1C] p-2 rounded-lg hover:bg-gray-100 transition-all touch-manipulation min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <X className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
            </div>
            
            <div className="p-3 sm:p-4 md:p-6">
              <div className="space-y-4">
                {/* Donor Info */}
                <div className="bg-[#F6F6F6] p-4 rounded-xl">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="p-2 bg-orange-100 rounded-full">
                      <Ban className="h-5 w-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-[#1C1C1C] font-['Poppins']">
                        {donorToBan.firstName} {donorToBan.lastName}
                      </p>
                      <p className="text-sm text-[#666666] font-['Roboto']">{donorToBan.email}</p>
                    </div>
                  </div>
                  <p className="text-sm text-orange-700 bg-orange-50 p-3 rounded-lg">
                    ⚠️ This donor will be banned from making future donations and will receive an email notification.
                  </p>
                </div>

                {/* Ban Reason Input */}
                <div>
                  <label className="block text-sm font-semibold text-[#1C1C1C] font-['Poppins'] mb-2">
                    Ban Reason <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={banReason}
                    onChange={(e) => setBanReason(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200 font-['Roboto'] resize-none"
                    rows={4}
                    placeholder="Provide a detailed reason for banning this donor (this will be sent in the email notification)..."
                    required
                  />
                  <p className="text-xs text-[#666666] mt-1">
                    This reason will be included in the email notification sent to the donor.
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center space-x-3 pt-4">
                  <button
                    onClick={banUser}
                    disabled={!banReason.trim()}
                    className="flex-1 bg-gradient-to-r from-orange-600 to-orange-700 text-white py-3 px-4 rounded-lg hover:from-orange-700 hover:to-orange-800 transition-colors font-['Roboto'] font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Ban Donor & Send Email
                  </button>
                  <button
                    onClick={() => {
                      setShowBanModal(false)
                      setDonorToBan(null)
                      setBanReason('')
                    }}
                    className="flex-1 bg-[#E5E5E5] text-[#1C1C1C] py-3 px-4 rounded-lg hover:bg-[#D5D5D5] transition-colors font-['Roboto'] font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Responsive Banned Users Modal */}
      {showBannedUsers && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-2 sm:p-3 md:p-4">
          <div className="bg-white rounded-xl sm:rounded-2xl max-w-4xl w-full max-h-[95vh] sm:max-h-[92vh] md:max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-3 sm:p-4 md:p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
              <h2 className="text-base sm:text-lg md:text-xl font-bold text-[#1C1C1C] font-['Poppins']">Banned Donors</h2>
              <button 
                onClick={() => {
                  setShowBannedUsers(false)
                  setBannedUsers([])
                }}
                className="text-[#666666] hover:text-[#1C1C1C] p-2 rounded-lg hover:bg-gray-100 transition-all touch-manipulation min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <X className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
            </div>
            
            <div className="p-3 sm:p-4 md:p-6">
              {loadingBannedUsers ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-[#6D9886]"></div>
                  <p className="mt-2 text-sm sm:text-base text-[#666666]">Loading banned users...</p>
                </div>
              ) : bannedUsers.length === 0 ? (
                <div className="text-center py-8 text-[#666666] font-['Roboto']">
                  No banned users found.
                </div>
              ) : (
                <div className="space-y-4">
                  {bannedUsers.map((user, index) => (
                    <div
                      key={user._id}
                      className="bg-[#F6F6F6] rounded-xl p-4 border border-[#E5E5E5]"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <div className="p-2 bg-red-100 rounded-full">
                              <UserX className="h-5 w-5 text-red-600" />
                            </div>
                            <div className="flex-1">
                              <p className="font-semibold text-[#1C1C1C] font-['Poppins']">
                                {user.donorName || user.name || 'Unknown'}
                              </p>
                              <p className="text-sm text-[#666666] font-['Roboto']">{user.email}</p>
                            </div>
                          </div>
                          {user.reason && (
                            <div className="mt-3 p-3 bg-red-50 border-l-4 border-red-500 rounded">
                              <p className="text-xs font-semibold text-red-800 mb-1">Ban Reason:</p>
                              <p className="text-sm text-red-700 font-['Roboto']">{user.reason}</p>
                            </div>
                          )}
                          <div className="mt-2 flex items-center space-x-4 text-xs text-[#666666] font-['Roboto']">
                            <span>Banned: {new Date(user.bannedAt).toLocaleDateString()}</span>
                            {user.bannedBy && (
                              <span>By: {user.bannedBy.name || user.bannedBy.email}</span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => unbanUser(user.email)}
                            className="flex items-center space-x-1 px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                          >
                            <Shield className="h-3 w-3" />
                            <span>Unban</span>
                          </button>
                        </div>
                      </div>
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



