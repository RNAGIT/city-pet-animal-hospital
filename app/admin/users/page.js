// app/admin/users/page.js
"use client";
import { SessionProvider } from "next-auth/react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Edit, X, Search, Filter, Trash2, CheckSquare, Square, Users, UserCheck, UserX, Calendar, Mail, Phone, Heart, BarChart3, Settings, Menu, LogOut, DollarSign, Activity } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import AdminProtected from "@/components/AdminProtected";
import Head from "next/head";

export default function UserManagementPage() {
  return (
    <SessionProvider>
      <Head>
        <title>User Management - Admin Dashboard</title>
        <meta name="description" content="Manage user accounts, roles, and permissions for City Pet Animal Hospital. Administrative user management system." />
        <meta name="keywords" content="user management, admin panel, user accounts, role management, veterinary admin" />
      </Head>
      <AdminProtected>
        <UserManagement />
      </AdminProtected>
    </SessionProvider>
  );
}

function UserManagement() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("users");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', email: '', role: '', status: '', department: '' });
  const [editFormErrors, setEditFormErrors] = useState({});
  const [addForm, setAddForm] = useState({ name: '', email: '', role: 'admin', department: '' });
  const [addFormErrors, setAddFormErrors] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [deleteUser, setDeleteUser] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [viewUser, setViewUser] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);

  const sidebarItems = [
    { name: "Dashboard", href: "/admin/dashboard", icon: BarChart3 },
    { name: "Pet Management", href: "/admin/pets", icon: Heart },
    { name: "Appointments", href: "/admin/appointments", icon: Calendar },
    { name: "Records", href: "/admin/records", icon: Activity },
    { name: "Donations", href: "/admin/donations", icon: DollarSign },
    { name: "Users & Staff", href: "/admin/users", icon: Users, active: true },
    { name: "Settings", href: "/admin/settings", icon: Settings },
  ]

  const handleSignOut = () => {
    signOut({ callbackUrl: "/" });
  };

  useEffect(() => {
    if (status === "loading") return;
    
    fetchUsers();
  }, [session, status, router]);


  const fetchUsers = async () => {
    try {
      const response = await fetch("/api/admin/users");
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditClick = (user) => {
    setEditUser(user);
    setEditForm({
      name: user.name || '',
      email: user.email || '',
      role: user.role || '',
      status: user.status || '',
      department: user.department || ''
    });
    setEditFormErrors({});
  };

  const handleEditFormChange = (e) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value
    });
  };

  const handleEditSave = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/admin/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: editUser._id,
          ...editForm
        })
      });

      if (response.ok) {
        setEditUser(null);
        fetchUsers();
      }
    } catch (error) {
      console.error("Error updating user:", error);
    }
  };


  const handleDeleteClick = (user) => {
    setDeleteUser(user);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteUser) return;
    
    try {
      const response = await fetch("/api/admin/users", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: deleteUser._id })
      });

      if (response.ok) {
        setShowDeleteModal(false);
        setDeleteUser(null);
        fetchUsers();
      } else {
        const errorData = await response.json();
        alert(errorData.error || "Failed to delete user");
      }
    } catch (error) {
      console.error("Error deleting user:", error);
      alert("An error occurred while deleting the user");
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteModal(false);
    setDeleteUser(null);
  };

  const handleViewClick = (user) => {
    setViewUser(user);
    setShowViewModal(true);
  };

  const handleViewClose = () => {
    setShowViewModal(false);
    setViewUser(null);
  };

  const handleExportStaff = async () => {
    try {
      const response = await fetch("/api/admin/export-staff", {
        method: "GET"
      });

      if (response.ok) {
        // Get the PDF blob
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        
        // Create download link
        const a = document.createElement('a');
        a.href = url;
        a.download = `staff-management-${new Date().toISOString().split('T')[0]}.pdf`;
        document.body.appendChild(a);
        a.click();
        
        // Clean up
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        // Show professional success message
        showProfessionalMessage("success", "Export Successful", "Staff management report has been downloaded successfully. The PDF file contains comprehensive staff details, statistics, and professional formatting.");
      } else {
        const errorData = await response.json();
        showProfessionalMessage("error", "Export Failed", `Failed to export staff data: ${errorData.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error("Error exporting staff data:", error);
      showProfessionalMessage("error", "Export Error", `An error occurred while exporting staff data: ${error.message}`);
    }
  };

  const showProfessionalMessage = (type, title, message) => {
    // Create professional modal
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50';
    modal.innerHTML = `
      <div class="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 transform transition-all duration-300 scale-100">
        <div class="flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-full ${type === 'success' ? 'bg-green-100' : 'bg-red-100'}">
          ${type === 'success' 
            ? '<svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>'
            : '<svg class="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>'
          }
        </div>
        <h3 class="text-xl font-bold text-gray-900 text-center mb-2 font-['Poppins']">${title}</h3>
        <p class="text-gray-600 text-center mb-6 font-['Roboto']">${message}</p>
        <div class="flex justify-center">
          <button onclick="this.closest('.fixed').remove()" class="bg-[#6D9886] text-white px-6 py-3 rounded-lg hover:bg-[#5a8070] transition-all font-['Roboto'] font-medium">
            ${type === 'success' ? 'Continue' : 'Try Again'}
          </button>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    // Auto remove after 5 seconds for success messages
    if (type === 'success') {
      setTimeout(() => {
        if (modal.parentNode) {
          modal.remove();
        }
      }, 5000);
    }
  };

  const handleAddFormChange = (e) => {
    setAddForm({
      ...addForm,
      [e.target.name]: e.target.value
    });
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addForm)
      });

      if (response.ok) {
        setShowAddModal(false);
        setAddForm({ name: '', email: '', role: 'admin', department: '' });
        fetchUsers();
      }
    } catch (error) {
      console.error("Error adding user:", error);
    }
  };


  const handleBulkAction = async (action) => {
    if (selectedUsers.length === 0) return;
    
    try {
      const response = await fetch("/api/admin/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userIds: selectedUsers,
          action: action
        })
      });

      if (response.ok) {
        setSelectedUsers([]);
        setShowBulkActions(false);
        fetchUsers();
      }
    } catch (error) {
      console.error("Error performing bulk action:", error);
    }
  };

  const handleSelectUser = (userId) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = () => {
    const filteredUsers = getFilteredUsers();
    if (selectedUsers.length === filteredUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(filteredUsers.map(user => user._id));
    }
  };

  const getFilteredUsers = () => {
    return users.filter(user => {
      const matchesSearch = user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           user.email?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === "all" || user.status === statusFilter;
      const matchesRole = roleFilter === "all" || user.role === roleFilter;
      
      // Role-based filtering based on active tab
      let roleMatches = true;
      if (activeTab === "users") {
        // Users tab: show only regular users
        roleMatches = user.role === "user";
      } else if (activeTab === "staff") {
        // Staff tab: show only admins and super admins
        roleMatches = user.role === "admin" || user.role === "superAdmin";
      } else if (activeTab === "logged") {
        // Logged in tab: show users with recent login
        roleMatches = user.lastLogin && new Date(user.lastLogin) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      }
      
      return matchesSearch && matchesStatus && matchesRole && roleMatches;
    });
  };

  const filteredUsers = getFilteredUsers();

  const getStatusColor = (status) => {
    switch (status) {
      case "Active": return "bg-green-100 text-green-800";
      case "Inactive": return "bg-red-100 text-red-800";
      case "Pending": return "bg-yellow-100 text-yellow-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case "superAdmin": return "bg-purple-100 text-purple-800";
      case "admin": return "bg-blue-100 text-blue-800";
      case "user": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded w-1/4 mb-4"></div>
          <div className="h-64 bg-gray-300 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex">
      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 sm:w-72 bg-white shadow-lg transform ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}
      >
        <div className="flex items-center justify-between h-14 sm:h-16 px-4 sm:px-6 border-b">
          <Link href="/" className="flex items-center space-x-2 min-w-0">
            <Heart className="h-6 w-6 sm:h-8 sm:w-8 text-[#6D9886] flex-shrink-0" />
            <span className="text-lg sm:text-xl font-bold text-[#1C1C1C] font-['Poppins'] truncate">City Pet Admin</span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-[#666666] hover:text-[#6D9886] flex-shrink-0">
            <X className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>
        </div>

        <nav className="mt-6 sm:mt-8">
          <div className="px-4 sm:px-6 mb-4 sm:mb-6">
            <div className="flex items-center space-x-2 sm:space-x-3">
              <Image
                src="/placeholder.svg?height=40&width=40"
                alt="Admin Avatar"
                width={32}
                height={32}
                className="rounded-full w-8 h-8 sm:w-10 sm:h-10 flex-shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#1C1C1C] font-['Poppins'] truncate">{session?.user?.name || "Admin"}</p>
                <p className="text-xs text-[#666666] font-['Roboto'] truncate">Super Administrator</p>
              </div>
            </div>
          </div>

          <ul className="space-y-1 sm:space-y-2 px-2 sm:px-4">
            {sidebarItems.map((item) => {
              const IconComponent = item.icon;
              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className={`flex items-center space-x-2 sm:space-x-3 px-2 sm:px-4 py-2 sm:py-3 rounded-xl transition-colors ${
                      item.active ? "bg-[#6D9886] text-white" : "text-[#666666] hover:bg-[#F6F6F6] hover:text-[#6D9886]"
                    }`}
                  >
                    <IconComponent className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                    <span className="font-['Roboto'] text-sm sm:text-base truncate">{item.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="absolute bottom-2 sm:bottom-4 left-2 sm:left-4 right-2 sm:right-4">
            <button 
              onClick={handleSignOut}
              className="flex items-center space-x-2 sm:space-x-3 w-full px-2 sm:px-4 py-2 sm:py-3 text-[#666666] hover:bg-[#F6F6F6] hover:text-red-500 rounded-xl transition-colors"
            >
              <LogOut className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
              <span className="font-['Roboto'] text-sm sm:text-base">Sign Out</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 lg:ml-0 admin-container">
        {/* Top Bar */}
        <header className="bg-white shadow-sm border-b h-14 sm:h-16 flex items-center justify-between px-3 sm:px-4 lg:px-6">
          <div className="flex items-center space-x-2 sm:space-x-3 lg:space-x-4 min-w-0 flex-1">
            <button 
              onClick={() => setSidebarOpen(true)} 
              className="lg:hidden text-[#666666] hover:text-[#6D9886] flex-shrink-0 p-1 rounded-md hover:bg-gray-100 transition-colors"
            >
              <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
            <h1 className="text-base sm:text-lg lg:text-xl font-bold text-[#1C1C1C] font-['Poppins'] truncate">
              {activeTab === "users" ? "User Management" : 
               activeTab === "staff" ? "Staff Management" : 
               activeTab === "logged" ? "Recently Active Users" : 
               "User Management"}
            </h1>
          </div>

          <div className="flex items-center space-x-1 sm:space-x-2 lg:space-x-4">
            {/* Mobile Search */}
            <div className="relative sm:hidden">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-[#666666]" />
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-7 pr-2 py-1.5 w-20 border border-[#E5E5E5] rounded-md focus:outline-none focus:ring-1 focus:ring-[#6D9886] focus:border-transparent text-xs"
              />
            </div>
            {/* Desktop Search */}
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#666666]" />
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] w-64"
              />
            </div>
            <div className="relative sm:hidden">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#666666]" />
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] w-32"
              />
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="p-3 sm:p-4 lg:p-6 admin-container">
          {/* Tabs */}
          <div className="bg-white rounded-xl shadow-sm p-2 sm:p-4 lg:p-6 mb-3 sm:mb-4 lg:mb-6">
            <div className="flex flex-wrap gap-1 sm:gap-2 admin-tabs">
              {[
                { id: "users", label: "Users", icon: Users, shortLabel: "Users" },
                { id: "staff", label: "Staff Management", icon: UserCheck, shortLabel: "Staff" },
                { id: "logged", label: "Recently Active", icon: UserX, shortLabel: "Active" }
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center space-x-1 sm:space-x-2 px-2 sm:px-3 lg:px-4 py-1.5 sm:py-2 rounded-lg transition-all font-['Roboto'] admin-tab text-xs sm:text-sm lg:text-base flex-1 sm:flex-none ${
                      activeTab === tab.id
                        ? "bg-[#6D9886] text-white"
                        : "bg-gray-100 text-[#666666] hover:bg-gray-200"
                    }`}
                  >
                    <Icon className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-xl shadow-sm p-2 sm:p-4 lg:p-6 mb-3 sm:mb-4 lg:mb-6">
            <div className="flex flex-col lg:flex-row gap-2 sm:gap-3 lg:gap-4 admin-search-filters">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-[#666666]" />
                  <input
                    type="text"
                    placeholder="Search users by name or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-8 sm:pl-10 pr-3 sm:pr-4 py-1.5 sm:py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] admin-search-input text-sm sm:text-base"
                  />
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-1.5 sm:gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-2 sm:px-3 py-1.5 sm:py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-sm sm:text-base"
                >
                  <option value="all">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Pending">Pending</option>
                </select>
                
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="px-2 sm:px-3 py-1.5 sm:py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-sm sm:text-base"
                >
                  <option value="all">All Roles</option>
                  <option value="superAdmin">Super Admin</option>
                  <option value="admin">Admin</option>
                  <option value="user">User</option>
                </select>
              </div>
            </div>
          </div>

          {/* Action Buttons - Only for Staff Management Tab */}
          {activeTab === "staff" && (
            <div className="mb-3 sm:mb-4 lg:mb-6 flex flex-col sm:flex-row gap-2 sm:gap-3 admin-actions">
              <button
                onClick={() => setShowAddModal(true)}
                className="bg-[#6D9886] text-white px-3 sm:px-4 lg:px-6 py-2 sm:py-3 rounded-lg hover:bg-[#5a8070] transition-all font-['Roboto'] flex items-center justify-center space-x-1 sm:space-x-2 admin-button text-sm sm:text-base w-full sm:w-auto"
              >
                <Users className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                <span className="hidden sm:inline">Add New Staff</span>
                <span className="sm:hidden">Add Staff</span>
              </button>
              
              <button
                onClick={handleExportStaff}
                className="bg-green-600 text-white px-3 sm:px-4 lg:px-6 py-2 sm:py-3 rounded-lg hover:bg-green-700 transition-all font-['Roboto'] flex items-center justify-center space-x-1 sm:space-x-2 admin-button text-sm sm:text-base w-full sm:w-auto"
              >
                <Calendar className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                <span className="hidden sm:inline">Export Staff PDF</span>
                <span className="sm:hidden">Export PDF</span>
              </button>
            </div>
          )}

          {/* Bulk Actions */}
          {selectedUsers.length > 0 && activeTab !== "logged" && (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-2 sm:p-4 mb-3 sm:mb-4 lg:mb-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4 admin-bulk-actions">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-full">
                    <span className="text-blue-600 font-bold text-sm">
                      {selectedUsers.length}
                    </span>
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-blue-900">
                      {selectedUsers.length} user{selectedUsers.length !== 1 ? 's' : ''} selected
                    </span>
                    <p className="text-xs text-blue-700 mt-1">
                      Choose an action to perform on selected users
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 sm:gap-2 lg:gap-3">
                  <button
                    onClick={() => handleBulkAction("activate")}
                    className="flex items-center justify-center space-x-1 px-2 sm:px-3 py-1.5 sm:py-2 bg-green-600 text-white rounded-lg text-xs sm:text-sm font-medium hover:bg-green-700 transition-all shadow-sm hover:shadow-md admin-bulk-button w-full sm:w-auto"
                  >
                    <svg className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="hidden sm:inline">Activate</span>
                    <span className="sm:hidden">Activate</span>
                  </button>
                  <button
                    onClick={() => handleBulkAction("deactivate")}
                    className="flex items-center justify-center space-x-1 px-2 sm:px-3 py-1.5 sm:py-2 bg-red-600 text-white rounded-lg text-xs sm:text-sm font-medium hover:bg-red-700 transition-all shadow-sm hover:shadow-md admin-bulk-button w-full sm:w-auto"
                  >
                    <svg className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636M5.636 18.364l12.728-12.728" />
                    </svg>
                    <span className="hidden sm:inline">Deactivate</span>
                    <span className="sm:hidden">Deactivate</span>
                  </button>
                  <button
                    onClick={() => setSelectedUsers([])}
                    className="flex items-center justify-center space-x-1 px-2 sm:px-3 py-1.5 sm:py-2 bg-gray-600 text-white rounded-lg text-xs sm:text-sm font-medium hover:bg-gray-700 transition-all shadow-sm hover:shadow-md admin-bulk-button w-full sm:w-auto"
                  >
                    <svg className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    <span className="hidden sm:inline">Clear Selection</span>
                    <span className="sm:hidden">Clear</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Users Table */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto admin-table-responsive -mx-2 sm:-mx-3 lg:mx-0">
              <table className="w-full min-w-[600px] sm:min-w-0">
                <thead className="bg-gray-50">
                  <tr>
                    {activeTab !== "logged" && (
                      <th className="px-2 sm:px-3 lg:px-6 py-2 sm:py-3 text-left">
                        <button
                          onClick={handleSelectAll}
                          className="flex items-center space-x-1 sm:space-x-2 text-xs font-medium text-[#666666] uppercase tracking-wider hover:text-[#6D9886] transition-colors"
                        >
                          {selectedUsers.length === filteredUsers.length ? (
                            <CheckSquare className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                          ) : (
                            <Square className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                          )}
                          <span className="hidden sm:inline">Select</span>
                          <span className="sm:hidden">All</span>
                        </button>
                      </th>
                    )}
                    <th className="px-2 sm:px-3 lg:px-6 py-2 sm:py-3 text-left text-xs font-medium text-[#666666] uppercase tracking-wider">
                      <span className="hidden sm:inline">User</span>
                      <span className="sm:hidden">Name</span>
                    </th>
                    <th className="px-2 sm:px-3 lg:px-6 py-2 sm:py-3 text-left text-xs font-medium text-[#666666] uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-2 sm:px-3 lg:px-6 py-2 sm:py-3 text-left text-xs font-medium text-[#666666] uppercase tracking-wider">
                      <span className="hidden sm:inline">Status</span>
                      <span className="sm:hidden">Stat</span>
                    </th>
                    <th className="hidden sm:table-cell px-6 py-3 text-left text-xs font-medium text-[#666666] uppercase tracking-wider">
                      Department
                    </th>
                    <th className="px-2 sm:px-3 lg:px-6 py-2 sm:py-3 text-left text-xs font-medium text-[#666666] uppercase tracking-wider">
                      <span className="hidden sm:inline">Last Login</span>
                      <span className="sm:hidden">Login</span>
                    </th>
                    {activeTab !== "logged" && (
                      <th className="px-2 sm:px-3 lg:px-6 py-2 sm:py-3 text-left text-xs font-medium text-[#666666] uppercase tracking-wider">
                        <span className="hidden sm:inline">Actions</span>
                        <span className="sm:hidden">Act</span>
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredUsers.map((user) => (
                    <tr key={user._id} className="hover:bg-gray-50">
                      {activeTab !== "logged" && (
                        <td className="px-2 sm:px-3 lg:px-6 py-3 sm:py-4 whitespace-nowrap">
                          <div className="flex items-center justify-center">
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                checked={selectedUsers.includes(user._id)}
                                onChange={() => handleSelectUser(user._id)}
                                className="sr-only peer"
                              />
                              <div className="relative w-5 h-5 sm:w-6 sm:h-6 bg-white border-2 border-gray-300 rounded-md peer-checked:bg-[#6D9886] peer-checked:border-[#6D9886] peer-focus:ring-2 peer-focus:ring-[#6D9886] peer-focus:ring-opacity-20 transition-all duration-200">
                                {selectedUsers.includes(user._id) && (
                                  <svg className="absolute inset-0 w-full h-full text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                  </svg>
                                )}
                              </div>
                            </label>
                          </div>
                        </td>
                      )}
                      <td className="px-2 sm:px-3 lg:px-6 py-3 sm:py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-8 w-8 sm:h-10 sm:w-10">
                            <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-[#6D9886] flex items-center justify-center">
                              <span className="text-white font-medium text-xs sm:text-sm">
                                {user.name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase()}
                              </span>
                            </div>
                          </div>
                          <div className="ml-2 sm:ml-4 min-w-0 flex-1">
                            <div className="text-sm font-medium text-[#1C1C1C] font-['Poppins'] truncate">
                              {user.name || "N/A"}
                            </div>
                            <div className="text-xs sm:text-sm text-[#666666] font-['Roboto'] flex items-center truncate">
                              <Mail className="h-3 w-3 mr-1 flex-shrink-0" />
                              <span className="truncate">{user.email}</span>
                            </div>
                            {user.phone && (
                              <div className="text-xs sm:text-sm text-[#666666] font-['Roboto'] flex items-center truncate">
                                <Phone className="h-3 w-3 mr-1 flex-shrink-0" />
                                <span className="truncate">{user.phone}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-2 sm:px-3 lg:px-6 py-3 sm:py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRoleColor(user.role)}`}>
                          {user.role || "user"}
                        </span>
                      </td>
                      <td className="px-2 sm:px-3 lg:px-6 py-3 sm:py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(user.status)}`}>
                          {user.status || "Active"}
                        </span>
                      </td>
                      <td className="hidden sm:table-cell px-6 py-4 whitespace-nowrap text-sm text-[#666666] font-['Roboto']">
                        {user.department || "N/A"}
                      </td>
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-xs sm:text-sm text-[#666666] font-['Roboto']">
                        <div className="flex items-center">
                          <Calendar className="h-3 w-3 mr-1 text-gray-400 flex-shrink-0" />
                          <div className="truncate">
                            {user.lastLogin 
                                ? new Date(user.lastLogin).toLocaleString('en-US', {
                                    year: '2-digit',
                                    month: 'short',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    hour12: true
                                  })
                              : "Never"
                            }
                          </div>
                        </div>
                      </td>
                      {activeTab !== "logged" && (
                        <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex items-center space-x-0.5 sm:space-x-1 lg:space-x-2">
                            {/* View button only for staff members */}
                            {(user.role === "admin" || user.role === "superAdmin") && (
                              <button
                                onClick={() => handleViewClick(user)}
                                className="p-1 sm:p-1.5 lg:p-2 text-green-600 hover:text-green-900 hover:bg-green-50 rounded-lg transition-all flex-shrink-0"
                                title="View details"
                              >
                                <svg className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                              </button>
                            )}
                            <button
                              onClick={() => handleEditClick(user)}
                              className="p-1 sm:p-1.5 lg:p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg transition-all flex-shrink-0"
                              title="Edit user"
                            >
                              <Edit className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                            </button>
                            <button
                              onClick={() => handleDeleteClick(user)}
                              className="p-1 sm:p-1.5 lg:p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded-lg transition-all flex-shrink-0"
                              title="Delete user"
                            >
                              <Trash2 className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {filteredUsers.length === 0 && (
              <div className="text-center py-12">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 font-['Roboto']">No users found</p>
              </div>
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

      {/* Edit User Modal */}
      {editUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50">
          <div className="bg-white rounded-xl p-4 sm:p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-base sm:text-lg font-semibold text-[#1C1C1C] font-['Poppins'] truncate">Edit User</h3>
              <button
                onClick={() => setEditUser(null)}
                className="text-[#666666] hover:text-[#1C1C1C] flex-shrink-0 p-1"
              >
                <X className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
            </div>
            <form onSubmit={handleEditSave} className="space-y-3 sm:space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#1C1C1C] mb-1 font-['Roboto']">Name</label>
                <input
                  type="text"
                  name="name"
                  value={editForm.name}
                  onChange={handleEditFormChange}
                  className="w-full px-2 sm:px-3 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-sm sm:text-base"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1C1C1C] mb-1 font-['Roboto']">Email</label>
                <input
                  type="email"
                  name="email"
                  value={editForm.email}
                  onChange={handleEditFormChange}
                  className="w-full px-3 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1C1C1C] mb-1 font-['Roboto']">Role</label>
                <select
                  name="role"
                  value={editForm.role}
                  onChange={handleEditFormChange}
                  className="w-full px-3 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                >
                  {activeTab === "users" ? (
                    // In users tab, admins can promote users to admin
                    session?.user?.role === "superAdmin" ? (
                      <>
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                        <option value="superAdmin">Super Admin</option>
                      </>
                    ) : (
                      <>
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </>
                    )
                  ) : activeTab === "staff" ? (
                    // In staff tab, super admins can demote admins to users
                    session?.user?.role === "superAdmin" ? (
                      <>
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                        <option value="superAdmin">Super Admin</option>
                      </>
                    ) : (
                      <>
                        <option value="admin">Admin</option>
                        <option value="superAdmin">Super Admin</option>
                      </>
                    )
                  ) : (
                    // Default options for other tabs
                    <>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                  <option value="superAdmin">Super Admin</option>
                    </>
                  )}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1C1C1C] mb-1 font-['Roboto']">Status</label>
                <select
                  name="status"
                  value={editForm.status}
                  onChange={handleEditFormChange}
                  className="w-full px-3 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1C1C1C] mb-1 font-['Roboto']">Department</label>
                <input
                  type="text"
                  name="department"
                  value={editForm.department}
                  onChange={handleEditFormChange}
                  className="w-full px-3 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                />
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-[#6D9886] text-white py-2 rounded-lg hover:bg-[#5a8070] transition-all font-['Roboto']"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setEditUser(null)}
                  className="flex-1 bg-gray-300 text-[#1C1C1C] py-2 rounded-lg hover:bg-gray-400 transition-all font-['Roboto']"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Staff Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50">
          <div className="bg-white rounded-xl p-4 sm:p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins']">Add New Staff/Admin</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-[#666666] hover:text-[#1C1C1C]"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#1C1C1C] mb-1 font-['Roboto']">Name</label>
                <input
                  type="text"
                  name="name"
                  value={addForm.name}
                  onChange={handleAddFormChange}
                  required
                  className="w-full px-3 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1C1C1C] mb-1 font-['Roboto']">Email</label>
                <input
                  type="email"
                  name="email"
                  value={addForm.email}
                  onChange={handleAddFormChange}
                  required
                  className="w-full px-3 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1C1C1C] mb-1 font-['Roboto']">Role</label>
                <select
                  name="role"
                  value={addForm.role}
                  onChange={handleAddFormChange}
                  className="w-full px-3 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                >
                  {session?.user?.role === "superAdmin" ? (
                    <>
                      <option value="admin">Admin</option>
                      <option value="superAdmin">Super Admin</option>
                    </>
                  ) : (
                  <option value="admin">Admin</option>
                  )}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1C1C1C] mb-1 font-['Roboto']">Department</label>
                <input
                  type="text"
                  name="department"
                  value={addForm.department}
                  onChange={handleAddFormChange}
                  className="w-full px-3 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                />
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-[#6D9886] text-white py-2 rounded-lg hover:bg-[#5a8070] transition-all font-['Roboto']"
                >
                  Add Staff
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 bg-gray-300 text-[#1C1C1C] py-2 rounded-lg hover:bg-gray-400 transition-all font-['Roboto']"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && deleteUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50">
          <div className="bg-white rounded-lg p-4 sm:p-6 w-full max-w-sm mx-4">
            <div className="mb-4">
              <h3 className="text-lg font-medium text-gray-900">Delete User</h3>
            </div>
            
            <div className="mb-6">
              <p className="text-gray-600 text-sm">
                Are you sure you want to delete this user?
              </p>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={handleDeleteConfirm}
                className="flex-1 bg-red-600 text-white py-2 px-4 rounded text-sm hover:bg-red-700"
              >
                Delete
              </button>
              <button
                onClick={handleDeleteCancel}
                className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded text-sm hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Staff Details Modal */}
      {showViewModal && viewUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50">
          <div className="bg-white rounded-xl p-4 sm:p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto mx-2 sm:mx-4">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-[#1C1C1C] font-['Poppins']">Staff Details</h3>
              <button
                onClick={handleViewClose}
                className="text-[#666666] hover:text-[#1C1C1C] transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Profile Header */}
              <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                <div className="h-16 w-16 rounded-full bg-[#6D9886] flex items-center justify-center">
                  <span className="text-white font-bold text-xl">
                    {viewUser.name?.charAt(0)?.toUpperCase() || viewUser.email?.charAt(0)?.toUpperCase()}
                  </span>
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins']">
                    {viewUser.name || "N/A"}
                  </h4>
                  <p className="text-[#666666] font-['Roboto']">{viewUser.email}</p>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRoleColor(viewUser.role)}`}>
                      {viewUser.role || "user"}
                    </span>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(viewUser.status)}`}>
                      {viewUser.status || "Active"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Staff Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Personal Information */}
                <div className="space-y-4">
                  <h5 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins'] border-b border-gray-200 pb-2">
                    Personal Information
                  </h5>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-[#666666] font-['Roboto']">Full Name</label>
                      <p className="text-[#1C1C1C] font-['Roboto']">{viewUser.name || "N/A"}</p>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-[#666666] font-['Roboto']">Email Address</label>
                      <p className="text-[#1C1C1C] font-['Roboto']">{viewUser.email || "N/A"}</p>
                    </div>
                    
                    {viewUser.phone && (
                      <div>
                        <label className="block text-sm font-medium text-[#666666] font-['Roboto']">Phone Number</label>
                        <p className="text-[#1C1C1C] font-['Roboto']">{viewUser.phone}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Professional Information */}
                <div className="space-y-4">
                  <h5 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins'] border-b border-gray-200 pb-2">
                    Professional Information
                  </h5>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-[#666666] font-['Roboto']">Role</label>
                      <p className="text-[#1C1C1C] font-['Roboto'] capitalize">{viewUser.role || "N/A"}</p>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-[#666666] font-['Roboto']">Status</label>
                      <p className="text-[#1C1C1C] font-['Roboto']">{viewUser.status || "N/A"}</p>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-[#666666] font-['Roboto']">Department</label>
                      <p className="text-[#1C1C1C] font-['Roboto']">{viewUser.department || "N/A"}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Activity Information */}
              <div className="space-y-4">
                <h5 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins'] border-b border-gray-200 pb-2">
                  Activity Information
                </h5>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#666666] font-['Roboto']">Last Login</label>
                    <p className="text-[#1C1C1C] font-['Roboto']">
                      {viewUser.lastLogin 
                        ? new Date(viewUser.lastLogin).toLocaleString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: true
                          })
                        : "Never"
                      }
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-[#666666] font-['Roboto']">Account Created</label>
                    <p className="text-[#1C1C1C] font-['Roboto']">
                      {viewUser.createdAt 
                        ? new Date(viewUser.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })
                        : "N/A"
                      }
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200">
                <button
                  onClick={() => {
                    handleViewClose();
                    handleEditClick(viewUser);
                  }}
                  className="flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-['Roboto']"
                >
                  <Edit className="h-4 w-4" />
                  <span>Edit Staff</span>
                </button>
                
                <button
                  onClick={handleViewClose}
                  className="flex items-center justify-center space-x-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-all font-['Roboto']"
                >
                  <X className="h-4 w-4" />
                  <span>Close</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}