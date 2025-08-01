"use client"
import { useState } from "react"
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
  const { data: session } = useSession()

  // Mock data for different record types
  const medicalRecords = [
    {
      id: 1,
      petName: "Buddy",
      ownerName: "John Smith",
      recordType: "Vaccination",
      date: "2024-02-10",
      veterinarian: "Dr. Sarah Mitchell",
      description: "Annual rabies vaccination",
      status: "Completed",
    },
    {
      id: 2,
      petName: "Luna",
      ownerName: "Emily Davis",
      recordType: "Surgery",
      date: "2024-02-08",
      veterinarian: "Dr. Michael Chen",
      description: "Spay surgery - successful",
      status: "Completed",
    },
    {
      id: 3,
      petName: "Max",
      ownerName: "Robert Wilson",
      recordType: "Checkup",
      date: "2024-02-12",
      veterinarian: "Dr. Sarah Mitchell",
      description: "Routine wellness examination",
      status: "Scheduled",
    },
  ]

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

  const financialRecords = [
    {
      id: 1,
      type: "Adoption Fee",
      amount: 250,
      date: "2024-01-25",
      description: "Charlie adoption fee - Sarah Johnson",
      category: "Income",
      status: "Completed",
    },
    {
      id: 2,
      type: "Medical Expense",
      amount: -150,
      date: "2024-02-08",
      description: "Luna spay surgery supplies",
      category: "Expense",
      status: "Completed",
    },
    {
      id: 3,
      type: "Donation",
      amount: 500,
      date: "2024-02-10",
      description: "Monthly donation - Pet Lovers Foundation",
      category: "Income",
      status: "Completed",
    },
  ]

  const getCurrentRecords = () => {
    switch (activeTab) {
      case "medical":
        return medicalRecords
      case "adoption":
        return adoptionRecords
      case "financial":
        return financialRecords
      default:
        return []
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "Completed":
        return "bg-green-100 text-green-800"
      case "Scheduled":
        return "bg-blue-100 text-blue-800"
      case "Approved":
        return "bg-yellow-100 text-yellow-800"
      case "Pending":
        return "bg-orange-100 text-orange-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const sidebarItems = [
    { name: "Dashboard", href: "/admin/dashboard", icon: BarChart3 },
    { name: "Pet Management", href: "/admin/pets", icon: Heart },
    { name: "Appointments", href: "/admin/appointments", icon: Calendar },
    { name: "Records", href: "/admin/records", icon: Activity, active: true },
    { name: "Users & Staff", href: "/admin/users", icon: Users },
    { name: "Settings", href: "/admin/settings", icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex">
      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b">
          <Link href="/" className="flex items-center space-x-2">
            <Heart className="h-8 w-8 text-[#6D9886]" />
            <span className="text-xl font-bold text-[#1C1C1C] font-['Poppins']">City Pet Animal Hospital</span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-[#666666] hover:text-[#6D9886]">
            <X className="h-6 w-6" />
          </button>
        </div>

        <nav className="mt-8">
          <div className="px-6 mb-6">
            <div className="flex items-center space-x-3">
              <Image
                src="/placeholder.svg?height=40&width=40"
                alt="Admin Avatar"
                width={40}
                height={40}
                className="rounded-full"
              />
              <div>
                <p className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">{session?.user?.name || "Admin"}</p>
                <p className="text-xs text-[#666666] font-['Roboto']">Super Administrator</p>
              </div>
            </div>
          </div>

          <ul className="space-y-2 px-4">
            {sidebarItems.map((item) => {
              const IconComponent = item.icon
              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
                      item.active ? "bg-[#6D9886] text-white" : "text-[#666666] hover:bg-[#F6F6F6] hover:text-[#6D9886]"
                    }`}
                  >
                    <IconComponent className="h-5 w-5" />
                    <span className="font-['Roboto']">{item.name}</span>
                  </Link>
                </li>
              )
            })}
          </ul>

          <div className="absolute bottom-4 left-4 right-4">
            <button 
              onClick={() => signOut({ callbackUrl: "/" })}
              className="flex items-center space-x-3 w-full px-4 py-3 text-[#666666] hover:bg-[#F6F6F6] hover:text-red-500 rounded-xl transition-colors"
            >
              <LogOut className="h-5 w-5" />
              <span className="font-['Roboto']">Sign Out</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:ml-0">
        {/* Top Bar */}
        <header className="bg-white shadow-sm border-b h-16 flex items-center justify-between px-6">
          <div className="flex items-center space-x-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-[#666666] hover:text-[#6D9886]">
              <Menu className="h-6 w-6" />
            </button>
            <h1 className="text-2xl font-bold text-[#1C1C1C] font-['Poppins']">Records Management</h1>
          </div>

          <div className="flex items-center space-x-4">
            <button className="flex items-center space-x-2 px-4 py-2 border border-[#E5E5E5] rounded-lg hover:bg-[#F6F6F6] transition-colors">
              <Download className="h-4 w-4" />
              <span className="font-['Roboto']">Export Records</span>
            </button>
            <button className="bg-[#6D9886] text-white px-4 py-2 rounded-lg hover:bg-[#5a8070] transition-all flex items-center space-x-2">
              <Plus className="h-4 w-4" />
              <span className="font-['Roboto']">Add Record</span>
            </button>
          </div>
        </header>

        {/* Records Content */}
        <main className="p-6">
          {/* Tab Navigation */}
          <div className="bg-white rounded-2xl shadow-lg mb-6">
            <div className="border-b border-[#E5E5E5]">
              <nav className="flex space-x-8 px-6">
                {[
                  { id: "medical", name: "Medical Records", icon: Activity },
                  { id: "adoption", name: "Adoption Records", icon: Heart },
                  { id: "financial", name: "Financial Records", icon: DollarSign },
                ].map((tab) => {
                  const IconComponent = tab.icon
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center space-x-2 py-4 border-b-2 font-semibold transition-colors ${
                        activeTab === tab.id
                          ? "border-[#6D9886] text-[#6D9886]"
                          : "border-transparent text-[#666666] hover:text-[#6D9886]"
                      }`}
                    >
                      <IconComponent className="h-5 w-5" />
                      <span className="font-['Roboto']">{tab.name}</span>
                    </button>
                  )
                })}
              </nav>
            </div>

            {/* Filters */}
            <div className="p-6">
              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#666666]" />
                  <input
                    type="text"
                    placeholder="Search records..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] w-full"
                  />
                </div>
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                  <option value="year">This Year</option>
                </select>
                <button className="flex items-center space-x-2 px-4 py-2 border border-[#E5E5E5] rounded-lg hover:bg-[#F6F6F6] transition-colors">
                  <Filter className="h-4 w-4" />
                  <span className="font-['Roboto']">More Filters</span>
                </button>
              </div>
            </div>
          </div>

          {/* Records Table */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[#F6F6F6]">
                  <tr>
                    {activeTab === "medical" && (
                      <>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                          Pet & Owner
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                          Record Type
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                          Date
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                          Veterinarian
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                          Status
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                          Actions
                        </th>
                      </>
                    )}
                    {activeTab === "adoption" && (
                      <>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                          Pet & Adopter
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                          Application Date
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                          Adoption Date
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                          Fee
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                          Status
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                          Actions
                        </th>
                      </>
                    )}
                    {activeTab === "financial" && (
                      <>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                          Type
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                          Amount
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                          Date
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                          Description
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                          Category
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                          Actions
                        </th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]">
                  {getCurrentRecords().map((record, index) => (
                    <tr
                      key={record.id}
                      className="hover:bg-[#FAFAFA] transition-colors animate-fade-in-up"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      {activeTab === "medical" && (
                        <>
                          <td className="px-6 py-4">
                            <div>
                              <p className="font-semibold text-[#1C1C1C] font-['Poppins']">{record.petName}</p>
                              <p className="text-sm text-[#666666] font-['Roboto']">{record.ownerName}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-[#333333] font-['Roboto']">{record.recordType}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-[#333333] font-['Roboto']">{record.date}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-[#333333] font-['Roboto']">{record.veterinarian}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(record.status)}`}
                            >
                              {record.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-2">
                              <button className="p-2 text-[#6D9886] hover:bg-[#6D9886] hover:bg-opacity-10 rounded-lg transition-colors">
                                <Eye className="h-4 w-4" />
                              </button>
                              <button className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                                <Edit className="h-4 w-4" />
                              </button>
                              <button className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </>
                      )}
                      {activeTab === "adoption" && (
                        <>
                          <td className="px-6 py-4">
                            <div>
                              <p className="font-semibold text-[#1C1C1C] font-['Poppins']">{record.petName}</p>
                              <p className="text-sm text-[#666666] font-['Roboto']">{record.adopter}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-[#333333] font-['Roboto']">{record.applicationDate}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-[#333333] font-['Roboto']">{record.adoptionDate || "Pending"}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="font-semibold text-[#6D9886] font-['Poppins']">${record.fee}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(record.status)}`}
                            >
                              {record.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-2">
                              <button className="p-2 text-[#6D9886] hover:bg-[#6D9886] hover:bg-opacity-10 rounded-lg transition-colors">
                                <Eye className="h-4 w-4" />
                              </button>
                              <button className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                                <Edit className="h-4 w-4" />
                              </button>
                              <button className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </>
                      )}
                      {activeTab === "financial" && (
                        <>
                          <td className="px-6 py-4">
                            <span className="text-[#333333] font-['Roboto']">{record.type}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`font-semibold font-['Poppins'] ${record.amount > 0 ? "text-green-600" : "text-red-600"}`}
                            >
                              ${Math.abs(record.amount).toLocaleString()}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-[#333333] font-['Roboto']">{record.date}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-[#333333] font-['Roboto']">{record.description}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${
                                record.category === "Income" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                              }`}
                            >
                              {record.category}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-2">
                              <button className="p-2 text-[#6D9886] hover:bg-[#6D9886] hover:bg-opacity-10 rounded-lg transition-colors">
                                <Eye className="h-4 w-4" />
                              </button>
                              <button className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                                <Edit className="h-4 w-4" />
                              </button>
                              <button className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                <Trash2 className="h-4 w-4" />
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
        </main>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}
    </div>
  )
}
