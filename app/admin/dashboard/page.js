"use client"
import { useState, useEffect } from "react"
import { SessionProvider } from "next-auth/react"
import { useSession, signOut } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import AdminProtected from "@/components/AdminProtected"
import {
  Heart,
  Users,
  Calendar,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Plus,
  Bell,
  Search,
  Menu,
  X,
  LogOut,
  Settings,
  BarChart3,
  PieChart,
  Activity,
  FileText,
} from "lucide-react"
import Head from "next/head"

export default function AdminDashboard() {
  return (
    <SessionProvider>
      <Head>
        <title>Admin Dashboard - City Pet Animal Hospital</title>
        <meta name="description" content="Administrative dashboard for City Pet Animal Hospital. Manage users, pets, appointments, and view analytics." />
        <meta name="keywords" content="admin dashboard, veterinary management, pet hospital admin, user management" />
      </Head>
      <AdminProtected>
        <AdminDashboardContent />
      </AdminProtected>
    </SessionProvider>
  )
}

function AdminDashboardContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [stats, setStats] = useState({
    totalPets: 0,
    pendingAdoptions: 0,
    todayAppointments: 0,
    monthlyDonations: 0,
    activeUsers: 0,
  })

  // Mock data for charts
  const adoptionTrends = [
    { month: "Jan", adoptions: 45 },
    { month: "Feb", adoptions: 52 },
    { month: "Mar", adoptions: 48 },
    { month: "Apr", adoptions: 61 },
    { month: "May", adoptions: 55 },
    { month: "Jun", adoptions: 67 },
  ]

  const petDistribution = [
    { type: "Dogs", count: 45, color: "#6D9886" },
    { type: "Cats", count: 32, color: "#FFB344" },
    { type: "Birds", count: 8, color: "#8B5CF6" },
    { type: "Others", count: 15, color: "#EF4444" },
  ]

  const recentActivity = [
    { id: 1, type: "adoption", message: "Buddy was adopted by the Johnson family", time: "2 hours ago" },
    { id: 2, type: "appointment", message: "New appointment scheduled for Luna", time: "4 hours ago" },
    { id: 3, type: "donation", message: "Received $500 donation from Sarah M.", time: "6 hours ago" },
    { id: 4, type: "user", message: "New user registration: Mike Chen", time: "8 hours ago" },
    { id: 5, type: "medical", message: "Max completed vaccination schedule", time: "1 day ago" },
  ]

  // Animate stats on load
  useEffect(() => {
    const animateStats = () => {
      const duration = 2000
      const steps = 60
      const stepDuration = duration / steps

      let step = 0
      const timer = setInterval(() => {
        step++
        const progress = step / steps

        setStats({
          totalPets: Math.floor(128 * progress),
          pendingAdoptions: Math.floor(23 * progress),
          todayAppointments: Math.floor(15 * progress),
          monthlyDonations: Math.floor(12500 * progress),
          activeUsers: Math.floor(1247 * progress),
        })

        if (step >= steps) clearInterval(timer)
      }, stepDuration)
    }

    animateStats()
  }, [])

  const sidebarItems = [
    { name: "Dashboard", href: "/admin/dashboard", icon: BarChart3, active: true },
    { name: "Pet Management", href: "/admin/pets", icon: Heart },
    { name: "Adoption Records", href: "/admin/adoption-records", icon: FileText },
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
      <div className="flex-1 lg:ml-0">
        {/* Top Bar */}
        <header className="bg-white shadow-sm border-b h-16 flex items-center justify-between px-6">
          <div className="flex items-center space-x-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-[#666666] hover:text-[#6D9886]">
              <Menu className="h-6 w-6" />
            </button>
            <h1 className="text-2xl font-bold text-[#1C1C1C] font-['Poppins']">Dashboard</h1>
          </div>

          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#666666]" />
              <input
                type="text"
                placeholder="Search..."
                className="pl-10 pr-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
              />
            </div>
            <button className="relative p-2 text-[#666666] hover:text-[#6D9886] transition-colors">
              <Bell className="h-6 w-6" />
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                3
              </span>
            </button>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="p-6">
          {/* Key Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
            <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[#666666] font-['Roboto']">Total Pets</p>
                  <p className="text-3xl font-bold text-[#1C1C1C] font-['Poppins']">{stats.totalPets}</p>
                  <div className="flex items-center mt-2">
                    <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                    <span className="text-sm text-green-500 font-['Roboto']">+12% from last month</span>
                  </div>
                </div>
                <div className="bg-[#6D9886] bg-opacity-10 p-3 rounded-full">
                  <Heart className="h-8 w-8 text-[#6D9886]" />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-delay">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[#666666] font-['Roboto']">Pending Adoptions</p>
                  <p className="text-3xl font-bold text-[#1C1C1C] font-['Poppins']">{stats.pendingAdoptions}</p>
                  <div className="flex items-center mt-2">
                    <TrendingUp className="h-4 w-4 text-[#FFB344] mr-1" />
                    <span className="text-sm text-[#FFB344] font-['Roboto']">5 urgent</span>
                  </div>
                </div>
                <div className="bg-[#FFB344] bg-opacity-10 p-3 rounded-full">
                  <Users className="h-8 w-8 text-[#FFB344]" />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-delay-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[#666666] font-['Roboto']">Today's Appointments</p>
                  <p className="text-3xl font-bold text-[#1C1C1C] font-['Poppins']">{stats.todayAppointments}</p>
                  <div className="flex items-center mt-2">
                    <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                    <span className="text-sm text-red-500 font-['Roboto']">-2 from yesterday</span>
                  </div>
                </div>
                <div className="bg-blue-500 bg-opacity-10 p-3 rounded-full">
                  <Calendar className="h-8 w-8 text-blue-500" />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-delay-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[#666666] font-['Roboto']">Monthly Donations</p>
                  <p className="text-3xl font-bold text-[#1C1C1C] font-['Poppins']">
                    ${stats.monthlyDonations.toLocaleString()}
                  </p>
                  <div className="flex items-center mt-2">
                    <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                    <span className="text-sm text-green-500 font-['Roboto']">85% of goal</span>
                  </div>
                </div>
                <div className="bg-green-500 bg-opacity-10 p-3 rounded-full">
                  <DollarSign className="h-8 w-8 text-green-500" />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-delay-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[#666666] font-['Roboto']">Active Users</p>
                  <p className="text-3xl font-bold text-[#1C1C1C] font-['Poppins']">
                    {stats.activeUsers.toLocaleString()}
                  </p>
                  <div className="flex items-center mt-2">
                    <TrendingUp className="h-4 w-4 text-[#8B5CF6] mr-1" />
                    <span className="text-sm text-[#8B5CF6] font-['Roboto']">+8% growth</span>
                  </div>
                </div>
                <div className="bg-[#8B5CF6] bg-opacity-10 p-3 rounded-full">
                  <Activity className="h-8 w-8 text-[#8B5CF6]" />
                </div>
              </div>
            </div>
          </div>

          {/* Charts and Analytics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Adoption Trends Chart */}
            <div className="bg-white p-6 rounded-2xl shadow-lg">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-[#1C1C1C] font-['Poppins']">Adoption Trends</h3>
                <select className="text-sm border border-[#E5E5E5] rounded-lg px-3 py-1 focus:outline-none focus:border-[#6D9886] font-['Roboto']">
                  <option>Last 6 months</option>
                  <option>Last year</option>
                </select>
              </div>
              <div className="h-64 flex items-end justify-between space-x-2">
                {adoptionTrends.map((data, index) => (
                  <div key={index} className="flex-1 flex flex-col items-center">
                    <div
                      className="w-full bg-[#6D9886] rounded-t-lg transition-all duration-1000 hover:bg-[#5a8070]"
                      style={{
                        height: `${(data.adoptions / 70) * 100}%`,
                        animationDelay: `${index * 0.1}s`,
                      }}
                    ></div>
                    <span className="text-xs text-[#666666] mt-2 font-['Roboto']">{data.month}</span>
                    <span className="text-xs font-semibold text-[#1C1C1C] font-['Roboto']">{data.adoptions}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pet Distribution Pie Chart */}
            <div className="bg-white p-6 rounded-2xl shadow-lg">
              <h3 className="text-xl font-bold text-[#1C1C1C] mb-6 font-['Poppins']">Pet Distribution</h3>
              <div className="flex items-center justify-center">
                <div className="relative w-48 h-48">
                  {/* Simplified pie chart representation */}
                  <div className="w-full h-full rounded-full bg-gradient-to-r from-[#6D9886] via-[#FFB344] via-[#8B5CF6] to-[#EF4444]"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="bg-white rounded-full w-24 h-24 flex items-center justify-center">
                      <PieChart className="h-8 w-8 text-[#6D9886]" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-6 space-y-3">
                {petDistribution.map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: item.color }}></div>
                      <span className="text-sm text-[#333333] font-['Roboto']">{item.type}</span>
                    </div>
                    <span className="text-sm font-semibold text-[#1C1C1C] font-['Roboto']">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Actions and Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Quick Actions */}
            <div className="bg-white p-6 rounded-2xl shadow-lg">
              <h3 className="text-xl font-bold text-[#1C1C1C] mb-6 font-['Poppins']">Quick Actions</h3>
              <div className="space-y-4">
                <Link
                  href="/admin/pets/add"
                  className="flex items-center space-x-3 p-4 bg-[#6D9886] bg-opacity-10 rounded-xl hover:bg-opacity-20 transition-all"
                >
                  <Plus className="h-5 w-5 text-[#6D9886]" />
                  <span className="font-semibold text-[#6D9886] font-['Roboto']">Add New Pet</span>
                </Link>
                <Link
                  href="/admin/appointments/schedule"
                  className="flex items-center space-x-3 p-4 bg-[#FFB344] bg-opacity-10 rounded-xl hover:bg-opacity-20 transition-all"
                >
                  <Calendar className="h-5 w-5 text-[#FFB344]" />
                  <span className="font-semibold text-[#FFB344] font-['Roboto']">Schedule Appointment</span>
                </Link>
                <Link
                  href="/admin/adoptions/process"
                  className="flex items-center space-x-3 p-4 bg-[#8B5CF6] bg-opacity-10 rounded-xl hover:bg-opacity-20 transition-all"
                >
                  <Heart className="h-5 w-5 text-[#8B5CF6]" />
                  <span className="font-semibold text-[#8B5CF6] font-['Roboto']">Process Adoption</span>
                </Link>
                <Link
                  href="/admin/reports"
                  className="flex items-center space-x-3 p-4 bg-green-500 bg-opacity-10 rounded-xl hover:bg-opacity-20 transition-all"
                >
                  <BarChart3 className="h-5 w-5 text-green-500" />
                  <span className="font-semibold text-green-500 font-['Roboto']">Generate Report</span>
                </Link>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-lg">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-[#1C1C1C] font-['Poppins']">Recent Activity</h3>
                <Link href="/admin/activity" className="text-sm text-[#6D9886] hover:text-[#5a8070] font-['Roboto']">
                  View All
                </Link>
              </div>
              <div className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <div
                    key={activity.id}
                    className="flex items-start space-x-4 p-4 hover:bg-[#FAFAFA] rounded-xl transition-all animate-fade-in-up"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div
                      className={`w-2 h-2 rounded-full mt-2 ${
                        activity.type === "adoption"
                          ? "bg-[#6D9886]"
                          : activity.type === "appointment"
                            ? "bg-[#FFB344]"
                            : activity.type === "donation"
                              ? "bg-green-500"
                              : activity.type === "user"
                                ? "bg-[#8B5CF6]"
                                : "bg-blue-500"
                      }`}
                    ></div>
                    <div className="flex-1">
                      <p className="text-sm text-[#333333] font-['Roboto']">{activity.message}</p>
                      <p className="text-xs text-[#666666] mt-1 font-['Roboto']">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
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
