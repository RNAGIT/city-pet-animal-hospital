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
  Activity,
  DollarSign,
  Menu,
  X,
  LogOut,
  Settings,
  BarChart3,
} from "lucide-react"

export default function AdminSettings() {
  return (
    <SessionProvider>
      <AdminProtected>
        <AdminSettingsContent />
      </AdminProtected>
    </SessionProvider>
  )
}

function AdminSettingsContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { data: session } = useSession()

  const sidebarItems = [
    { name: "Dashboard", href: "/admin/dashboard", icon: BarChart3 },
    { name: "Pet Management", href: "/admin/pets", icon: Heart },
    { name: "Appointments", href: "/admin/appointments", icon: Calendar },
    { name: "Records", href: "/admin/records", icon: Activity },
    { name: "Donations", href: "/admin/donations", icon: DollarSign },
    { name: "Users & Staff", href: "/admin/users", icon: Users },
    { name: "Settings", href: "/admin/settings", icon: Settings, active: true },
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
            <h1 className="text-2xl font-bold text-[#1C1C1C] font-['Poppins']">Settings</h1>
          </div>
        </header>

        {/* Settings Content */}
        <main className="p-6">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="text-center py-12">
              <Settings className="h-16 w-16 text-[#6D9886] mx-auto mb-4" />
              <h2 className="text-xl font-bold text-[#1C1C1C] font-['Poppins'] mb-2">Settings Page</h2>
              <p className="text-[#666666] font-['Roboto']">
                This page is under development. Settings functionality will be added soon.
              </p>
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
