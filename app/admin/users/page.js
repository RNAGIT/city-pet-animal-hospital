"use client";
import { SessionProvider } from "next-auth/react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Edit, X, Search, Filter, Trash2, CheckSquare, Square, Users, UserCheck, UserX, Calendar, Mail, Phone, Heart, BarChart3, Settings, Menu, LogOut, DollarSign, Activity, PawPrint, FileText, Clock, CheckCircle, XCircle, AlertCircle, Download, Plus, Eye } from "lucide-react";
import { formatSriLankanTime, toFormDateTimeString, fromFormDateTimeString, getCurrentSriLankanTime } from "@/lib/timezone-utils";
import Link from "next/link";
import Image from "next/image";
import AdminProtected from "@/components/AdminProtected";
import Head from "next/head";
import "@/styles/admin-responsive.css";
import "@/styles/user-management-responsive.css";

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
  const [attendance, setAttendance] = useState([]);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [editAttendance, setEditAttendance] = useState(null);
  const [viewAttendance, setViewAttendance] = useState(null);
  const [attendanceForm, setAttendanceForm] = useState({
    staffId: "",
    date: new Date().toISOString().split('T')[0],
    status: "Present",
    checkInTime: "",
    checkOutTime: "",
    leaveType: "",
    leaveReason: "",
    notes: ""
  });

  const sidebarItems = [
    { name: "Dashboard", href: "/admin/dashboard", icon: BarChart3 },
    { name: "Pet Management", href: "/admin/pets", icon: Heart },
    { name: "Pet Owner Records", href: "/admin/owner-pets", icon: PawPrint },
    { name: "Adoption Records", href: "/admin/adoption-records", icon: FileText },
    { name: "Appointments", href: "/admin/appointments", icon: Calendar },
    { name: "Records", href: "/admin/records", icon: Activity },
    { name: "Donations", href: "/admin/donations", icon: DollarSign },
    { name: "Users & Staff", href: "/admin/users", icon: Users, active: true },
    { name: "Settings", href: "/admin/settings", icon: Settings },
  ]

  // Sign out function
  const handleSignOut = () => {
    signOut({ callbackUrl: "/" });
  };

  useEffect(() => {
    if (status === "loading") return;
    
    fetchUsers();
    if (activeTab === "attendance") {
      fetchAttendance();
    }
  }, [session, status, router, activeTab, selectedDate]);

//users from api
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

  //user edits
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

  // user (update edit form)
  const handleEditFormChange = (e) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value
    });
  };

  // user (send updates to api)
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

  // user (open delete user)
  const handleDeleteClick = (user) => {
    setDeleteUser(user);
    setShowDeleteModal(true);
  };

