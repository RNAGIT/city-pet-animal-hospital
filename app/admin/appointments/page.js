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
  Plus,
  Menu,
  X,
  LogOut,
  Settings,
  BarChart3,
  Activity,
  ChevronLeft,
  ChevronRight,
  Clock,
  User,
  Phone,
  Mail,
  DollarSign,
} from "lucide-react"

export default function AppointmentSystem() {
  return (
    <SessionProvider>
      <AdminProtected>
        <AppointmentSystemContent />
      </AdminProtected>
    </SessionProvider>
  )
}

function AppointmentSystemContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [viewMode, setViewMode] = useState("week") // day, week, month, agenda
  const [appointments, setAppointments] = useState([])
  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const { data: session } = useSession()

  // Mock appointment data
  const mockAppointments = [
    {
      id: 1,
      petName: "Buddy",
      ownerName: "John Smith",
      ownerPhone: "(555) 123-4567",
      ownerEmail: "john@email.com",
      service: "Routine Checkup",
      veterinarian: "Dr. Sarah Mitchell",
      date: "2024-02-15",
      time: "09:00",
      duration: 30,
      status: "Confirmed",
      notes: "Annual wellness exam",
      room: "Room 1",
    },
    {
      id: 2,
      petName: "Luna",
      ownerName: "Emily Davis",
      ownerPhone: "(555) 234-5678",
      ownerEmail: "emily@email.com",
      service: "Vaccination",
      veterinarian: "Dr. Michael Chen",
      date: "2024-02-15",
      time: "10:30",
      duration: 15,
      status: "Confirmed",
      notes: "Rabies vaccination due",
      room: "Room 2",
    },
    {
      id: 3,
      petName: "Max",
      ownerName: "Robert Wilson",
      ownerPhone: "(555) 345-6789",
      ownerEmail: "robert@email.com",
      service: "Surgery Consultation",
      veterinarian: "Dr. Sarah Mitchell",
      date: "2024-02-15",
      time: "14:00",
      duration: 45,
      status: "Pending",
      notes: "Spay surgery consultation",
      room: "Room 1",
    },
    {
      id: 4,
      petName: "Bella",
      ownerName: "Lisa Park",
      ownerPhone: "(555) 456-7890",
      ownerEmail: "lisa@email.com",
      service: "Dental Cleaning",
      veterinarian: "Dr. Lisa Park",
      date: "2024-02-16",
      time: "11:00",
      duration: 60,
      status: "Confirmed",
      notes: "Routine dental cleaning",
      room: "Room 3",
    },
  ]

  useEffect(() => {
    setAppointments(mockAppointments)
  }, [])

  const getStatusColor = (status) => {
    switch (status) {
      case "Confirmed":
        return "bg-green-100 text-green-800"
      case "Pending":
        return "bg-yellow-100 text-yellow-800"
      case "Cancelled":
        return "bg-red-100 text-red-800"
      case "Completed":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const formatDate = (date) => {
    return new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date)
  }

  const getWeekDays = (date) => {
    const week = []
    const startOfWeek = new Date(date)
    startOfWeek.setDate(date.getDate() - date.getDay())

    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek)
      day.setDate(startOfWeek.getDate() + i)
      week.push(day)
    }
    return week
  }

  const getAppointmentsForDate = (date) => {
    const dateStr = date.toISOString().split("T")[0]
    return appointments.filter((apt) => apt.date === dateStr)
  }

  const timeSlots = [
    "08:00",
    "08:30",
    "09:00",
    "09:30",
    "10:00",
    "10:30",
    "11:00",
    "11:30",
    "12:00",
    "12:30",
    "13:00",
    "13:30",
    "14:00",
    "14:30",
    "15:00",
    "15:30",
    "16:00",
    "16:30",
    "17:00",
    "17:30",
  ]

  const sidebarItems = [
    { name: "Dashboard", href: "/admin/dashboard", icon: BarChart3 },
    { name: "Pet Management", href: "/admin/pets", icon: Heart },
    { name: "Appointments", href: "/admin/appointments", icon: Calendar, active: true },
    { name: "Records", href: "/admin/records", icon: Activity },
    { name: "Donations", href: "/admin/donations", icon: DollarSign },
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
            <h1 className="text-2xl font-bold text-[#1C1C1C] font-['Poppins']">Appointments</h1>
          </div>

          <div className="flex items-center space-x-4">
            <button className="bg-[#6D9886] text-white px-4 py-2 rounded-lg hover:bg-[#5a8070] transition-all flex items-center space-x-2">
              <Plus className="h-4 w-4" />
              <span className="font-['Roboto']">New Appointment</span>
            </button>
          </div>
        </header>

        {/* Calendar Content */}
        <main className="p-6">
          {/* Calendar Controls */}
          <div className="bg-white p-6 rounded-2xl shadow-lg mb-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setCurrentDate(new Date(currentDate.setDate(currentDate.getDate() - 7)))}
                  className="p-2 hover:bg-[#F6F6F6] rounded-lg transition-colors"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <h2 className="text-xl font-bold text-[#1C1C1C] font-['Poppins']">{formatDate(currentDate)}</h2>
                <button
                  onClick={() => setCurrentDate(new Date(currentDate.setDate(currentDate.getDate() + 7)))}
                  className="p-2 hover:bg-[#F6F6F6] rounded-lg transition-colors"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setCurrentDate(new Date())}
                  className="px-4 py-2 bg-[#6D9886] text-white rounded-lg hover:bg-[#5a8070] transition-colors text-sm"
                >
                  Today
                </button>
              </div>

              <div className="flex items-center space-x-2">
                {["day", "week", "month", "agenda"].map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setViewMode(mode)}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                      viewMode === mode ? "bg-[#6D9886] text-white" : "bg-[#F6F6F6] text-[#666666] hover:bg-[#E5E5E5]"
                    }`}
                  >
                    {mode.charAt(0).toUpperCase() + mode.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Week View Calendar */}
          {viewMode === "week" && (
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              {/* Week Header */}
              <div className="grid grid-cols-8 border-b">
                <div className="p-4 bg-[#F6F6F6] border-r">
                  <span className="text-sm font-semibold text-[#666666] font-['Roboto']">Time</span>
                </div>
                {getWeekDays(currentDate).map((day, index) => (
                  <div key={index} className="p-4 bg-[#F6F6F6] border-r text-center">
                    <div className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">
                      {day.toLocaleDateString("en-US", { weekday: "short" })}
                    </div>
                    <div className="text-lg font-bold text-[#333333] font-['Poppins']">{day.getDate()}</div>
                  </div>
                ))}
              </div>

              {/* Time Slots */}
              <div className="max-h-96 overflow-y-auto">
                {timeSlots.map((time, timeIndex) => (
                  <div key={timeIndex} className="grid grid-cols-8 border-b hover:bg-[#FAFAFA] transition-colors">
                    <div className="p-3 border-r bg-[#F9F9F9] text-center">
                      <span className="text-sm text-[#666666] font-['Roboto']">{time}</span>
                    </div>
                    {getWeekDays(currentDate).map((day, dayIndex) => {
                      const dayAppointments = getAppointmentsForDate(day).filter((apt) => apt.time === time)
                      return (
                        <div key={dayIndex} className="p-2 border-r min-h-[60px] relative">
                          {dayAppointments.map((appointment) => (
                            <div
                              key={appointment.id}
                              onClick={() => setSelectedAppointment(appointment)}
                              className="bg-[#6D9886] text-white p-2 rounded-lg text-xs cursor-pointer hover:bg-[#5a8070] transition-colors mb-1"
                            >
                              <div className="font-semibold">{appointment.petName}</div>
                              <div className="opacity-90">{appointment.service}</div>
                            </div>
                          ))}
                        </div>
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Agenda View */}
          {viewMode === "agenda" && (
            <div className="bg-white rounded-2xl shadow-lg">
              <div className="p-6 border-b">
                <h3 className="text-xl font-bold text-[#1C1C1C] font-['Poppins']">Upcoming Appointments</h3>
              </div>
              <div className="divide-y">
                {appointments.map((appointment, index) => (
                  <div
                    key={appointment.id}
                    className="p-6 hover:bg-[#FAFAFA] transition-colors cursor-pointer animate-fade-in-up"
                    style={{ animationDelay: `${index * 0.1}s` }}
                    onClick={() => setSelectedAppointment(appointment)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="bg-[#6D9886] bg-opacity-10 p-3 rounded-full">
                          <Calendar className="h-6 w-6 text-[#6D9886]" />
                        </div>
                        <div>
                          <h4 className="font-bold text-[#1C1C1C] font-['Poppins']">{appointment.petName}</h4>
                          <p className="text-[#666666] font-['Roboto']">{appointment.ownerName}</p>
                          <p className="text-sm text-[#666666] font-['Roboto']">{appointment.service}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center space-x-2 mb-2">
                          <Clock className="h-4 w-4 text-[#666666]" />
                          <span className="text-sm text-[#666666] font-['Roboto']">
                            {appointment.date} at {appointment.time}
                          </span>
                        </div>
                        <span
                          className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(appointment.status)}`}
                        >
                          {appointment.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Appointment Detail Modal */}
      {selectedAppointment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold text-[#1C1C1C] font-['Poppins']">Appointment Details</h3>
                <button
                  onClick={() => setSelectedAppointment(null)}
                  className="p-2 hover:bg-[#F6F6F6] rounded-lg transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Pet & Owner Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-bold text-[#1C1C1C] mb-3 font-['Poppins']">Pet Information</h4>
                  <div className="space-y-2">
                    <p className="text-[#333333] font-['Roboto']">
                      <span className="font-semibold">Name:</span> {selectedAppointment.petName}
                    </p>
                  </div>
                </div>
                <div>
                  <h4 className="font-bold text-[#1C1C1C] mb-3 font-['Poppins']">Owner Information</h4>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4 text-[#666666]" />
                      <span className="text-[#333333] font-['Roboto']">{selectedAppointment.ownerName}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Phone className="h-4 w-4 text-[#666666]" />
                      <span className="text-[#333333] font-['Roboto']">{selectedAppointment.ownerPhone}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Mail className="h-4 w-4 text-[#666666]" />
                      <span className="text-[#333333] font-['Roboto']">{selectedAppointment.ownerEmail}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Appointment Details */}
              <div>
                <h4 className="font-bold text-[#1C1C1C] mb-3 font-['Poppins']">Appointment Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span className="font-semibold text-[#666666] font-['Roboto']">Service:</span>
                    <p className="text-[#333333] font-['Roboto']">{selectedAppointment.service}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-[#666666] font-['Roboto']">Veterinarian:</span>
                    <p className="text-[#333333] font-['Roboto']">{selectedAppointment.veterinarian}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-[#666666] font-['Roboto']">Date & Time:</span>
                    <p className="text-[#333333] font-['Roboto']">
                      {selectedAppointment.date} at {selectedAppointment.time}
                    </p>
                  </div>
                  <div>
                    <span className="font-semibold text-[#666666] font-['Roboto']">Duration:</span>
                    <p className="text-[#333333] font-['Roboto']">{selectedAppointment.duration} minutes</p>
                  </div>
                  <div>
                    <span className="font-semibold text-[#666666] font-['Roboto']">Room:</span>
                    <p className="text-[#333333] font-['Roboto']">{selectedAppointment.room}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-[#666666] font-['Roboto']">Status:</span>
                    <span
                      className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ml-2 ${getStatusColor(selectedAppointment.status)}`}
                    >
                      {selectedAppointment.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div>
                <h4 className="font-bold text-[#1C1C1C] mb-3 font-['Poppins']">Notes</h4>
                <p className="text-[#333333] bg-[#F6F6F6] p-4 rounded-xl font-['Roboto']">
                  {selectedAppointment.notes || "No notes available"}
                </p>
              </div>

              {/* Actions */}
              <div className="flex space-x-4 pt-4 border-t">
                <button className="flex-1 bg-[#6D9886] text-white py-3 rounded-xl font-semibold hover:bg-[#5a8070] transition-all">
                  Edit Appointment
                </button>
                <button className="flex-1 bg-red-500 text-white py-3 rounded-xl font-semibold hover:bg-red-600 transition-all">
                  Cancel Appointment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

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
