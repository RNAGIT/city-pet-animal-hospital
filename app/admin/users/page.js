"use client"
import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  Heart,
  Users,
  Calendar,
  Search,
  Filter,
  Plus,
  Edit,
  Eye,
  Menu,
  X,
  LogOut,
  Settings,
  BarChart3,
  Activity,
  Shield,
  UserCheck,
  UserX,
  Mail,
  Phone,
} from "lucide-react"

export default function UserManagement() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeTab, setActiveTab] = useState("users")
  const [searchTerm, setSearchTerm] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")

  // Mock user data
  const users = [
    {
      id: 1,
      name: "John Smith",
      email: "john@email.com",
      phone: "(555) 123-4567",
      role: "User",
      status: "Active",
      joinDate: "2024-01-15",
      lastLogin: "2024-02-14",
      adoptions: 1,
      avatar: "/placeholder.svg?height=40&width=40",
    },
    {
      id: 2,
      name: "Emily Davis",
      email: "emily@email.com",
      phone: "(555) 234-5678",
      role: "User",
      status: "Active",
      joinDate: "2024-01-20",
      lastLogin: "2024-02-13",
      adoptions: 2,
      avatar: "/placeholder.svg?height=40&width=40",
    },
    {
      id: 3,
      name: "Robert Wilson",
      email: "robert@email.com",
      phone: "(555) 345-6789",
      role: "Volunteer",
      status: "Active",
      joinDate: "2023-12-10",
      lastLogin: "2024-02-15",
      adoptions: 0,
      avatar: "/placeholder.svg?height=40&width=40",
    },
  ]

  // Mock staff data
  const staff = [
    {
      id: 1,
      name: "Dr. Sarah Mitchell",
      email: "sarah.mitchell@petcarehub.com",
      phone: "(555) 111-2222",
      role: "Super Admin",
      department: "Veterinary",
      status: "Active",
      hireDate: "2020-03-15",
      lastLogin: "2024-02-15",
      avatar: "/placeholder.svg?height=40&width=40",
    },
    {
      id: 2,
      name: "Dr. Michael Chen",
      email: "michael.chen@petcarehub.com",
      phone: "(555) 222-3333",
      role: "Veterinarian",
      department: "Emergency Care",
      status: "Active",
      hireDate: "2021-06-01",
      lastLogin: "2024-02-14",
      avatar: "/placeholder.svg?height=40&width=40",
    },
    {
      id: 3,
      name: "Emily Rodriguez",
      email: "emily.rodriguez@petcarehub.com",
      phone: "(555) 333-4444",
      role: "Staff",
      department: "Adoption Services",
      status: "Active",
      hireDate: "2022-01-10",
      lastLogin: "2024-02-15",
      avatar: "/placeholder.svg?height=40&width=40",
    },
  ]

  const getCurrentData = () => {
    return activeTab === "users" ? users : staff
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "Active":
        return "bg-green-100 text-green-800"
      case "Inactive":
        return "bg-red-100 text-red-800"
      case "Suspended":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getRoleColor = (role) => {
    switch (role) {
      case "Super Admin":
        return "bg-purple-100 text-purple-800"
      case "Admin":
        return "bg-blue-100 text-blue-800"
      case "Veterinarian":
        return "bg-green-100 text-green-800"
      case "Staff":
        return "bg-orange-100 text-orange-800"
      case "Volunteer":
        return "bg-yellow-100 text-yellow-800"
      case "User":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const sidebarItems = [
    { name: "Dashboard", href: "/admin/dashboard", icon: BarChart3 },
    { name: "Pet Management", href: "/admin/pets", icon: Heart },
    { name: "Appointments", href: "/admin/appointments", icon: Calendar },
    { name: "Records", href: "/admin/records", icon: Activity },
    { name: "Users & Staff", href: "/admin/users", icon: Users, active: true },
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
                <p className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Dr. Sarah Mitchell</p>
                <p className="text-xs text-[#666666] font-['Roboto']">Administrator</p>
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
            <button className="flex items-center space-x-3 w-full px-4 py-3 text-[#666666] hover:bg-[#F6F6F6] hover:text-red-500 rounded-xl transition-colors">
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
            <h1 className="text-2xl font-bold text-[#1C1C1C] font-['Poppins']">User & Staff Management</h1>
          </div>

          <div className="flex items-center space-x-4">
            <button className="bg-[#6D9886] text-white px-4 py-2 rounded-lg hover:bg-[#5a8070] transition-all flex items-center space-x-2">
              <Plus className="h-4 w-4" />
              <span className="font-['Roboto']">Add {activeTab === "users" ? "User" : "Staff"}</span>
            </button>
          </div>
        </header>

        {/* User Management Content */}
        <main className="p-6">
          {/* Tab Navigation */}
          <div className="bg-white rounded-2xl shadow-lg mb-6">
            <div className="border-b border-[#E5E5E5]">
              <nav className="flex space-x-8 px-6">
                {[
                  { id: "users", name: "Users", icon: Users },
                  { id: "staff", name: "Staff", icon: Shield },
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
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#666666]" />
                    <input
                      type="text"
                      placeholder="Search users..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 pr-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] w-full sm:w-64"
                    />
                  </div>

                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                  >
                    <option value="all">All Roles</option>
                    {activeTab === "users" ? (
                      <>
                        <option value="User">User</option>
                        <option value="Volunteer">Volunteer</option>
                      </>
                    ) : (
                      <>
                        <option value="Super Admin">Super Admin</option>
                        <option value="Admin">Admin</option>
                        <option value="Veterinarian">Veterinarian</option>
                        <option value="Staff">Staff</option>
                      </>
                    )}
                  </select>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                  >
                    <option value="all">All Status</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>

                <div className="flex items-center space-x-4">
                  <button className="flex items-center space-x-2 px-4 py-2 border border-[#E5E5E5] rounded-lg hover:bg-[#F6F6F6] transition-colors">
                    <Filter className="h-4 w-4" />
                    <span className="font-['Roboto']">More Filters</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Users/Staff Table */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[#F6F6F6]">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                      {activeTab === "users" ? "User" : "Staff Member"}
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                      Contact
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">Role</th>
                    {activeTab === "staff" && (
                      <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                        Department
                      </th>
                    )}
                    <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                      {activeTab === "users" ? "Join Date" : "Hire Date"}
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                      Last Login
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]">
                  {getCurrentData().map((person, index) => (
                    <tr
                      key={person.id}
                      className="hover:bg-[#FAFAFA] transition-colors animate-fade-in-up"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <Image
                            src={person.avatar || "/placeholder.svg"}
                            alt={person.name}
                            width={40}
                            height={40}
                            className="rounded-full object-cover"
                          />
                          <div>
                            <p className="font-semibold text-[#1C1C1C] font-['Poppins']">{person.name}</p>
                            <p className="text-sm text-[#666666] font-['Roboto']">ID: {person.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <Mail className="h-4 w-4 text-[#666666]" />
                            <span className="text-sm text-[#333333] font-['Roboto']">{person.email}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Phone className="h-4 w-4 text-[#666666]" />
                            <span className="text-sm text-[#333333] font-['Roboto']">{person.phone}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${getRoleColor(person.role)}`}
                        >
                          {person.role}
                        </span>
                      </td>
                      {activeTab === "staff" && (
                        <td className="px-6 py-4">
                          <span className="text-[#333333] font-['Roboto']">{person.department}</span>
                        </td>
                      )}
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(person.status)}`}
                        >
                          {person.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[#333333] font-['Roboto']">
                          {activeTab === "users" ? person.joinDate : person.hireDate}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[#333333] font-['Roboto']">{person.lastLogin}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <button className="p-2 text-[#6D9886] hover:bg-[#6D9886] hover:bg-opacity-10 rounded-lg transition-colors">
                            <Eye className="h-4 w-4" />
                          </button>
                          <button className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                            <Edit className="h-4 w-4" />
                          </button>
                          <button className="p-2 text-green-500 hover:bg-green-50 rounded-lg transition-colors">
                            <UserCheck className="h-4 w-4" />
                          </button>
                          <button className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                            <UserX className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Role Management Section */}
          <div className="mt-8 bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-[#1C1C1C] mb-6 font-['Poppins']">Role Management</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  role: "Super Admin",
                  description: "Full system access and control",
                  permissions: ["All permissions", "User management", "System settings", "Data export"],
                  color: "purple",
                },
                {
                  role: "Admin",
                  description: "Most administrative functions",
                  permissions: ["Pet management", "Appointments", "Records", "User viewing"],
                  color: "blue",
                },
                {
                  role: "Veterinarian",
                  description: "Medical records and appointments",
                  permissions: ["Medical records", "Appointments", "Pet health data"],
                  color: "green",
                },
                {
                  role: "Staff",
                  description: "Basic operational tasks",
                  permissions: ["Pet viewing", "Appointment viewing", "Basic records"],
                  color: "orange",
                },
                {
                  role: "Volunteer",
                  description: "Limited access for volunteers",
                  permissions: ["Pet viewing", "Basic information access"],
                  color: "yellow",
                },
                {
                  role: "User",
                  description: "Public user access",
                  permissions: ["Pet browsing", "Adoption applications", "Profile management"],
                  color: "gray",
                },
              ].map((roleInfo, index) => (
                <div
                  key={roleInfo.role}
                  className="border border-[#E5E5E5] rounded-xl p-4 hover:shadow-md transition-all animate-fade-in-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${getRoleColor(roleInfo.role)}`}
                    >
                      {roleInfo.role}
                    </span>
                    <button className="p-1 text-[#666666] hover:text-[#6D9886] transition-colors">
                      <Edit className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-sm text-[#666666] mb-3 font-['Roboto']">{roleInfo.description}</p>
                  <div>
                    <p className="text-xs font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">Permissions:</p>
                    <ul className="space-y-1">
                      {roleInfo.permissions.map((permission, permIndex) => (
                        <li key={permIndex} className="text-xs text-[#666666] flex items-center font-['Roboto']">
                          <div className="w-1 h-1 bg-[#6D9886] rounded-full mr-2"></div>
                          {permission}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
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
