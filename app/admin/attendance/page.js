"use client";
import { SessionProvider } from "next-auth/react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { 
  Calendar, 
  Clock, 
  Users, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Download, 
  Filter, 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  Eye,
  BarChart3, 
  Settings, 
  Menu, 
  LogOut, 
  Heart, 
  Activity,
  DollarSign,
  X
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import AdminProtected from "@/components/AdminProtected";
import Head from "next/head";
import "@/styles/admin-responsive.css";
import { formatSriLankanTime, toFormDateTimeString, fromFormDateTimeString, getCurrentSriLankanTime } from "@/lib/timezone-utils";
import "@/styles/user-management-responsive.css";

export default function AttendanceManagementPage() {
  return (
    <SessionProvider>
      <Head>
        <title>Staff Attendance - Admin Dashboard</title>
        <meta name="description" content="Manage staff attendance, track daily presence, and generate attendance reports for City Pet Animal Hospital." />
        <meta name="keywords" content="attendance management, staff tracking, admin panel, veterinary admin" />
      </Head>
      <AdminProtected>
        <AttendanceManagement />
      </AdminProtected>
    </SessionProvider>
  );
}

function AttendanceManagement() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [attendance, setAttendance] = useState([]);
  const [staff, setStaff] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedStaff, setSelectedStaff] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editAttendance, setEditAttendance] = useState(null);
  const [viewAttendance, setViewAttendance] = useState(null);
  const [summary, setSummary] = useState(null);
  const [viewMode, setViewMode] = useState("daily"); // daily, monthly, summary
  const [showDataSync, setShowDataSync] = useState(false);
  const [syncStatus, setSyncStatus] = useState(null);
  const [dataIssues, setDataIssues] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const sidebarItems = [
    { name: "Dashboard", href: "/admin/dashboard", icon: BarChart3 },
    { name: "Pet Management", href: "/admin/pets", icon: Heart },
    { name: "Appointments", href: "/admin/appointments", icon: Calendar },
    { name: "Records", href: "/admin/records", icon: Activity },
    { name: "Donations", href: "/admin/donations", icon: DollarSign },
    { name: "Users & Staff", href: "/admin/users", icon: Users },
    { name: "Attendance", href: "/admin/attendance", icon: Clock, active: true },
    { name: "Settings", href: "/admin/settings", icon: Settings },
  ];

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

  useEffect(() => {
    if (status === "loading") return;
    fetchStaff();
    fetchAttendance();
    fetchSummary();
  }, [session, status, selectedDate, selectedMonth, selectedYear, selectedStaff, statusFilter]);

  const fetchStaff = async () => {
    try {
      const response = await fetch("/api/admin/users");
      if (response.ok) {
        const data = await response.json();
        const staffMembers = data.users.filter(user => 
          user.role === "admin" || user.role === "superAdmin"
        );
        setStaff(staffMembers);
      }
    } catch (error) {
      console.error("Error fetching staff:", error);
    }
  };

  const fetchAttendance = async () => {
    try {
      setIsLoading(true);
      let url = `/api/admin/attendance?`;
      
      if (viewMode === "daily") {
        url += `date=${selectedDate}`;
      } else if (viewMode === "monthly") {
        url += `month=${selectedMonth}&year=${selectedYear}`;
      }
      
      if (selectedStaff !== "all") {
        url += `&staffId=${selectedStaff}`;
      }
      
      if (statusFilter !== "all") {
        url += `&status=${statusFilter}`;
      }

      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        console.log('Attendance data received:', data.attendance);
        setAttendance(data.attendance || []);
      }
    } catch (error) {
      console.error("Error fetching attendance:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSummary = async () => {
    try {
      const response = await fetch(`/api/admin/attendance/summary?year=${selectedYear}&month=${selectedMonth}`);
      if (response.ok) {
        const data = await response.json();
        setSummary(data.summary);
      }
    } catch (error) {
      console.error("Error fetching summary:", error);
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
        setShowAddModal(false);
        resetAttendanceForm();
        fetchAttendance();
        fetchSummary();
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
        fetchSummary();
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
        fetchSummary();
      }
    } catch (error) {
      console.error("Error deleting attendance:", error);
    }
  };

  const checkDataStatus = async () => {
    try {
      const response = await fetch('/api/admin/sync-attendance');
      if (response.ok) {
        const data = await response.json();
        setSyncStatus(data.summary);
      }
    } catch (error) {
      console.error("Error checking data status:", error);
    }
  };

  const analyzeDataIssues = async () => {
    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/admin/fix-data-sync', {
        method: 'POST'
      });
      if (response.ok) {
        const data = await response.json();
        setDataIssues(data);
        setSyncStatus(data.summary);
      }
    } catch (error) {
      console.error("Error analyzing data issues:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleExport = async (format) => {
    try {
      const url = `/api/admin/attendance/export?year=${selectedYear}&month=${selectedMonth}&format=${format}`;
      const response = await fetch(url);
      
      if (response.ok) {
        const blob = await response.blob();
        const downloadUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = `attendance-report-${selectedYear}-${selectedMonth.toString().padStart(2, '0')}.${format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(downloadUrl);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error("Error exporting attendance:", error);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Present": return <CheckCircle className="h-5 w-5 text-green-600" />;
      case "Absent": return <XCircle className="h-5 w-5 text-red-600" />;
      case "Leave": return <AlertCircle className="h-5 w-5 text-yellow-600" />;
      default: return <Clock className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Present": return "bg-green-100 text-green-800";
      case "Absent": return "bg-red-100 text-red-800";
      case "Leave": return "bg-yellow-100 text-yellow-800";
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
              onClick={() => signOut({ callbackUrl: "/" })}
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
                  Staff Attendance Management
                </h1>
                <p className="text-xs sm:text-sm text-[#666666] font-['Roboto'] mt-0.5 sm:mt-1 hidden sm:block">
                  Track and manage daily staff attendance
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="min-h-screen admin-container mobile-safe-area-bottom">
          {/* View Mode Tabs */}
          <div className="bg-white border-b border-gray-200 sticky top-[56px] sm:top-[64px] md:top-[72px] lg:top-[64px] xl:top-[72px] z-20">
            <div className="px-3 sm:px-4 md:px-6 py-3 sm:py-4">
              <div className="flex space-x-1.5 sm:space-x-2 overflow-x-auto scrollbar-hide">
                {[
                  { id: "daily", label: "Daily View", icon: Calendar },
                  { id: "monthly", label: "Monthly View", icon: Clock },
                  { id: "summary", label: "Summary", icon: BarChart3 }
                ].map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setViewMode(tab.id)}
                      className={`group relative flex items-center space-x-2 sm:space-x-3 px-3 sm:px-4 md:px-6 py-2.5 sm:py-3 md:py-4 rounded-xl sm:rounded-2xl transition-all duration-300 font-['Roboto'] admin-tab font-medium whitespace-nowrap touch-manipulation min-h-[48px] sm:min-h-[56px] text-xs sm:text-sm md:text-base ${
                        viewMode === tab.id
                          ? "bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white shadow-lg transform scale-[1.02]"
                          : "bg-gray-50 text-[#666666] hover:bg-green-100 hover:text-[#6D9886] hover:transform hover:scale-[1.01]"
                      }`}
                    >
                      <Icon className={`h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 flex-shrink-0 transition-transform duration-300 ${
                        viewMode === tab.id ? "" : "group-hover:scale-110"
                      }`} />
                      <span className="font-semibold">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Filters and Controls */}
          <div className="bg-white border-b border-gray-200">
            <div className="px-3 sm:px-4 md:px-6 py-3 sm:py-4">
              <div className="flex flex-col lg:flex-row gap-4">
                {/* Date/Time Filters */}
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
                  {viewMode === "daily" && (
                    <div className="flex items-center space-x-2">
                      <label className="text-sm font-medium text-[#666666] whitespace-nowrap">Date:</label>
                      <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6D9886] text-sm"
                      />
                    </div>
                  )}
                  
                  {viewMode === "monthly" && (
                    <>
                      <div className="flex items-center space-x-2">
                        <label className="text-sm font-medium text-[#666666] whitespace-nowrap">Month:</label>
                        <select
                          value={selectedMonth}
                          onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6D9886] text-sm"
                        >
                          {Array.from({ length: 12 }, (_, i) => (
                            <option key={i + 1} value={i + 1}>
                              {new Date(0, i).toLocaleString('default', { month: 'long' })}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex items-center space-x-2">
                        <label className="text-sm font-medium text-[#666666] whitespace-nowrap">Year:</label>
                        <select
                          value={selectedYear}
                          onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6D9886] text-sm"
                        >
                          {Array.from({ length: 5 }, (_, i) => {
                            const year = new Date().getFullYear() - 2 + i;
                            return (
                              <option key={year} value={year}>
                                {year}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    </>
                  )}
                </div>

                {/* Staff and Status Filters */}
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
                  <div className="flex items-center space-x-2">
                    <label className="text-sm font-medium text-[#666666] whitespace-nowrap">Staff:</label>
                    <select
                      value={selectedStaff}
                      onChange={(e) => setSelectedStaff(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6D9886] text-sm"
                    >
                      <option value="all">All Staff</option>
                      {staff.map(member => (
                        <option key={member._id} value={member._id}>
                          {member.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <label className="text-sm font-medium text-[#666666] whitespace-nowrap">Status:</label>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6D9886] text-sm"
                    >
                      <option value="all">All Status</option>
                      <option value="Present">Present</option>
                      <option value="Absent">Absent</option>
                      <option value="Leave">Leave</option>
                    </select>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 ml-auto">
                  <button
                    onClick={() => {
                      resetAttendanceForm();
                      setShowAddModal(true);
                    }}
                    className="flex items-center space-x-2 px-4 py-2 bg-[#6D9886] text-white rounded-lg hover:bg-[#5a8070] transition-all text-sm font-medium"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Record</span>
                  </button>
                  
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleExport('pdf')}
                      className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all text-sm font-medium"
                    >
                      <Download className="h-4 w-4" />
                      <span>PDF</span>
                    </button>
                    <button
                      onClick={() => handleExport('excel')}
                      className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all text-sm font-medium"
                    >
                      <Download className="h-4 w-4" />
                      <span>Excel</span>
                    </button>
                    <button
                      onClick={() => setShowDataSync(true)}
                      className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all text-sm font-medium"
                    >
                      <Settings className="h-4 w-4" />
                      <span>Data Sync</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Content Area */}
          <div className="p-3 sm:p-4 md:p-6">
            {viewMode === "summary" && summary ? (
              <SummaryView summary={summary} selectedYear={selectedYear} selectedMonth={selectedMonth} />
            ) : (
              <AttendanceListView 
                attendance={attendance} 
                viewMode={viewMode}
                onEdit={(record) => {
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
                onDelete={handleDeleteAttendance}
                getStatusIcon={getStatusIcon}
                getStatusColor={getStatusColor}
              />
            )}
          </div>
        </main>
      </div>

      {/* Add/Edit Attendance Modal */}
      {(showAddModal || editAttendance) && (
        <AttendanceModal
          isOpen={showAddModal || !!editAttendance}
          onClose={() => {
            setShowAddModal(false);
            setEditAttendance(null);
            resetAttendanceForm();
          }}
          onSubmit={editAttendance ? handleEditAttendance : handleAddAttendance}
          staff={staff}
          formData={editAttendance ? {
            ...attendanceForm,
            staffId: editAttendance.staffId._id || editAttendance.staffId,
            date: new Date(editAttendance.date).toISOString().split('T')[0],
            status: editAttendance.status,
            checkInTime: editAttendance.checkInTime ? new Date(editAttendance.checkInTime).toISOString().slice(0, 16) : "",
            checkOutTime: editAttendance.checkOutTime ? new Date(editAttendance.checkOutTime).toISOString().slice(0, 16) : "",
            leaveType: editAttendance.leaveType || "",
            leaveReason: editAttendance.leaveReason || "",
            notes: editAttendance.notes || ""
          } : attendanceForm}
          setFormData={setAttendanceForm}
          isEdit={!!editAttendance}
        />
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
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(viewAttendance.status)}`}>
                        {getStatusIcon(viewAttendance.status)}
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

      {/* Data Sync Modal */}
      {showDataSync && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-[#1C1C1C] font-['Poppins']">
                  Data Sync & Status
                </h3>
                <button
                  onClick={() => setShowDataSync(false)}
                  className="text-[#666666] hover:text-[#1C1C1C] p-2 rounded-lg hover:bg-gray-100 transition-all"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Current Database Status */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="text-lg font-semibold text-[#1C1C1C] mb-3 font-['Roboto']">Current Database Status</h4>
                  {syncStatus ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-[#6D9886]">{syncStatus.totalAttendanceRecords}</div>
                        <div className="text-sm text-gray-600">Attendance Records</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-[#6D9886]">{syncStatus.totalUsers}</div>
                        <div className="text-sm text-gray-600">Total Users</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-[#6D9886]">{syncStatus.staffUsers}</div>
                        <div className="text-sm text-gray-600">Staff Members</div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4 space-y-2">
                      <button
                        onClick={checkDataStatus}
                        className="px-4 py-2 bg-[#6D9886] text-white rounded-lg hover:bg-[#5a8070] transition-all mr-2"
                      >
                        Check Status
                      </button>
                      <button
                        onClick={analyzeDataIssues}
                        disabled={isAnalyzing}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50"
                      >
                        {isAnalyzing ? 'Analyzing...' : 'Analyze Issues'}
                      </button>
                    </div>
                  )}
                </div>

                {/* Instructions */}
                <div className="bg-blue-50 rounded-lg p-4">
                  <h4 className="text-lg font-semibold text-[#1C1C1C] mb-3 font-['Roboto']">Data Migration Instructions</h4>
                  <div className="space-y-3 text-sm text-gray-700">
                    <div className="flex items-start space-x-2">
                      <span className="font-semibold">1.</span>
                      <span>To migrate data from localhost to Vercel, run the export script on your local machine:</span>
                    </div>
                    <div className="bg-gray-800 text-green-400 p-3 rounded font-mono text-xs">
                      node scripts/export-attendance.js
                    </div>
                    <div className="flex items-start space-x-2">
                      <span className="font-semibold">2.</span>
                      <span>Then run the import script on your Vercel deployment or update your production database directly.</span>
                    </div>
                    <div className="flex items-start space-x-2">
                      <span className="font-semibold">3.</span>
                      <span>Alternatively, you can manually add attendance records using the "Add Record" button above.</span>
                    </div>
                  </div>
                </div>

                {/* Data Issues */}
                {dataIssues?.issues && dataIssues.issues.length > 0 && (
                  <div className="bg-red-50 rounded-lg p-4">
                    <h4 className="text-lg font-semibold text-red-800 mb-3 font-['Roboto']">Data Issues Found</h4>
                    <div className="space-y-3">
                      {dataIssues.issues.map((issue, index) => (
                        <div key={index} className="bg-white p-3 rounded border border-red-200">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-red-800 capitalize">
                              {issue.type.replace('_', ' ')}
                            </span>
                            <span className="text-sm text-red-600 bg-red-100 px-2 py-1 rounded">
                              {issue.count} records
                            </span>
                          </div>
                          {issue.records && issue.records.length > 0 && (
                            <div className="text-sm text-gray-600">
                              <strong>Examples:</strong>
                              <ul className="list-disc list-inside mt-1">
                                {issue.records.slice(0, 3).map((record, idx) => (
                                  <li key={idx}>
                                    {record.staffName} - {new Date(record.date).toLocaleDateString()}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Database Info */}
                {dataIssues?.databaseInfo && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="text-lg font-semibold text-[#1C1C1C] mb-3 font-['Roboto']">Database Information</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Database:</span> {dataIssues.databaseInfo.databaseName}
                      </div>
                      <div>
                        <span className="font-medium">Host:</span> {dataIssues.databaseInfo.host}
                      </div>
                      <div>
                        <span className="font-medium">Port:</span> {dataIssues.databaseInfo.port}
                      </div>
                      <div>
                        <span className="font-medium">Status:</span> 
                        <span className={`ml-1 px-2 py-1 rounded text-xs ${
                          dataIssues.databaseInfo.readyState === 1 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {dataIssues.databaseInfo.readyState === 1 ? 'Connected' : 'Disconnected'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Recent Records */}
                {syncStatus?.recentRecords && syncStatus.recentRecords.length > 0 && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="text-lg font-semibold text-[#1C1C1C] mb-3 font-['Roboto']">Recent Records</h4>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {syncStatus.recentRecords.map((record, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-white rounded border">
                          <div>
                            <span className="font-medium">{record.staffName}</span>
                            <span className="text-sm text-gray-500 ml-2">
                              {new Date(record.date).toLocaleDateString()}
                            </span>
                          </div>
                          <span className={`px-2 py-1 rounded text-xs ${
                            record.status === 'Present' ? 'bg-green-100 text-green-800' :
                            record.status === 'Absent' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {record.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Close Button */}
              <div className="mt-8 flex justify-end">
                <button
                  onClick={() => setShowDataSync(false)}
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

// Summary View Component
function SummaryView({ summary, selectedYear, selectedMonth }) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">
          Monthly Summary - {new Date(selectedYear, selectedMonth - 1).toLocaleString('default', { month: 'long' })} {selectedYear}
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-600 mr-3" />
              <div>
                <p className="text-sm text-green-600 font-medium">Present Days</p>
                <p className="text-2xl font-bold text-green-800">{summary.presentDays}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-red-50 p-4 rounded-lg">
            <div className="flex items-center">
              <XCircle className="h-8 w-8 text-red-600 mr-3" />
              <div>
                <p className="text-sm text-red-600 font-medium">Absent Days</p>
                <p className="text-2xl font-bold text-red-800">{summary.absentDays}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-yellow-50 p-4 rounded-lg">
            <div className="flex items-center">
              <AlertCircle className="h-8 w-8 text-yellow-600 mr-3" />
              <div>
                <p className="text-sm text-yellow-600 font-medium">Leave Days</p>
                <p className="text-2xl font-bold text-yellow-800">{summary.leaveDays}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <p className="text-sm text-blue-600 font-medium">Total Hours</p>
                <p className="text-2xl font-bold text-blue-800">{summary.totalHours.toFixed(1)}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Staff Member</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Present</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Absent</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Leave</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Hours</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {Object.values(summary.staffSummary).map((staff, index) => (
                <tr key={index}>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{staff.staffName}</div>
                      <div className="text-sm text-gray-500">{staff.staffEmail}</div>
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{staff.presentDays}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{staff.absentDays}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{staff.leaveDays}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{staff.totalHours.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Attendance List View Component
function AttendanceListView({ attendance, viewMode, onEdit, onDelete, getStatusIcon, getStatusColor }) {
  if (attendance.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Clock className="h-16 w-16 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No attendance records found</h3>
        <p className="text-gray-500 text-center">
          {viewMode === "daily" 
            ? "No attendance records for the selected date."
            : "No attendance records for the selected period."
          }
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Staff Member</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check In</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check Out</th>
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
                <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                  {new Date(record.date).toLocaleDateString()}
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(record.status)}`}>
                    {getStatusIcon(record.status)}
                    <span className="ml-1">{record.status}</span>
                  </span>
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                  {formatSriLankanTime(record.checkInTime)}
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                  {formatSriLankanTime(record.checkOutTime)}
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
                      onClick={() => onEdit(record)}
                      className="text-blue-600 hover:text-blue-900"
                      title="Edit"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDelete(record._id)}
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
  );
}

// Attendance Modal Component
function AttendanceModal({ isOpen, onClose, onSubmit, staff, formData, setFormData, isEdit }) {
  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(e);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-[#1C1C1C] font-['Poppins']">
            {isEdit ? 'Edit Attendance Record' : 'Add Attendance Record'}
          </h3>
          <button
            onClick={onClose}
            className="text-[#666666] hover:text-[#1C1C1C] p-2 rounded-lg hover:bg-gray-100 transition-all"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#1C1C1C] mb-2 font-['Roboto']">Staff Member *</label>
              <select
                value={formData.staffId}
                onChange={(e) => setFormData({ ...formData, staffId: e.target.value })}
                required
                className="w-full px-4 py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-base"
              >
                <option value="">Select Staff Member</option>
                {staff.map(member => (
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
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
                className="w-full px-4 py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-base"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1C1C1C] mb-2 font-['Roboto']">Status *</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              required
              className="w-full px-4 py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-base"
            >
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
              <option value="Leave">Leave</option>
            </select>
          </div>

          {formData.status === "Present" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#1C1C1C] mb-2 font-['Roboto']">Check In Time</label>
                  <input
                    type="datetime-local"
                    value={formData.checkInTime ? toFormDateTimeString(formData.checkInTime) : ''}
                    onChange={(e) => setFormData({ ...formData, checkInTime: e.target.value })}
                    className="w-full px-4 py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-base"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#1C1C1C] mb-2 font-['Roboto']">Check Out Time</label>
                  <input
                    type="datetime-local"
                    value={formData.checkOutTime ? toFormDateTimeString(formData.checkOutTime) : ''}
                    onChange={(e) => setFormData({ ...formData, checkOutTime: e.target.value })}
                    className="w-full px-4 py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-base"
                  />
                </div>
              </div>
              
            </div>
          )}

          {formData.status === "Leave" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#1C1C1C] mb-2 font-['Roboto']">Leave Type</label>
                <select
                  value={formData.leaveType}
                  onChange={(e) => setFormData({ ...formData, leaveType: e.target.value })}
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
                  value={formData.leaveReason}
                  onChange={(e) => setFormData({ ...formData, leaveReason: e.target.value })}
                  placeholder="Enter leave reason"
                  className="w-full px-4 py-3 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] text-base"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-[#1C1C1C] mb-2 font-['Roboto']">Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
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
              {isEdit ? 'Update Record' : 'Add Record'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-300 text-[#1C1C1C] py-3 rounded-lg hover:bg-gray-400 transition-all font-['Roboto'] font-medium text-base touch-manipulation min-h-[48px]"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
