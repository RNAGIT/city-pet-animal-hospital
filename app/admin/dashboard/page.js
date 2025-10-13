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
  PawPrint,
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
  const [adoptionTrends, setAdoptionTrends] = useState([])
  const [petDistribution, setPetDistribution] = useState([])
  const [recentActivity, setRecentActivity] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Fetch real data from API
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        const response = await fetch('/api/admin/dashboard-stats')
        const result = await response.json()
        
        if (result.success) {
          const { stats: statsData, adoptionTrends: trends, petDistribution: distribution, recentActivity: activity } = result.data
          
          // Animate stats on load
          const animateStats = () => {
            const duration = 2000
            const steps = 60
            const stepDuration = duration / steps

            let step = 0
            const timer = setInterval(() => {
              step++
              const progress = step / steps

              setStats({
                totalPets: Math.floor(statsData.totalPets * progress),
                pendingAdoptions: Math.floor(statsData.pendingAdoptions * progress),
                todayAppointments: Math.floor(statsData.todayAppointments * progress),
                monthlyDonations: Math.floor(statsData.monthlyDonations * progress),
                activeUsers: Math.floor(statsData.activeUsers * progress),
              })

              if (step >= steps) clearInterval(timer)
            }, stepDuration)
          }

          animateStats()
          setAdoptionTrends(trends)
          setPetDistribution(distribution)
          setRecentActivity(activity)
        } else {
          setError(result.error || 'Failed to fetch dashboard data')
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err)
        setError('Failed to fetch dashboard data')
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const sidebarItems = [
    { name: "Dashboard", href: "/admin/dashboard", icon: BarChart3, active: true },
    { name: "Pet Management", href: "/admin/pets", icon: Heart },
    { name: "Pet Owner Records", href: "/admin/owner-pets", icon: PawPrint },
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
        <div className="flex items-center justify-between h-14 sm:h-16 px-4 sm:px-6 border-b flex-shrink-0">
          <Link href="/" className="flex items-center space-x-2">
            <Heart className="h-6 w-6 sm:h-8 sm:w-8 text-[#6D9886]" />
            <span className="text-lg sm:text-xl font-bold text-[#1C1C1C] font-['Poppins']">City Pet Admin</span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-[#666666] hover:text-[#6D9886]">
            <X className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>
        </div>

        <nav className="flex flex-col flex-1 overflow-hidden">
          <div className="px-4 sm:px-6 py-4 sm:py-6 flex-shrink-0">
            <div className="flex items-center space-x-2 sm:space-x-3 p-2 sm:p-3 bg-gradient-to-r from-green-100 to-green-50 rounded-2xl">
              <div className="relative flex-shrink-0">
                <Image
                  src="/placeholder.svg?height=40&width=40"
                  alt="Admin Avatar"
                  width={32}
                  height={32}
                  className="rounded-full ring-2 ring-green-300 shadow-lg sm:w-10 sm:h-10"
                />
                <div className="absolute -bottom-1 -right-1 w-2 h-2 sm:w-3 sm:h-3 bg-green-500 border-2 border-white rounded-full"></div>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm font-semibold text-[#1C1C1C] font-['Poppins'] truncate">{session?.user?.name || "Admin"}</p>
                <p className="text-xs text-[#666666] font-['Roboto'] truncate flex items-center">
                  <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-[#6D9886] rounded-full mr-1 sm:mr-2 flex-shrink-0"></span>
                  <span className="truncate">Super Administrator</span>
                </p>
              </div>
            </div>
          </div>

          <ul className="flex-1 space-y-1 sm:space-y-2 px-2 sm:px-4 overflow-y-auto">
            {sidebarItems.map((item) => {
              const IconComponent = item.icon
              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className={`group flex items-center space-x-2 sm:space-x-3 px-3 sm:px-4 py-2 sm:py-3 rounded-xl transition-all duration-300 min-h-[40px] sm:min-h-[48px] relative overflow-hidden ${
                      item.active 
                        ? "bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white shadow-lg transform scale-[1.02]" 
                        : "text-[#666666] hover:bg-gradient-to-r hover:from-green-100 hover:to-green-50 hover:text-[#6D9886] hover:transform hover:scale-[1.02] transition-all"
                    }`}
                  >
                    <IconComponent className={`h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0 transition-transform duration-300 ${
                      item.active ? "" : "group-hover:scale-110"
                    }`} />
                    <span className="text-sm sm:text-base font-['Roboto'] font-medium truncate">{item.name}</span>
                    {item.active && (
                      <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-1 h-4 sm:h-6 bg-white rounded-l-full"></div>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>

          <div className="p-2 sm:p-4 flex-shrink-0 border-t border-gray-100">
            <button 
              onClick={() => signOut({ callbackUrl: "/" })}
              className="group flex items-center space-x-2 sm:space-x-3 w-full px-3 sm:px-4 py-2 sm:py-3 text-[#666666] hover:bg-red-50 hover:text-red-600 rounded-xl transition-all duration-300 min-h-[40px] sm:min-h-[48px] border border-transparent hover:border-red-200"
            >
              <LogOut className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0 transition-transform duration-300 group-hover:scale-110" />
              <span className="text-sm sm:text-base font-['Roboto'] font-medium">Sign Out</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:ml-0">
        {/* Top Bar */}
        <header className="bg-white shadow-sm border-b h-14 sm:h-16 flex items-center justify-between px-4 sm:px-6">
          <div className="flex items-center space-x-3 sm:space-x-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-[#666666] hover:text-[#6D9886]">
              <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
            <h1 className="text-lg sm:text-2xl font-bold text-[#1C1C1C] font-['Poppins']">Dashboard</h1>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-4">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#666666]" />
              <input
                type="text"
                placeholder="Search..."
                className="pl-10 pr-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto'] w-48"
              />
            </div>
            <button className="relative p-2 text-[#666666] hover:text-[#6D9886] transition-colors">
              <Bell className="h-5 w-5 sm:h-6 sm:w-6" />
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 sm:h-5 sm:w-5 flex items-center justify-center">
                3
              </span>
            </button>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="p-4 sm:p-6">
          {loading && (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#6D9886]"></div>
              <span className="ml-3 text-[#666666] font-['Roboto']">Loading dashboard data...</span>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex items-center">
                <div className="text-red-400 mr-3">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-red-800">Error loading dashboard</h3>
                  <p className="text-sm text-red-700 mt-1">{error}</p>
                </div>
              </div>
            </div>
          )}

          {!loading && !error && (
            <>
              {/* Key Metrics Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 sm:gap-6 mb-6 sm:mb-8">
                <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm text-[#666666] font-['Roboto']">Total Pets</p>
                      <p className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-['Poppins']">{stats.totalPets}</p>
                      <div className="flex items-center mt-1 sm:mt-2">
                        {stats.petGrowth >= 0 ? (
                          <>
                            <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-green-500 mr-1 flex-shrink-0" />
                            <span className="text-xs sm:text-sm text-green-500 font-['Roboto'] truncate">+{stats.petGrowth}% from last month</span>
                          </>
                        ) : (
                          <>
                            <TrendingDown className="h-3 w-3 sm:h-4 sm:w-4 text-red-500 mr-1 flex-shrink-0" />
                            <span className="text-xs sm:text-sm text-red-500 font-['Roboto'] truncate">{stats.petGrowth}% from last month</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="bg-[#6D9886] bg-opacity-10 p-2 sm:p-3 rounded-full flex-shrink-0 ml-2">
                      <Heart className="h-6 w-6 sm:h-8 sm:w-8 text-[#6D9886]" />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-delay">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm text-[#666666] font-['Roboto']">Pending Adoptions</p>
                      <p className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-['Poppins']">{stats.pendingAdoptions}</p>
                      <div className="flex items-center mt-1 sm:mt-2">
                        <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-[#FFB344] mr-1 flex-shrink-0" />
                        <span className="text-xs sm:text-sm text-[#FFB344] font-['Roboto'] truncate">
                          {stats.pendingAdoptions > 0 ? `${stats.pendingAdoptions} pending` : 'All caught up!'}
                        </span>
                      </div>
                    </div>
                    <div className="bg-[#FFB344] bg-opacity-10 p-2 sm:p-3 rounded-full flex-shrink-0 ml-2">
                      <Users className="h-6 w-6 sm:h-8 sm:w-8 text-[#FFB344]" />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-delay-2">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm text-[#666666] font-['Roboto']">Today's Appointments</p>
                      <p className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-['Poppins']">{stats.todayAppointments}</p>
                      <div className="flex items-center mt-1 sm:mt-2">
                        {stats.appointmentChange >= 0 ? (
                          <>
                            <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-green-500 mr-1 flex-shrink-0" />
                            <span className="text-xs sm:text-sm text-green-500 font-['Roboto'] truncate">+{stats.appointmentChange} from yesterday</span>
                          </>
                        ) : (
                          <>
                            <TrendingDown className="h-3 w-3 sm:h-4 sm:w-4 text-red-500 mr-1 flex-shrink-0" />
                            <span className="text-xs sm:text-sm text-red-500 font-['Roboto'] truncate">{stats.appointmentChange} from yesterday</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="bg-blue-500 bg-opacity-10 p-2 sm:p-3 rounded-full flex-shrink-0 ml-2">
                      <Calendar className="h-6 w-6 sm:h-8 sm:w-8 text-blue-500" />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-delay-3">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm text-[#666666] font-['Roboto']">Monthly Donations</p>
                      <p className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-['Poppins']">
                        LKR {stats.monthlyDonations.toLocaleString()}
                      </p>
                      <div className="flex items-center mt-1 sm:mt-2">
                        {stats.donationGrowth >= 0 ? (
                          <>
                            <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-green-500 mr-1 flex-shrink-0" />
                            <span className="text-xs sm:text-sm text-green-500 font-['Roboto'] truncate">+{stats.donationGrowth}% from last month</span>
                          </>
                        ) : (
                          <>
                            <TrendingDown className="h-3 w-3 sm:h-4 sm:w-4 text-red-500 mr-1 flex-shrink-0" />
                            <span className="text-xs sm:text-sm text-red-500 font-['Roboto'] truncate">{stats.donationGrowth}% from last month</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="bg-green-500 bg-opacity-10 p-2 sm:p-3 rounded-full flex-shrink-0 ml-2">
                      <DollarSign className="h-6 w-6 sm:h-8 sm:w-8 text-green-500" />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-delay-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm text-[#666666] font-['Roboto']">Active Users</p>
                      <p className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-['Poppins']">
                        {stats.activeUsers.toLocaleString()}
                      </p>
                      <div className="flex items-center mt-1 sm:mt-2">
                        <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-[#8B5CF6] mr-1 flex-shrink-0" />
                        <span className="text-xs sm:text-sm text-[#8B5CF6] font-['Roboto'] truncate">Last 30 days</span>
                      </div>
                    </div>
                    <div className="bg-[#8B5CF6] bg-opacity-10 p-2 sm:p-3 rounded-full flex-shrink-0 ml-2">
                      <Activity className="h-6 w-6 sm:h-8 sm:w-8 text-[#8B5CF6]" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Charts and Analytics */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
                {/* Adoption Trends Chart */}
                <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-lg">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 gap-3 sm:gap-0">
                    <h3 className="text-lg sm:text-xl font-bold text-[#1C1C1C] font-['Poppins']">Adoption Trends</h3>
                    <select className="text-xs sm:text-sm border border-[#E5E5E5] rounded-lg px-2 sm:px-3 py-1 focus:outline-none focus:border-[#6D9886] font-['Roboto'] w-full sm:w-auto">
                      <option>Last 6 months</option>
                      <option>Last year</option>
                    </select>
                  </div>
                  <div className="h-48 sm:h-64 flex items-end justify-between space-x-1 sm:space-x-2">
                    {adoptionTrends.length > 0 ? (
                      adoptionTrends.map((data, index) => {
                        const maxAdoptions = Math.max(...adoptionTrends.map(d => d.adoptions), 1);
                        return (
                          <div key={index} className="flex-1 flex flex-col items-center min-w-0">
                            <div
                              className="w-full bg-[#6D9886] rounded-t-lg transition-all duration-1000 hover:bg-[#5a8070]"
                              style={{
                                height: `${(data.adoptions / maxAdoptions) * 100}%`,
                                animationDelay: `${index * 0.1}s`,
                              }}
                            ></div>
                            <span className="text-xs text-[#666666] mt-1 sm:mt-2 font-['Roboto'] truncate">{data.month}</span>
                            <span className="text-xs font-semibold text-[#1C1C1C] font-['Roboto']">{data.adoptions}</span>
                          </div>
                        );
                      })
                    ) : (
                      <div className="flex items-center justify-center w-full h-full text-[#666666] font-['Roboto']">
                        No adoption data available
                      </div>
                    )}
                  </div>
                </div>

                {/* Pet Distribution Pie Chart */}
                <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-lg">
                  <h3 className="text-lg sm:text-xl font-bold text-[#1C1C1C] mb-4 sm:mb-6 font-['Poppins']">Pet Distribution</h3>
                  <div className="flex items-center justify-center">
                    {petDistribution.length > 0 ? (
                      <div className="relative w-32 h-32 sm:w-48 sm:h-48">
                        {/* Simplified pie chart representation */}
                        <div className="w-full h-full rounded-full bg-gradient-to-r from-[#6D9886] via-[#FFB344] to-[#8B5CF6]"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="bg-white rounded-full w-16 h-16 sm:w-24 sm:h-24 flex items-center justify-center">
                            <PieChart className="h-6 w-6 sm:h-8 sm:w-8 text-[#6D9886]" />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center w-32 h-32 sm:w-48 sm:h-48 text-[#666666] font-['Roboto'] text-sm">
                        No pet data available
                      </div>
                    )}
                  </div>
                  <div className="mt-4 sm:mt-6 space-y-2 sm:space-y-3">
                    {petDistribution.length > 0 ? (
                      petDistribution.map((item, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
                            <div className="w-3 h-3 sm:w-4 sm:h-4 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }}></div>
                            <span className="text-xs sm:text-sm text-[#333333] font-['Roboto'] truncate">{item.type}</span>
                          </div>
                          <span className="text-xs sm:text-sm font-semibold text-[#1C1C1C] font-['Roboto'] flex-shrink-0 ml-2">{item.count}</span>
                        </div>
                      ))
                    ) : (
                      <div className="text-center text-[#666666] font-['Roboto'] text-sm">No pet distribution data available</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Quick Actions and Recent Activity */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
                {/* Quick Actions */}
                <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-lg">
                  <h3 className="text-lg sm:text-xl font-bold text-[#1C1C1C] mb-4 sm:mb-6 font-['Poppins']">Quick Actions</h3>
                  <div className="space-y-3 sm:space-y-4">
                    <Link
                      href="/admin/pets"
                      className="flex items-center space-x-2 sm:space-x-3 p-3 sm:p-4 bg-[#6D9886] bg-opacity-10 rounded-xl hover:bg-opacity-20 transition-all"
                    >
                      <Plus className="h-4 w-4 sm:h-5 sm:w-5 text-[#6D9886] flex-shrink-0" />
                      <span className="text-sm sm:text-base font-semibold text-[#6D9886] font-['Roboto'] truncate">Add New Pet</span>
                    </Link>
                    <Link
                      href="/admin/appointments"
                      className="flex items-center space-x-2 sm:space-x-3 p-3 sm:p-4 bg-[#FFB344] bg-opacity-10 rounded-xl hover:bg-opacity-20 transition-all"
                    >
                      <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-[#FFB344] flex-shrink-0" />
                      <span className="text-sm sm:text-base font-semibold text-[#FFB344] font-['Roboto'] truncate">Schedule Appointment</span>
                    </Link>
                    <Link
                      href="/admin/records"
                      className="flex items-center space-x-2 sm:space-x-3 p-3 sm:p-4 bg-[#8B5CF6] bg-opacity-10 rounded-xl hover:bg-opacity-20 transition-all"
                    >
                      <Heart className="h-4 w-4 sm:h-5 sm:w-5 text-[#8B5CF6] flex-shrink-0" />
                      <span className="text-sm sm:text-base font-semibold text-[#8B5CF6] font-['Roboto'] truncate">Records</span>
                    </Link>
                    
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="xl:col-span-2 bg-white p-4 sm:p-6 rounded-2xl shadow-lg">
                  <div className="flex items-center justify-between mb-4 sm:mb-6">
                    <h3 className="text-lg sm:text-xl font-bold text-[#1C1C1C] font-['Poppins']">Recent Activity</h3>
                    <Link href="/admin/activity" className="text-xs sm:text-sm text-[#6D9886] hover:text-[#5a8070] font-['Roboto']">
                      View All
                    </Link>
                  </div>
                  <div className="space-y-3 sm:space-y-4">
                    {recentActivity.length > 0 ? (
                      recentActivity.map((activity, index) => (
                        <div
                          key={activity.id}
                          className="flex items-start space-x-3 sm:space-x-4 p-3 sm:p-4 hover:bg-[#FAFAFA] rounded-xl transition-all animate-fade-in-up"
                          style={{ animationDelay: `${index * 0.1}s` }}
                        >
                          <div
                            className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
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
                          <div className="flex-1 min-w-0">
                            <p className="text-xs sm:text-sm text-[#333333] font-['Roboto'] leading-relaxed">{activity.message}</p>
                            <p className="text-xs text-[#666666] mt-1 font-['Roboto']">{activity.time}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center text-[#666666] font-['Roboto'] py-8">
                        No recent activity available
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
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
    </div>
  )
}