//user (delete send api)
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

  //cancel delete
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

  const handleExportUsers = async () => {
    try {
      const response = await fetch("/api/admin/export-users", {
        method: "GET"
      });

      if (response.ok) {
        // Get the PDF blob
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        
        // Create download link
        const a = document.createElement('a');
        a.href = url;
        a.download = `user-management-${new Date().toISOString().split('T')[0]}.pdf`;
        document.body.appendChild(a);
        a.click();
        
        // Clean up
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        // Show professional success message
        showProfessionalMessage("success", "Export Successful", "User management report has been downloaded successfully. The PDF file contains comprehensive user details, statistics, and professional formatting.");
      } else {
        const errorData = await response.json();
        showProfessionalMessage("error", "Export Failed", `Failed to export user data: ${errorData.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error("Error exporting user data:", error);
      showProfessionalMessage("error", "Export Error", `An error occurred while exporting user data: ${error.message}`);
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

  // Attendance functions
  const fetchAttendance = async () => {
    try {
      setAttendanceLoading(true);
      const response = await fetch(`/api/admin/attendance?date=${selectedDate}`);
      if (response.ok) {
        const data = await response.json();
        setAttendance(data.attendance || []);
      }
    } catch (error) {
      console.error("Error fetching attendance:", error);
    } finally {
      setAttendanceLoading(false);
    }
  };

  const resetAttendanceForm = () => {
    const currentSriLankanTime = getCurrentSriLankanTime();
    setAttendanceForm({
      staffId: "",
      date: new Date().toISOString().split('T')[0],
      status: "Present",
      checkInTime: toFormDateTimeString(currentSriLankanTime),
      checkOutTime: toFormDateTimeString(currentSriLankanTime),
      leaveType: "",
      leaveReason: "",
      notes: ""
    });
  };

  const handleAddAttendance = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/admin/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(attendanceForm)
      });

      if (response.ok) {
        setShowAttendanceModal(false);
        resetAttendanceForm();
        fetchAttendance();
      }
    } catch (error) {
      console.error("Error adding attendance:", error);
    }
  };

  const handleEditAttendance = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/admin/attendance", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attendanceId: editAttendance._id,
          ...attendanceForm
        })
      });

      if (response.ok) {
        setEditAttendance(null);
        fetchAttendance();
      }
    } catch (error) {
      console.error("Error updating attendance:", error);
    }
  };

  const handleDeleteAttendance = async (attendanceId) => {
    if (!confirm("Are you sure you want to delete this attendance record?")) return;
    
    try {
      const response = await fetch(`/api/admin/attendance?id=${attendanceId}`, {
        method: "DELETE"
      });

      if (response.ok) {
        fetchAttendance();
      }
    } catch (error) {
      console.error("Error deleting attendance:", error);
    }
  };

  const getAttendanceStatusIcon = (status) => {
    switch (status) {
      case "Present": return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "Absent": return <XCircle className="h-4 w-4 text-red-600" />;
      case "Leave": return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      default: return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getAttendanceStatusColor = (status) => {
    switch (status) {
      case "Present": return "bg-green-100 text-green-800";
      case "Absent": return "bg-red-100 text-red-800";
      case "Leave": return "bg-yellow-100 text-yellow-800";
      default: return "bg-gray-100 text-gray-800";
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

  //filtering users and staff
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
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-300 rounded w-3/4 mx-auto"></div>
            <div className="space-y-3">
              <div className="h-3 bg-gray-300 rounded"></div>
              <div className="h-3 bg-gray-300 rounded w-5/6"></div>
              <div className="h-3 bg-gray-300 rounded w-4/6"></div>
            </div>
            <div className="h-32 bg-gray-300 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex mobile-optimized">
      {/* Responsive Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-72 sm:w-80 md:w-72 lg:w-64 xl:w-72 bg-white shadow-xl transform ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 flex flex-col min-h-screen`}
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
          <div className="px-3 sm:px-4 md:px-6 py-6 sm:py-8 flex-shrink-0">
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
              const IconComponent = item.icon;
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
              );
            })}
          </ul>

          <div className="p-3 sm:p-4 flex-shrink-0 border-t border-gray-100">
            <button 
              onClick={handleSignOut}
              className="group flex items-center space-x-3 sm:space-x-4 w-full px-3 sm:px-4 py-3 sm:py-4 text-[#666666] hover:bg-red-50 hover:text-red-600 rounded-xl sm:rounded-2xl transition-all duration-300 touch-manipulation min-h-[48px] sm:min-h-[56px] border border-transparent hover:border-red-200 text-sm sm:text-base"
            >
              <LogOut className="h-5 w-5 sm:h-6 sm:w-6 flex-shrink-0 transition-transform duration-300 group-hover:scale-110" />
              <span className="font-['Roboto'] font-medium">Sign Out</span>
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
        {/* Responsive Top Bar */}
        <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-30">
          {/* Main Header Row */}
          <div className="flex items-center justify-between px-3 sm:px-4 md:px-6 h-14 sm:h-16 md:h-18 lg:h-16 xl:h-18">
            <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
              <button 
                onClick={() => setSidebarOpen(true)} 
                className="lg:hidden text-[#666666] hover:text-[#6D9886] hover:bg-green-100 flex-shrink-0 p-2 sm:p-3 rounded-xl transition-all touch-manipulation min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px]"
              >
                <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
              <div className="min-w-0 flex-1">
                <h1 className="text-lg sm:text-xl md:text-2xl lg:text-xl xl:text-2xl font-bold text-[#1C1C1C] font-['Poppins'] truncate">
                  {activeTab === "users" ? "User Management" : 
                   activeTab === "staff" ? "Staff Management" : 
                   activeTab === "logged" ? "Recently Active" : 
                   "User Management"}
                </h1>
                <p className="text-xs sm:text-sm text-[#666666] font-['Roboto'] mt-0.5 sm:mt-1 hidden sm:block">
                  {filteredUsers.length} {filteredUsers.length === 1 ? 'user' : 'users'} found
                </p>
              </div>
            </div>

            {/* Mobile Actions */}
            <div className="flex items-center space-x-1.5 sm:space-x-2">
              {/* Quick Search Toggle */}
              <button className="lg:hidden p-2 sm:p-3 text-[#666666] hover:text-[#6D9886] hover:bg-green-100 rounded-xl transition-all touch-manipulation min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px]">
                <Search className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            </div>
          </div>
          
          {/* Mobile Search Bar - Always Visible */}
          <div className="px-3 sm:px-4 md:px-6 pb-3 sm:pb-4 lg:hidden">
            <div className="relative">
              <Search className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-[#666666]" />
              <input
                type="text"
                placeholder="Search users by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 sm:pl-12 pr-3 sm:pr-4 py-3 sm:py-4 bg-gray-50 border-0 rounded-xl sm:rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-300 font-['Roboto'] text-sm sm:text-base touch-manipulation"
              />
            </div>
          </div>
          
          {/* Desktop Search */}
          <div className="hidden lg:block absolute right-3 lg:right-4 xl:right-6 top-1/2 transform -translate-y-1/2">
            <div className="relative">
              <Search className="absolute left-3 lg:left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#666666]" />
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 lg:pl-12 pr-3 lg:pr-4 py-2.5 lg:py-3 border border-gray-200 rounded-lg lg:rounded-xl focus:outline-none focus:ring-2 focus:ring-green-300 font-['Roboto'] w-64 lg:w-72 xl:w-80 touch-manipulation text-sm lg:text-base"
              />
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="min-h-screen admin-container mobile-safe-area-bottom">
          {/* Responsive Tab Navigation */}
          <div className="bg-white border-b border-gray-200 sticky top-[56px] sm:top-[64px] md:top-[72px] lg:top-[64px] xl:top-[72px] z-20">
            <div className="px-3 sm:px-4 md:px-6 py-3 sm:py-4">
              <div className="flex space-x-1.5 sm:space-x-2 overflow-x-auto scrollbar-hide">
                {[
                  { id: "users", label: "Users", icon: Users, count: users.filter(u => u.role === "user").length },
                  { id: "staff", label: "Staff", icon: UserCheck, count: users.filter(u => u.role === "admin" || u.role === "superAdmin").length },
                  { id: "attendance", label: "Attendance", icon: Clock, count: attendance.length },
                  { id: "logged", label: "Active", icon: UserX, count: users.filter(u => u.lastLogin && new Date(u.lastLogin) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length }
                ].map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`group relative flex items-center space-x-2 sm:space-x-3 px-3 sm:px-4 md:px-6 py-2.5 sm:py-3 md:py-4 rounded-xl sm:rounded-2xl transition-all duration-300 font-['Roboto'] admin-tab font-medium whitespace-nowrap touch-manipulation min-h-[48px] sm:min-h-[56px] text-xs sm:text-sm md:text-base ${
                        activeTab === tab.id
                          ? "bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white shadow-lg transform scale-[1.02]"
                          : "bg-gray-50 text-[#666666] hover:bg-green-100 hover:text-[#6D9886] hover:transform hover:scale-[1.01]"
                      }`}
                    >
                      <Icon className={`h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 flex-shrink-0 transition-transform duration-300 ${
                        activeTab === tab.id ? "" : "group-hover:scale-110"
                      }`} />
                      <div className="flex flex-col items-start">
                        <span className="font-semibold">{tab.label}</span>
                        <span className={`text-xs opacity-75 ${
                          activeTab === tab.id ? "text-white" : "text-gray-500"
                        }`}>
                          {tab.count} {tab.count === 1 ? 'user' : 'users'}
                        </span>
                      </div>
                      {activeTab === tab.id && (
                        <div className="absolute inset-0 rounded-xl sm:rounded-2xl bg-white/10 animate-pulse"></div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Responsive Filters */}
          <div className="bg-white border-b border-gray-200">
            <div className="px-3 sm:px-4 md:px-6 py-3 sm:py-4">
              {/* Filter Pills */}
              <div className="flex items-center space-x-2 sm:space-x-3 overflow-x-auto scrollbar-hide pb-1 sm:pb-2">
                <div className="flex items-center space-x-1.5 sm:space-x-2 bg-gray-50 rounded-xl sm:rounded-2xl p-2 sm:p-3 whitespace-nowrap">
                  <Filter className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#666666] flex-shrink-0" />
                  <span className="text-xs sm:text-sm font-medium text-[#666666]">Filters:</span>
                </div>
                
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="appearance-none bg-transparent border-0 outline-none text-xs sm:text-sm font-medium text-[#666666] cursor-pointer hover:text-[#6D9886] transition-colors min-w-[80px] sm:min-w-[100px] pr-5 sm:pr-6 py-1.5 sm:py-2"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                    backgroundPosition: 'right 0.25rem center',
                    backgroundRepeat: 'no-repeat',
                    backgroundSize: '1.25em 1.25em'
                  }}
                >
                  <option value="all">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Pending">Pending</option>
                </select>
                
                <div className="w-px h-4 sm:h-6 bg-gray-300 flex-shrink-0"></div>
                
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="appearance-none bg-transparent border-0 outline-none text-xs sm:text-sm font-medium text-[#666666] cursor-pointer hover:text-[#6D9886] transition-colors min-w-[80px] sm:min-w-[100px] pr-5 sm:pr-6 py-1.5 sm:py-2"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                    backgroundPosition: 'right 0.25rem center',
                    backgroundRepeat: 'no-repeat',
                    backgroundSize: '1.25em 1.25em'
                  }}
                >
                  <option value="all">Acess Levels</option>
                  <option value="superAdmin">Super Admin</option>
                  <option value="admin">Admin</option>
                  <option value="user">User</option>
                </select>
              </div>
            </div>
          </div>

          {/* Responsive Action Buttons - Users Tab */}
          {activeTab === "users" && (
            <div className="bg-white border-b border-gray-200">
              <div className="px-3 sm:px-4 md:px-6 py-3 sm:py-4">
                <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 md:gap-4">
                  <button
                    onClick={handleExportUsers}
                    className="group bg-gradient-to-r from-emerald-600 to-emerald-700 text-white px-4 sm:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl hover:shadow-lg transition-all duration-300 font-['Roboto'] flex items-center justify-center space-x-2 sm:space-x-3 admin-button text-sm sm:text-base font-semibold shadow-md hover:transform hover:scale-[1.02] touch-manipulation min-h-[48px] sm:min-h-[56px] flex-1"
                  >
                    <Users className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0 transition-transform duration-300 group-hover:scale-110" />
                    <span>Export PDF</span>
                    <div className="hidden sm:block w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white/30 rounded-full animate-pulse"></div>
                  </button>
                </div>
              </div>
            </div>
          )}

              {/*add staff*/}
          {/* Responsive Action Buttons - Staff Tab Only */}
          {activeTab === "staff" && (
            <div className="bg-white border-b border-gray-200">
              <div className="px-3 sm:px-4 md:px-6 py-3 sm:py-4">
                <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 md:gap-4">
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="group bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white px-4 sm:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl hover:shadow-lg transition-all duration-300 font-['Roboto'] flex items-center justify-center space-x-2 sm:space-x-3 admin-button text-sm sm:text-base font-semibold shadow-md hover:transform hover:scale-[1.02] touch-manipulation min-h-[48px] sm:min-h-[56px] flex-1"
                  >
                    <Users className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0 transition-transform duration-300 group-hover:scale-110" />
                    <span>Add New Staff</span>
                    <div className="hidden sm:block w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white/30 rounded-full animate-pulse"></div>
                  </button>
                  
                  <button
                    onClick={handleExportStaff}
                    className="group bg-gradient-to-r from-emerald-600 to-emerald-700 text-white px-4 sm:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl hover:shadow-lg transition-all duration-300 font-['Roboto'] flex items-center justify-center space-x-2 sm:space-x-3 admin-button text-sm sm:text-base font-semibold shadow-md hover:transform hover:scale-[1.02] touch-manipulation min-h-[48px] sm:min-h-[56px] flex-1"
                  >
                    <Calendar className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0 transition-transform duration-300 group-hover:scale-110" />
                    <span>Export PDF</span>
                    <div className="hidden sm:block w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white/30 rounded-full animate-pulse"></div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Responsive Action Buttons - Attendance Tab Only */}
          {activeTab === "attendance" && (
            <div className="bg-white border-b border-gray-200">
              <div className="px-3 sm:px-4 md:px-6 py-3 sm:py-4">
                <div className="flex flex-col lg:flex-row gap-4">
                  {/* Date Filter */}
                  <div className="flex items-center space-x-2">
                    <label className="text-sm font-medium text-[#666666] whitespace-nowrap">Date:</label>
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6D9886] text-sm"
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 ml-auto">
                    <button
                      onClick={() => {
                        resetAttendanceForm();
                        setShowAttendanceModal(true);
                      }}
                      className="group bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white px-4 sm:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl hover:shadow-lg transition-all duration-300 font-['Roboto'] flex items-center justify-center space-x-2 sm:space-x-3 admin-button text-sm sm:text-base font-semibold shadow-md hover:transform hover:scale-[1.02] touch-manipulation min-h-[48px] sm:min-h-[56px]"
                    >
                      <Plus className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0 transition-transform duration-300 group-hover:scale-110" />
                      <span>Add Attendance</span>
                    </button>
                    
                    <div className="flex space-x-2">
                      <button
                        onClick={() => window.open(`/api/admin/attendance/export?date=${selectedDate}&format=pdf`, '_blank')}
                        className="group bg-gradient-to-r from-red-600 to-red-700 text-white px-4 sm:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl hover:shadow-lg transition-all duration-300 font-['Roboto'] flex items-center justify-center space-x-2 sm:space-x-3 admin-button text-sm sm:text-base font-semibold shadow-md hover:transform hover:scale-[1.02] touch-manipulation min-h-[48px] sm:min-h-[56px]"
                      >
                        <Download className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0 transition-transform duration-300 group-hover:scale-110" />
                        <span>PDF</span>
                      </button>
                      <button
                        onClick={() => window.open(`/api/admin/attendance/export?date=${selectedDate}&format=excel`, '_blank')}
                        className="group bg-gradient-to-r from-green-600 to-green-700 text-white px-4 sm:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl hover:shadow-lg transition-all duration-300 font-['Roboto'] flex items-center justify-center space-x-2 sm:space-x-3 admin-button text-sm sm:text-base font-semibold shadow-md hover:transform hover:scale-[1.02] touch-manipulation min-h-[48px] sm:min-h-[56px]"
                      >
                        <Download className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0 transition-transform duration-300 group-hover:scale-110" />
                        <span>Excel</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Mobile-First Bulk Actions */}
          {selectedUsers.length > 0 && activeTab !== "logged" && (
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-blue-200 shadow-2xl z-40 lg:relative lg:bottom-auto lg:left-auto lg:right-auto lg:border-t-0 lg:shadow-lg lg:rounded-2xl lg:mx-4 sm:lg:mx-6 lg:mb-6">
              <div className="px-4 sm:px-6 py-4 lg:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  {/* Selection Info */}
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl shadow-lg flex-shrink-0">
                      <span className="text-white font-bold text-lg">
                        {selectedUsers.length}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 font-['Poppins']">
                        {selectedUsers.length} user{selectedUsers.length !== 1 ? 's' : ''} selected
                      </h3>
                      <p className="text-sm text-gray-600 font-['Roboto'] hidden sm:block">
                        Choose an action to perform on selected users
                      </p>
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
                    <button
                      onClick={() => handleBulkAction("activate")}
                      className="group flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-300 hover:transform hover:scale-[1.02] admin-bulk-button touch-manipulation min-h-[48px] flex-1 sm:flex-none"
                    >
                      <svg className="w-5 h-5 flex-shrink-0 transition-transform duration-300 group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                      <span>Activate</span>
                    </button>
                    <button
                      onClick={() => handleBulkAction("deactivate")}
                      className="group flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-300 hover:transform hover:scale-[1.02] admin-bulk-button touch-manipulation min-h-[48px] flex-1 sm:flex-none"
                    >
                      <svg className="w-5 h-5 flex-shrink-0 transition-transform duration-300 group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636M5.636 18.364l12.728-12.728" />
                      </svg>
                      <span>Deactivate</span>
                    </button>
                    <button
                      onClick={() => setSelectedUsers([])}
                      className="group flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-300 hover:transform hover:scale-[1.02] admin-bulk-button touch-manipulation min-h-[48px] flex-1 sm:flex-none"
                    >
                      <svg className="w-5 h-5 flex-shrink-0 transition-transform duration-300 group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      <span>Clear</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
          

          {/* Attendance Tab Content */}
          {activeTab === "attendance" && (
            <div className="p-3 sm:p-4 md:p-6">
              {attendanceLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#6D9886]"></div>
                </div>
              ) : attendance.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <Clock className="h-16 w-16 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No attendance records found</h3>
                  <p className="text-gray-500 text-center mb-4">
                    No attendance records for {new Date(selectedDate).toLocaleDateString()}.
                  </p>
                  <button
                    onClick={() => setShowAttendanceModal(true)}
                    className="bg-[#6D9886] text-white px-4 py-2 rounded-lg hover:bg-[#5a8070] transition-all font-medium"
                  >
                    Add First Record
                  </button>
                </div>
              ) : (
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Staff Member</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check In</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check Out</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notes</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {attendance.map((record) => (
                          <tr key={record._id} className="hover:bg-gray-50">
                            <td className="px-4 py-4 whitespace-nowrap">
                              <div>
                                <div className="text-sm font-medium text-gray-900">{record.staffName}</div>
                                <div className="text-sm text-gray-500">{record.staffEmail}</div>
                              </div>
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getAttendanceStatusColor(record.status)}`}>
                                {getAttendanceStatusIcon(record.status)}
                                <span className="ml-1">{record.status}</span>
                              </span>
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                              {formatSriLankanTime(record.checkInTime)}
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                              {formatSriLankanTime(record.checkOutTime)}
                            </td>
                            <td className="px-4 py-4 text-sm text-gray-900 max-w-xs truncate">
                              {record.notes || '-'}
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => setViewAttendance(record)}
                                  className="text-green-600 hover:text-green-900"
                                  title="View Details"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => {
                                    setEditAttendance(record);
                                    setAttendanceForm({
                                      staffId: record.staffId._id || record.staffId,
                                      date: new Date(record.date).toISOString().split('T')[0],
                                      status: record.status,
                                      checkInTime: record.checkInTime ? toFormDateTimeString(record.checkInTime) : "",
                                      checkOutTime: record.checkOutTime ? toFormDateTimeString(record.checkOutTime) : "",
                                      leaveType: record.leaveType || "",
                                      leaveReason: record.leaveReason || "",
                                      notes: record.notes || ""
                                    });
                                  }}
                                  className="text-blue-600 hover:text-blue-900"
                                  title="Edit"
                                >
                                  <Edit className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteAttendance(record._id)}
                                  className="text-red-600 hover:text-red-900"
                                  title="Delete"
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
              )}
            </div>
          )}

          {/* user */}
          {/* Mobile-First Users Display */}
          {activeTab !== "attendance" && (
            <div className={`${selectedUsers.length > 0 ? 'pb-32 lg:pb-6' : 'pb-6'}`}>
            {/* Desktop Table */}
            <div className="hidden lg:block bg-white rounded-2xl shadow-sm overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    {activeTab !== "logged" && (
                      <th className="px-6 py-4 text-left">
                        <button
                          onClick={handleSelectAll}
                          className="flex items-center space-x-2 text-xs font-medium text-[#666666] uppercase tracking-wider hover:text-[#6D9886] transition-colors touch-manipulation min-h-[32px]"
                        >
                          {selectedUsers.length === filteredUsers.length ? (
                            <CheckSquare className="h-4 w-4 flex-shrink-0" />
                          ) : (
                            <Square className="h-4 w-4 flex-shrink-0" />
                          )}
                          <span>Select</span>
                        </button>
                      </th>
                    )}
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#666666] uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#666666] uppercase tracking-wider">
                      Acess Level
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#666666] uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#666666] uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-[#666666] uppercase tracking-wider">
                      Last Login
                    </th>
                    {activeTab !== "logged" && (
                      <th className="px-6 py-4 text-left text-xs font-medium text-[#666666] uppercase tracking-wider">
                        Actions
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredUsers.map((user) => (
                    <tr key={user._id} className="hover:bg-gray-50 transition-colors">
                      {activeTab !== "logged" && (
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center justify-center">
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                checked={selectedUsers.includes(user._id)}
                                onChange={() => handleSelectUser(user._id)}
                                className="sr-only peer"
                              />
                              <div className="relative w-5 h-5 bg-white border-2 border-gray-300 rounded-md peer-checked:bg-[#6D9886] peer-checked:border-[#6D9886] peer-focus:ring-2 peer-focus:ring-[#6D9886] peer-focus:ring-opacity-20 transition-all duration-200">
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
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-[#6D9886] flex items-center justify-center">
                              <span className="text-white font-medium text-sm">
                                {user.name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase()}
                              </span>
                            </div>
                          </div>
                          <div className="ml-4 min-w-0 flex-1">
                            <div className="text-sm font-medium text-[#1C1C1C] font-['Poppins'] truncate">
                              {user.name || "N/A"}
                            </div>
                            <div className="text-sm text-[#666666] font-['Roboto'] flex items-center truncate">
                              <Mail className="h-3 w-3 mr-1 flex-shrink-0" />
                              <span className="truncate">{user.email}</span>
                            </div>
                            {user.phone && (
                              <div className="text-sm text-[#666666] font-['Roboto'] flex items-center truncate">
                                <Phone className="h-3 w-3 mr-1 flex-shrink-0" />
                                <span className="truncate">{user.phone}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRoleColor(user.role)}`}>
                          {user.role || "user"}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(user.status)}`}>
                          {user.status || "Active"}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-[#666666] font-['Roboto']">
                        {user.department || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-[#666666] font-['Roboto']">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-2 text-gray-400 flex-shrink-0" />
                          <div>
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
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex items-center space-x-2">
                            {/* View button - admins can view all staff members including super admins */}
                            {(user.role === "admin" || user.role === "superAdmin" || user.role === "user") && (
                              <button
                                onClick={() => handleViewClick(user)}
                                className="p-2 text-green-600 hover:text-green-900 hover:bg-green-50 rounded-lg transition-all flex-shrink-0"
                                title="View details"
                              >
                                <svg className="h-4 w-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 6 1 6 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                              </button>
                            )}
                            {/* Edit button - restricted based on roles */}
                            {(session?.user?.role === "superAdmin" || 
                              (session?.user?.role === "admin" && user.role !== "admin" && user.role !== "superAdmin")) && (
                              <button
                                onClick={() => handleEditClick(user)}
                                className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg transition-all flex-shrink-0"
                                title="Edit user"
                              >
                                <Edit className="h-4 w-4 flex-shrink-0" />
                              </button>
                            )}
                            
                            {/* Delete button - restricted based on roles */}
                            {(session?.user?.role === "superAdmin" || 
                              (session?.user?.role === "admin" && user.role !== "admin" && user.role !== "superAdmin")) && (
                              <button
                                onClick={() => handleDeleteClick(user)}
                                className="p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded-lg transition-all flex-shrink-0"
                                title="Delete user"
                              >
                                <Trash2 className="h-4 w-4 flex-shrink-0" />
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* Responsive Card Layout */}
            <div className="lg:hidden px-3 sm:px-4 md:px-6">
              <div className="space-y-3 sm:space-y-4">
                {filteredUsers.map((user) => (
                  <div key={user._id} className="group bg-white rounded-xl sm:rounded-2xl p-4 sm:p-5 md:p-6 shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100 hover:border-[#6D9886] hover:border-opacity-20 mobile-table-card">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3 sm:space-x-4 flex-1 min-w-0">
                        {/* Enhanced User Avatar */}
                        <div className="relative flex-shrink-0">
                          <div className="h-14 w-14 sm:h-16 sm:w-16 md:h-14 md:w-14 rounded-xl sm:rounded-2xl bg-gradient-to-br from-[#6D9886] to-[#5a8070] flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300">
                            <span className="text-white font-bold text-lg sm:text-xl md:text-lg">
                              {user.name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase()}
                            </span>
                          </div>
                          {/* Online Status Indicator */}
                          {user.lastLogin && new Date(user.lastLogin) > new Date(Date.now() - 24 * 60 * 60 * 1000) && (
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 bg-green-500 border-2 border-white rounded-full animate-pulse"></div>
                          )}
                          {/* Selection Checkbox */}
                          {activeTab !== "logged" && (
                            <div className="absolute -top-1.5 sm:-top-2 -left-1.5 sm:-left-2">
                              <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={selectedUsers.includes(user._id)}
                                  onChange={() => handleSelectUser(user._id)}
                                  className="sr-only peer"
                                />
                                <div className="relative w-5 h-5 sm:w-6 sm:h-6 bg-white border-2 border-gray-300 rounded-md sm:rounded-lg peer-checked:bg-[#6D9886] peer-checked:border-[#6D9886] peer-focus:ring-2 peer-focus:ring-[#6D9886] peer-focus:ring-opacity-30 transition-all duration-200 shadow-lg">
                                  {selectedUsers.includes(user._id) && (
                                    <svg className="absolute inset-0 w-full h-full text-white p-0.5 sm:p-1" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                  )}
                                </div>
                              </label>
                            </div>
                          )}
                        </div>
                      
                        {/* Enhanced User Info */}
                        <div className="flex-1 min-w-0 space-y-2.5 sm:space-y-3">
                          {/* User Details */}
                          <div>
                            <h3 className="text-base sm:text-lg font-bold text-[#1C1C1C] font-['Poppins'] truncate group-hover:text-[#6D9886] transition-colors">
                              {user.name || "N/A"}
                            </h3>
                            <div className="flex items-center mt-1.5 sm:mt-2 text-xs sm:text-sm text-[#666666] font-['Roboto']">
                              <Mail className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2 flex-shrink-0 text-[#6D9886]" />
                              <span className="truncate">{user.email}</span>
                            </div>
                            {user.phone && (
                              <div className="flex items-center mt-1 text-xs sm:text-sm text-[#666666] font-['Roboto']">
                                <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2 flex-shrink-0 text-[#6D9886]" />
                                <span className="truncate">{user.phone}</span>
                              </div>
                            )}
                          </div>
                          
                          {/* Enhanced Status Badges */}
                          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                            <span className={`inline-flex items-center px-2 sm:px-3 py-1 text-xs sm:text-sm font-semibold rounded-full ${getRoleColor(user.role)} mobile-badge`}>
                              {user.role || "user"}
                            </span>
                            <span className={`inline-flex items-center px-2 sm:px-3 py-1 text-xs sm:text-sm font-semibold rounded-full ${getStatusColor(user.status)} mobile-badge`}>
                              {user.status || "Active"}
                            </span>
                            {user.department && (
                              <span className="inline-flex items-center px-2 sm:px-3 py-1 text-xs sm:text-sm font-medium rounded-full bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 mobile-badge">
                                {user.department}
                              </span>
                            )}
                          </div>
                          
                          {/* Enhanced Last Login */}
                          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                            <div className="flex items-center text-xs sm:text-sm text-[#666666] font-['Roboto'] min-w-0 flex-1">
                              <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2 text-[#6D9886] flex-shrink-0" />
                              <span className="truncate">
                                {user.lastLogin 
                                  ? new Date(user.lastLogin).toLocaleString('en-US', {
                                      year: '2-digit',
                                      month: 'short',
                                      day: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit',
                                      hour12: true
                                    })
                                  : "Never logged in"
                                }
                              </span>
                            </div>
                            
                            {/* Quick Actions */}
                            {activeTab !== "logged" && (
                              <div className="flex items-center space-x-1 sm:space-x-2 ml-2">
                                {(user.role === "admin" || user.role === "superAdmin" || user.role === "user") && (
                                  <button
                                    onClick={() => handleViewClick(user)}
                                    className="p-1.5 sm:p-2 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg sm:rounded-xl transition-all mobile-action-button group/btn flex-shrink-0"
                                    title="View details"
                                  >
                                    <svg className="h-4 w-4 sm:h-5 sm:w-5 transition-transform duration-300 group-hover/btn:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 6 1 6 0z" />
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                    </svg>
                                  </button>
                                )}
                                {/* Edit button - restricted based on roles */}
                                {(session?.user?.role === "superAdmin" || 
                                  (session?.user?.role === "admin" && user.role !== "admin" && user.role !== "superAdmin")) && (
                                  <button
                                    onClick={() => handleEditClick(user)}
                                    className="p-1.5 sm:p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg sm:rounded-xl transition-all mobile-action-button group/btn flex-shrink-0"
                                    title="Edit user"
                                  >
                                    <Edit className="h-4 w-4 sm:h-5 sm:w-5 transition-transform duration-300 group-hover/btn:scale-110" />
                                  </button>
                                )}
                                
                                {/* Delete button - restricted based on roles */}
                                {(session?.user?.role === "superAdmin" || 
                                  (session?.user?.role === "admin" && user.role !== "admin" && user.role !== "superAdmin")) && (
                                  <button
                                    onClick={() => handleDeleteClick(user)}
                                    className="p-1.5 sm:p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg sm:rounded-xl transition-all mobile-action-button group/btn flex-shrink-0"
                                    title="Delete user"
                                  >
                                    <Trash2 className="h-4 w-4 sm:h-5 sm:w-5 transition-transform duration-300 group-hover/btn:scale-110" />
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Enhanced Empty State */}
            {filteredUsers.length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 sm:py-16 px-4 sm:px-6">
                <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl sm:rounded-3xl flex items-center justify-center mb-4 sm:mb-6 shadow-lg">
                  <Users className="h-10 w-10 sm:h-12 sm:w-12 md:h-16 md:w-16 text-gray-400" />
                </div>
                <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2 font-['Poppins'] text-center">
                  No users found
                </h3>
                <p className="text-sm sm:text-base text-gray-600 font-['Roboto'] text-center max-w-sm sm:max-w-md mb-4 sm:mb-6 leading-relaxed">
                  {searchTerm || statusFilter !== "all" || roleFilter !== "all" 
                    ? "No users match your current search and filter criteria. Try adjusting your filters or search terms."
                    : "No users have been added yet. Start by adding your first user to the system."
                  }
                </p>
                {activeTab === "staff" && !searchTerm && statusFilter === "all" && roleFilter === "all" && (
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl hover:shadow-lg transition-all duration-300 font-['Roboto'] font-semibold flex items-center space-x-2 hover:transform hover:scale-[1.02] text-sm sm:text-base"
                  >
                    <Users className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                    <span>Add First Staff Member</span>
                  </button>
                )}
              </div>
            )}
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

      {/* Edit User Modal */}
      {editUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-3 sm:p-4 z-50">
          <div className="bg-white rounded-lg sm:rounded-xl p-4 sm:p-5 md:p-6 w-full max-w-sm sm:max-w-md max-h-[90vh] overflow-y-auto shadow-2xl modal-content mobile-modal">
            <div className="flex items-center justify-between mb-4 sm:mb-5">
              <h3 className="text-base sm:text-lg md:text-xl font-semibold text-[#1C1C1C] font-['Poppins']">Edit User</h3>
              <button
                onClick={() => setEditUser(null)}
                className="text-[#666666] hover:text-[#1C1C1C] flex-shrink-0 p-1.5 sm:p-2 rounded-lg hover:bg-gray-100 transition-all touch-manipulation min-h-[40px] min-w-[40px]"
              >
                <X className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
            </div>
            <form onSubmit={handleEditSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#1C1C1C] mb-2 font-['Roboto']">Name</label>
                <input
                  type="text"
                  name="name"
                  value={editForm.name}
                  onChange={handleEditFormChange}
                  className="w-full px-4 py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-base transition-all touch-manipulation"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1C1C1C] mb-2 font-['Roboto']">Email</label>
                <input
                  type="email"
                  name="email"
                  value={editForm.email}
                  onChange={handleEditFormChange}
                  className="w-full px-4 py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-base transition-all touch-manipulation"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1C1C1C] mb-2 font-['Roboto']">Acess Level</label>
                <select
                  name="role"
                  value={editForm.role}
                  onChange={handleEditFormChange}
                  className="w-full px-4 py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-base bg-white transition-all touch-manipulation"
                >
                  {/* Role options based on current user's role and user being edited */}
                  {session?.user?.role === "superAdmin" ? (
                    // Super admins can assign any role
                    <>
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                      <option value="superAdmin">Super Admin</option>
                    </>
                  ) : (
                    // Regular admins can only manage regular users
                    <>
                      <option value="user">User</option>
                      {/* Only allow admin selection if it's not editing an existing admin/superAdmin */}
                      {editUser?.role !== "admin" && editUser?.role !== "superAdmin" && (
                        <option value="admin">Admin</option>
                      )}
                      {/* Show current role even if it can't be changed */}
                      {editUser?.role === "admin" && (
                        <option value="admin" disabled>Admin (Cannot modify)</option>
                      )}
                      {editUser?.role === "superAdmin" && (
                        <option value="superAdmin" disabled>Super Admin (Cannot modify)</option>
                      )}
                    </>
                  )}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1C1C1C] mb-2 font-['Roboto']">Status</label>
                <select
                  name="status"
                  value={editForm.status}
                  onChange={handleEditFormChange}
                  className="w-full px-4 py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-base bg-white transition-all touch-manipulation"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1C1C1C] mb-2 font-['Roboto']">Role</label>
                <input
                  type="text"
                  name="department"
                  value={editForm.department}
                  onChange={handleEditFormChange}
                  className="w-full px-4 py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-base transition-all touch-manipulation"
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-3 pt-6">
                <button
                  type="submit"
                  className="flex-1 bg-[#6D9886] text-white py-3 rounded-lg hover:bg-[#5a8070] transition-all font-['Roboto'] font-medium text-base touch-manipulation min-h-[48px]"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setEditUser(null)}
                  className="flex-1 bg-gray-300 text-[#1C1C1C] py-3 rounded-lg hover:bg-gray-400 transition-all font-['Roboto'] font-medium text-base touch-manipulation min-h-[48px]"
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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-5 sm:p-6 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl modal-content mobile-modal">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg sm:text-xl font-semibold text-[#1C1C1C] font-['Poppins']">Add New Staff/Admin</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-[#666666] hover:text-[#1C1C1C] p-2 rounded-lg hover:bg-gray-100 transition-all touch-manipulation"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#1C1C1C] mb-2 font-['Roboto']">Name</label>
                <input
                  type="text"
                  name="name"
                  value={addForm.name}
                  onChange={handleAddFormChange}
                  required
                  className="w-full px-4 py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-base transition-all touch-manipulation"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1C1C1C] mb-2 font-['Roboto']">Email</label>
                <input
                  type="email"
                  name="email"
                  value={addForm.email}
                  onChange={handleAddFormChange}
                  required
                  className="w-full px-4 py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-base transition-all touch-manipulation"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1C1C1C] mb-2 font-['Roboto']">Acess Level</label>
                <select
                  name="role"
                  value={addForm.role}
                  onChange={handleAddFormChange}
                  className="w-full px-4 py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-base bg-white transition-all touch-manipulation"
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
                <label className="block text-sm font-medium text-[#1C1C1C] mb-2 font-['Roboto']">Role</label>
                <input
                  type="text"
                  name="department"
                  value={addForm.department}
                  onChange={handleAddFormChange}
                  className="w-full px-4 py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-base transition-all touch-manipulation"
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-3 pt-6">
                <button
                  type="submit"
                  className="flex-1 bg-[#6D9886] text-white py-3 rounded-lg hover:bg-[#5a8070] transition-all font-['Roboto'] font-medium text-base touch-manipulation min-h-[48px]"
                >
                  Add Staff
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 bg-gray-300 text-[#1C1C1C] py-3 rounded-lg hover:bg-gray-400 transition-all font-['Roboto'] font-medium text-base touch-manipulation min-h-[48px]"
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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-5 sm:p-6 w-full max-w-sm shadow-2xl modal-content mobile-modal">
            <div className="mb-5">
              <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 rounded-full bg-red-100">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
                </svg>
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900 text-center font-['Poppins']">Delete User</h3>
            </div>
            
            <div className="mb-6">
              <p className="text-gray-600 text-base text-center font-['Roboto']">
                Are you sure you want to delete this user? This action cannot be undone.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleDeleteConfirm}
                className="flex-1 bg-red-600 text-white py-3 px-4 rounded-lg text-base font-medium hover:bg-red-700 transition-all touch-manipulation min-h-[48px]"
              >
                Delete User
              </button>
              <button
                onClick={handleDeleteCancel}
                className="flex-1 bg-gray-300 text-gray-700 py-3 px-4 rounded-lg text-base font-medium hover:bg-gray-400 transition-all touch-manipulation min-h-[48px]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Staff Details Modal */}
      {showViewModal && viewUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-5 sm:p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl modal-content mobile-modal">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl sm:text-2xl font-semibold text-[#1C1C1C] font-['Poppins']">
                {viewUser.role === "user" ? "User Details" : "Staff Details"}
              </h3>
              <button
                onClick={handleViewClose}
                className="text-[#666666] hover:text-[#1C1C1C] p-2 rounded-lg hover:bg-gray-100 transition-all touch-manipulation"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-6">
              {viewUser.role === "user" ? (
                // Different view for regular users
                <>
                  {/* User Header */}
                  <div className="flex flex-col items-center text-center p-4 bg-gray-50 rounded-lg space-y-4">
                    <div className="h-20 w-20 rounded-full bg-[#6D9886] flex items-center justify-center">
                      <span className="text-white font-bold text-2xl">
                        {viewUser.name?.charAt(0)?.toUpperCase() || viewUser.email?.charAt(0)?.toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h4 className="text-xl font-semibold text-[#1C1C1C] font-['Poppins']">
                        {viewUser.name || "N/A"}
                      </h4>
                      <p className="text-[#666666] font-['Roboto']">{viewUser.email}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getRoleColor(viewUser.role)}`}>
                        {viewUser.role || "user"}
                      </span>
                      <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(viewUser.status)}`}>
                        {viewUser.status || "Active"}
                      </span>
                    </div>
                  </div>

                  {/* User Information List */}
                  <div className="space-y-4">
                    <h5 className="text-lg font-semibold text-[#1C1C1C] font-['Poppins']">User Information</h5>
                    <ul className="space-y-3">
                      <li className="flex items-center space-x-3 text-[#1C1C1C] font-['Roboto']">
                        <Mail className="h-5 w-5 text-[#6D9886] flex-shrink-0" />
                        <span>Email: {viewUser.email || "N/A"}</span>
                      </li>
                      {viewUser.phone && (
                        <li className="flex items-center space-x-3 text-[#1C1C1C] font-['Roboto']">
                          <Phone className="h-5 w-5 text-[#6D9886] flex-shrink-0" />
                          <span>Phone: {viewUser.phone}</span>
                        </li>
                      )}
                      <li className="flex items-center space-x-3 text-[#1C1C1C] font-['Roboto']">
                        <UserCheck className="h-5 w-5 text-[#6D9886] flex-shrink-0" />
                        <span>Status: {viewUser.status || "N/A"}</span>
                      </li>
                      <li className="flex items-center space-x-3 text-[#1C1C1C] font-['Roboto']">
                        <Calendar className="h-5 w-5 text-[#6D9886] flex-shrink-0" />
                        <span>
                          Last Login:{" "}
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
                        </span>
                      </li>
                      <li className="flex items-center space-x-3 text-[#1C1C1C] font-['Roboto']">
                        <Calendar className="h-5 w-5 text-[#6D9886] flex-shrink-0" />
                        <span>
                          Joined On:{" "}
                          {viewUser.createdAt 
                            ? new Date(viewUser.createdAt).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                              })
                            : "N/A"
                          }
                        </span>
                      </li>
                    </ul>
                  </div>

                  {/* Action Buttons - No Edit for Users */}
                  <div className="flex justify-center pt-6 border-t border-gray-200 mt-6">
                    <button
                      onClick={handleViewClose}
                      className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-all font-['Roboto'] font-medium text-base touch-manipulation min-h-[48px]"
                    >
                      Close
                    </button>
                  </div>
                </>
              ) : (
                // Original staff view
                <>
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
                          <label className="block text-sm font-medium text-[#666666] font-['Roboto']">Acess Level</label>
                          <p className="text-[#1C1C1C] font-['Roboto'] capitalize">{viewUser.role || "N/A"}</p>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-[#666666] font-['Roboto']">Status</label>
                          <p className="text-[#1C1C1C] font-['Roboto']">{viewUser.status || "N/A"}</p>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-[#666666] font-['Roboto']">Role</label>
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
                  <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-200 mt-6">
                    <button
                      onClick={() => {
                        handleViewClose();
                        handleEditClick(viewUser);
                      }}
                      className="flex items-center justify-center space-x-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-['Roboto'] font-medium text-base touch-manipulation min-h-[48px] flex-1 sm:flex-none"
                    >
                      <Edit className="h-5 w-5" />
                      <span>Edit Staff</span>
                    </button>
                    
                    <button
                      onClick={handleViewClose}
                      className="flex items-center justify-center space-x-2 px-4 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-all font-['Roboto'] font-medium text-base touch-manipulation min-h-[48px] flex-1 sm:flex-none"
                    >
                      <X className="h-5 w-5" />
                      <span>Close</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Attendance Modal */}
      {(showAttendanceModal || editAttendance) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-[#1C1C1C] font-['Poppins']">
                {editAttendance ? 'Edit Attendance Record' : 'Add Attendance Record'}
              </h3>
              <button
                onClick={() => {
                  setShowAttendanceModal(false);
                  setEditAttendance(null);
                  resetAttendanceForm();
                }}
                className="text-[#666666] hover:text-[#1C1C1C] p-2 rounded-lg hover:bg-gray-100 transition-all"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={editAttendance ? handleEditAttendance : handleAddAttendance} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#1C1C1C] mb-2 font-['Roboto']">Staff Member *</label>
                  <select
                    value={attendanceForm.staffId}
                    onChange={(e) => setAttendanceForm({ ...attendanceForm, staffId: e.target.value })}
                    required
                    className="w-full px-4 py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-base"
                  >
                    <option value="">Select Staff Member</option>
                    {users.filter(user => user.role === "admin" || user.role === "superAdmin").map(member => (
                      <option key={member._id} value={member._id}>
                        {member.name} ({member.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#1C1C1C] mb-2 font-['Roboto']">Date *</label>
                  <input
                    type="date"
                    value={attendanceForm.date}
                    onChange={(e) => setAttendanceForm({ ...attendanceForm, date: e.target.value })}
                    required
                    className="w-full px-4 py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-base"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1C1C1C] mb-2 font-['Roboto']">Status *</label>
                <select
                  value={attendanceForm.status}
                  onChange={(e) => setAttendanceForm({ ...attendanceForm, status: e.target.value })}
                  required
                  className="w-full px-4 py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-base"
                >
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                  <option value="Leave">Leave</option>
                </select>
              </div>

              {attendanceForm.status === "Present" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-[#1C1C1C] mb-2 font-['Roboto']">Check In Time</label>
                      <input
                        type="datetime-local"
                        value={attendanceForm.checkInTime ? toFormDateTimeString(attendanceForm.checkInTime) : ''}
                        onChange={(e) => setAttendanceForm({ ...attendanceForm, checkInTime: e.target.value })}
                        className="w-full px-4 py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-base"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[#1C1C1C] mb-2 font-['Roboto']">Check Out Time</label>
                      <input
                        type="datetime-local"
                        value={attendanceForm.checkOutTime ? toFormDateTimeString(attendanceForm.checkOutTime) : ''}
                        onChange={(e) => setAttendanceForm({ ...attendanceForm, checkOutTime: e.target.value })}
                        className="w-full px-4 py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-base"
                      />
                    </div>
                  </div>
                  
                </div>
              )}

              {attendanceForm.status === "Leave" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#1C1C1C] mb-2 font-['Roboto']">Leave Type</label>
                    <select
                      value={attendanceForm.leaveType}
                      onChange={(e) => setAttendanceForm({ ...attendanceForm, leaveType: e.target.value })}
                      className="w-full px-4 py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-base"
                    >
                      <option value="">Select Leave Type</option>
                      <option value="Sick Leave">Sick Leave</option>
                      <option value="Personal Leave">Personal Leave</option>
                      <option value="Vacation">Vacation</option>
                      <option value="Emergency">Emergency</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#1C1C1C] mb-2 font-['Roboto']">Leave Reason</label>
                    <input
                      type="text"
                      value={attendanceForm.leaveReason}
                      onChange={(e) => setAttendanceForm({ ...attendanceForm, leaveReason: e.target.value })}
                      placeholder="Enter leave reason"
                      className="w-full px-4 py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-base"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-[#1C1C1C] mb-2 font-['Roboto']">Notes</label>
                <textarea
                  value={attendanceForm.notes}
                  onChange={(e) => setAttendanceForm({ ...attendanceForm, notes: e.target.value })}
                  rows={3}
                  placeholder="Enter any additional notes"
                  className="w-full px-4 py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-base"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-6">
                <button
                  type="submit"
                  className="flex-1 bg-[#6D9886] text-white py-3 rounded-lg hover:bg-[#5a8070] transition-all font-['Roboto'] font-medium text-base touch-manipulation min-h-[48px]"
                >
                  {editAttendance ? 'Update Record' : 'Add Record'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAttendanceModal(false);
                    setEditAttendance(null);
                    resetAttendanceForm();
                  }}
                  className="flex-1 bg-gray-300 text-[#1C1C1C] py-3 rounded-lg hover:bg-gray-400 transition-all font-['Roboto'] font-medium text-base touch-manipulation min-h-[48px]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Attendance Details Modal */}
      {viewAttendance && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-[#1C1C1C] font-['Poppins']">
                  Attendance Details
                </h3>
                <button
                  onClick={() => setViewAttendance(null)}
                  className="text-[#666666] hover:text-[#1C1C1C] p-2 rounded-lg hover:bg-gray-100 transition-all"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Staff Information */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="text-lg font-semibold text-[#1C1C1C] mb-3 font-['Roboto']">Staff Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-[#666666] mb-1">Staff Name</label>
                      <p className="text-[#1C1C1C] font-medium">{viewAttendance.staffName}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#666666] mb-1">Email</label>
                      <p className="text-[#1C1C1C]">{viewAttendance.staffEmail}</p>
                    </div>
                  </div>
                </div>

                {/* Attendance Information */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="text-lg font-semibold text-[#1C1C1C] mb-3 font-['Roboto']">Attendance Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-[#666666] mb-1">Date</label>
                      <p className="text-[#1C1C1C] font-medium">
                        {new Date(viewAttendance.date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#666666] mb-1">Status</label>
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getAttendanceStatusColor(viewAttendance.status)}`}>
                        {getAttendanceStatusIcon(viewAttendance.status)}
                        <span className="ml-2">{viewAttendance.status}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Time Information */}
                {viewAttendance.status === "Present" && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="text-lg font-semibold text-[#1C1C1C] mb-3 font-['Roboto']">Time Information</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-[#666666] mb-1">Check In Time</label>
                        <p className="text-[#1C1C1C] font-medium">
                          {formatSriLankanTime(viewAttendance.checkInTime) || 'Not recorded'}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#666666] mb-1">Check Out Time</label>
                        <p className="text-[#1C1C1C] font-medium">
                          {formatSriLankanTime(viewAttendance.checkOutTime) || 'Not recorded'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Leave Information */}
                {viewAttendance.status === "Leave" && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="text-lg font-semibold text-[#1C1C1C] mb-3 font-['Roboto']">Leave Information</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-[#666666] mb-1">Leave Type</label>
                        <p className="text-[#1C1C1C] font-medium">{viewAttendance.leaveType || 'Not specified'}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#666666] mb-1">Leave Reason</label>
                        <p className="text-[#1C1C1C]">{viewAttendance.leaveReason || 'Not provided'}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Additional Information */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="text-lg font-semibold text-[#1C1C1C] mb-3 font-['Roboto']">Additional Information</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-[#666666] mb-1">Notes</label>
                      <p className="text-[#1C1C1C] bg-white p-3 rounded-lg border">
                        {viewAttendance.notes || 'No notes provided'}
                      </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-[#666666] mb-1">Recorded By</label>
                        <p className="text-[#1C1C1C]">{viewAttendance.markedByName || 'System'}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#666666] mb-1">Created On</label>
                        <p className="text-[#1C1C1C]">
                          {new Date(viewAttendance.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Close Button */}
              <div className="mt-8 flex justify-end">
                <button
                  onClick={() => setViewAttendance(null)}
                  className="px-6 py-3 bg-[#6D9886] text-white rounded-lg hover:bg-[#5a8070] transition-all font-['Roboto'] font-medium text-base"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}