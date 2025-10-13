"use client"
import { useState, useEffect } from "react"
import { SessionProvider } from "next-auth/react"
import { useSession, signOut } from "next-auth/react"
import Link from "next/link"
import Image from "next/image"
import AdminProtected from "@/components/AdminProtected"
import jsPDF from "jspdf"
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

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
  CheckCircle,
  XCircle,
  Check,
  RotateCcw,
  AlertCircle,
  Download,
  Edit,
  Trash2,
  PawPrint,
  FileText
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
  const [filteredAppointments, setFilteredAppointments] = useState([])
  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState("all") // all, pending, confirmed, completed, rejected
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [editingAppointment, setEditingAppointment] = useState(null)
  const { data: session } = useSession()

  // Form state for creating/editing appointments
  const [formData, setFormData] = useState({
    petName: "",
    ownerName: "",
    ownerEmail: "",
    ownerPhone: "",
    serviceType: "checkup",
    date: new Date().toISOString().split('T')[0],
    time: "09:00",
    duration: 30,
    veterinarian: "",
    room: "",
    notes: "",
    status: "pending"
  })

  // Fetch appointments from API
  useEffect(() => {
    if (session) {
      fetchAppointments()
    }
  }, [session, currentDate, viewMode])

  // Filter appointments based on status filter
  useEffect(() => {
    if (statusFilter === "all") {
      setFilteredAppointments(appointments)
    } else {
      setFilteredAppointments(appointments.filter(apt => apt.status === statusFilter))
    }
  }, [appointments, statusFilter])

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/appointments');
      if (response.ok) {
        const data = await response.json();
        // Format dates properly for the calendar
        const formattedAppointments = data.map(apt => ({
          ...apt,
          date: new Date(apt.date).toISOString().split('T')[0] // Format as YYYY-MM-DD
        }));
        setAppointments(formattedAppointments);
      } else {
        console.error('Failed to fetch appointments');
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  }

  // Update appointment status using API
  const updateAppointmentStatus = async (id, newStatus) => {
    try {
      const response = await fetch(`/api/admin/appointments/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });
      
      if (response.ok) {
        // Update the local state immediately for better UX
        setAppointments(prev => prev.map(apt => 
          apt._id === id ? {...apt, status: newStatus} : apt
        ));
        setSelectedAppointment(prev => prev ? {...prev, status: newStatus} : null);
        
        // Refresh the data from server
        fetchAppointments();
      } else {
        console.error('Failed to update appointment status');
        const errorData = await response.json();
        console.error('Error details:', errorData);
      }
    } catch (error) {
      console.error('Error updating appointment status:', error);
    }
  }

  // Create new appointment
  const createAppointment = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/admin/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      if (response.ok) {
        setShowCreateModal(false);
        // Reset form
        setFormData({
          petName: "",
          ownerName: "",
          ownerEmail: "",
          ownerPhone: "",
          serviceType: "checkup",
          date: new Date().toISOString().split('T')[0],
          time: "09:00",
          duration: 30,
          veterinarian: "",
          room: "",
          notes: "",
          status: "pending"
        });
        // Refresh appointments
        fetchAppointments();
      } else {
        console.error('Failed to create appointment');
      }
    } catch (error) {
      console.error('Error creating appointment:', error);
    }
  }

  // Update existing appointment
  const updateAppointment = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`/api/admin/appointments/${editingAppointment._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ date: formData.date, time: formData.time }),
      });
      
      if (response.ok) {
        setEditingAppointment(null);
        setShowCreateModal(false);
        // Reset form
        setFormData({
          petName: "",
          ownerName: "",
          ownerEmail: "",
          ownerPhone: "",
          serviceType: "checkup",
          date: new Date().toISOString().split('T')[0],
          time: "09:00",
          duration: 30,
          veterinarian: "",
          room: "",
          notes: "",
          status: "pending"
        });
        // Refresh appointments
        fetchAppointments();
      } else {
        console.error('Failed to update appointment');
      }
    } catch (error) {
      console.error('Error updating appointment:', error);
    }
  }

  // Delete appointment
  const deleteAppointment = async (id) => {
    if (!confirm("Are you sure you want to delete this appointment?")) return;
    
    try {
      const response = await fetch(`/api/admin/appointments/${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        setSelectedAppointment(null);
        // Refresh appointments
        fetchAppointments();
      } else {
        console.error('Failed to delete appointment');
      }
    } catch (error) {
      console.error('Error deleting appointment:', error);
    }
  }

  // Generate PDF report using jsPDF
  const generatePDFReport = async () => {
    try {
      // Create a new jsPDF instance
      const pdf = new jsPDF();
      const pageWidth = pdf.internal.pageSize.getWidth();
      const margin = 20;
      let currentY = margin;

      // Header with Clinic Information
      pdf.setFontSize(20);
      pdf.setFont('helvetica', 'bold');
      pdf.text('City Pet Animal Hospital', pageWidth / 2, currentY, { align: 'center' });
      
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      currentY += 10;
      pdf.text('123 Pet Care Lane, Kottawa', pageWidth / 2, currentY, { align: 'center' });
      currentY += 6;
      pdf.text('Phone: (011) 234-5678 | Email: info@citypetkottawa.com', pageWidth / 2, currentY, { align: 'center' });
      
      currentY += 15;
      
      // Report Title
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Appointment Report', pageWidth / 2, currentY, { align: 'center' });
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      currentY += 8;
      pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, pageWidth / 2, currentY, { align: 'center' });
      currentY += 6;
      pdf.text(`Total appointments: ${appointments.length}`, pageWidth / 2, currentY, { align: 'center' });
      
      currentY += 15;
      
      // Calculate column widths based on content
      const calculateColumnWidths = () => {
        // Set minimum and maximum widths for columns
        const minWidths = [30, 40, 50, 25, 30];
        const maxWidths = [40, 60, 80, 35, 40];
        
        // Measure content to determine optimal widths
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'normal');
        
        // Get maximum text width for each column
        const contentWidths = [0, 0, 0, 0, 0];
        
        // Check header widths first
        const headers = ['Date', 'Pet Name', 'Service', 'Time', 'Status'];
        headers.forEach((header, i) => {
          const width = pdf.getTextWidth(header) + 10;
          if (width > contentWidths[i]) contentWidths[i] = width;
        });
        
        // Check content widths
        appointments.forEach((appt) => {
          const appointmentDate = appt.date ? new Date(appt.date).toLocaleDateString() : 'N/A';
          const rowData = [
            appointmentDate,
            appt.petName || 'N/A',
            appt.serviceType ? appt.serviceType.replace(/-/g, ' ') : 'N/A',
            appt.time || 'N/A',
            appt.status || 'N/A'
          ];
          
          rowData.forEach((data, i) => {
            const width = pdf.getTextWidth(data) + 10;
            if (width > contentWidths[i]) contentWidths[i] = width;
          });
        });
        
        // Apply min and max constraints
        const totalAvailableWidth = pageWidth - (margin * 2);
        let totalRequestedWidth = 0;
        
        const finalWidths = contentWidths.map((width, i) => {
          const constrained = Math.max(minWidths[i], Math.min(maxWidths[i], width));
          totalRequestedWidth += constrained;
          return constrained;
        });
        
        // If total width exceeds available space, scale proportionally
        if (totalRequestedWidth > totalAvailableWidth) {
          const scaleFactor = totalAvailableWidth / totalRequestedWidth;
          return finalWidths.map(width => Math.floor(width * scaleFactor));
        }
        
        return finalWidths;
      };
      
      const columnWidths = calculateColumnWidths();
      const headers = ['Date', 'Pet Name', 'Service', 'Time', 'Status'];
      
      // Draw table headers with better alignment
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      
      let xPosition = margin;
      headers.forEach((header, index) => {
        // Center text in column with proper padding
        const textWidth = pdf.getTextWidth(header);
        const colCenter = xPosition + (columnWidths[index] / 2);
        pdf.text(header, colCenter, currentY, { align: 'center' });
        xPosition += columnWidths[index];
      });
      
      // Draw line under headers
      currentY += 6;
      pdf.line(margin, currentY, pageWidth - margin, currentY);
      currentY += 4;
      
      // Table Rows
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      
      appointments.forEach((appt) => {
        // Check if we need a new page
        if (currentY > pdf.internal.pageSize.getHeight() - 30) {
          pdf.addPage();
          currentY = margin;
          
          // Redraw headers on new page
          pdf.setFontSize(12);
          pdf.setFont('helvetica', 'bold');
          let headerX = margin;
          headers.forEach((header, index) => {
            const colCenter = headerX + (columnWidths[index] / 2);
            pdf.text(header, colCenter, currentY, { align: 'center' });
            headerX += columnWidths[index];
          });
          
          currentY += 10;
          pdf.line(margin, currentY, pageWidth - margin, currentY);
          currentY += 4;
          pdf.setFontSize(10);
          pdf.setFont('helvetica', 'normal');
        }
        
        const appointmentDate = appt.date ? new Date(appt.date).toLocaleDateString() : 'N/A';
        const rowData = [
          appointmentDate,
          appt.petName || 'N/A',
          appt.serviceType ? appt.serviceType.replace(/-/g, ' ') : 'N/A',
          appt.time || 'N/A',
          appt.status || 'N/A'
        ];
        
        // Calculate row height needed for this record
        let maxLines = 1;
        const cellTexts = [];
        
        rowData.forEach((data, index) => {
          const lines = pdf.splitTextToSize(data, columnWidths[index] - 8);
          cellTexts.push(lines);
          if (lines.length > maxLines) maxLines = lines.length;
        });
        
        // Draw cell content
        xPosition = margin;
        cellTexts.forEach((lines, index) => {
          const cellHeight = maxLines * 5;
          const cellWidth = columnWidths[index];
          
          // Draw vertical lines for cells
          pdf.line(xPosition, currentY - 2, xPosition, currentY + cellHeight);
          
          // Add text with proper padding
          lines.forEach((line, lineIndex) => {
            pdf.text(line, xPosition + 4, currentY + (lineIndex * 5) + 4);
          });
          
          xPosition += cellWidth;
        });
        
        // Draw right border of table
        pdf.line(xPosition, currentY - 2, xPosition, currentY + (maxLines * 5));
        
        // Draw horizontal line at bottom of row
        currentY += (maxLines * 5);
        pdf.line(margin, currentY, pageWidth - margin, currentY);
        
        currentY += 2;
      });
      
      // Draw the top line of the table and vertical lines between headers
      pdf.line(margin, currentY - (appointments.length * 7) - 10, pageWidth - margin, currentY - (appointments.length * 7) - 10);
      
      let verticalX = margin;
      for (let i = 0; i < columnWidths.length; i++) {
        if (i > 0) {
          pdf.line(verticalX, currentY - (appointments.length * 7) - 10, verticalX, currentY);
        }
        verticalX += columnWidths[i];
      }
      
      // Footer
      currentY += 10;
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'italic');
      pdf.text('Thank you for choosing City Pet Animal Hospital', pageWidth / 2, currentY, { align: 'center' });
      
      // Save the PDF
      const fileName = `Appointment_Report_${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      // Fallback to print if PDF generation fails
      const printWindow = window.open('', '_blank');
      
      // Generate HTML content for the report (fallback)
      const reportContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Appointment Report - City Pet Animal Hospital</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 20px; }
            .clinic-name { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
            .report-date { margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
            .footer { margin-top: 30px; text-align: center; font-size: 14px; color: #666; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="clinic-name">City Pet Animal Hospital</div>
            <div>123 Pet Care Lane, Kottawa</div>
            <div>Phone: (011) 234-5678 | Email: info@citypetkottawa.com</div>
          </div>
          
          <div class="report-date">
            <h2>Appointment Report</h2>
            <p>Generated on: ${new Date().toLocaleDateString()}</p>
            <p>Total appointments: ${appointments.length}</p>
          </div>
          
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Pet Name</th>
                <th>Service</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${appointments.map((appt) => {
                const appointmentDate = appt.date ? new Date(appt.date).toLocaleDateString() : 'N/A';
                return `
                  <tr>
                    <td>${appointmentDate}</td>
                    <td>${appt.petName || 'N/A'}</td>
                    <td>${appt.serviceType ? appt.serviceType.replace(/-/g, ' ') : 'N/A'}</td>
                    <td>${appt.time || 'N/A'}</td>
                    <td>${appt.status || 'N/A'}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
          
          <div class="footer">
            <p>Thank you for choosing City Pet Animal Hospital</p>
          </div>
        </body>
        </html>
      `;
      
      // Write the content to the new window and trigger print
      printWindow.document.write(reportContent);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
      printWindow.close();
    }
  }

  // Setup form for editing
  const setupEditForm = (appointment) => {
    setEditingAppointment(appointment);
    setFormData({
      date: new Date(appointment.date).toISOString().split('T')[0], // Format as YYYY-MM-DD
      time: appointment.time
    });
    setShowCreateModal(true);
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "rejected":
        return "bg-red-100 text-red-800"
      case "completed":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case "confirmed":
        return <CheckCircle className="h-4 w-4" />
      case "pending":
        return <AlertCircle className="h-4 w-4" />
      case "rejected":
        return <XCircle className="h-4 w-4" />
      case "completed":
        return <Check className="h-4 w-4" />
      default:
        return <AlertCircle className="h-4 w-4" />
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
    const dateStr = date.toISOString().split('T')[0];
    return filteredAppointments.filter((apt) => {
      const aptDate = new Date(apt.date).toISOString().split('T')[0];
      return aptDate === dateStr;
    });
  }

  // Date navigation function
  const navigateDate = (direction) => {
    const newDate = new Date(currentDate);
    
    switch (viewMode) {
      case 'day':
        newDate.setDate(newDate.getDate() + (direction === 'prev' ? -1 : 1));
        break;
      case 'week':
        newDate.setDate(newDate.getDate() + (direction === 'prev' ? -7 : 7));
        break;
      case 'month':
        newDate.setMonth(newDate.getMonth() + (direction === 'prev' ? -1 : 1));
        break;
      default:
        newDate.setDate(newDate.getDate() + (direction === 'prev' ? -1 : 1));
    }
    
    setCurrentDate(newDate);
  }

  // Generate time slots for the week view
  const generateTimeSlots = () => {
    const slots = [];
    const startHour = 8; // 8 AM
    const endHour = 17; // 5 PM
    
    for (let hour = startHour; hour <= endHour; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        slots.push(timeString);
      }
    }
    
    return slots;
  };

  const timeSlots = generateTimeSlots();

  // Handle date change for DatePicker
  const handleDateChange = (date) => {
    setFormData(prev => ({
      ...prev,
      date: date ? date.toISOString().split('T')[0] : ''
    }));
  };

  // Day View Component
  const DayView = () => {
    const dayAppointments = getAppointmentsForDate(currentDate);
    
    return (
      <div className="bg-white rounded-2xl shadow-lg">
        <div className="p-6 border-b">
          <h3 className="text-xl font-bold text-[#1C1C1C] font-['Poppins']">
            Appointments for {formatDate(currentDate)}
          </h3>
        </div>
        <div className="divide-y">
          {dayAppointments.length > 0 ? (
            dayAppointments.map((appointment, index) => (
              <div
                key={appointment._id || index}
                className="p-6 hover:bg-[#FAFAFA] transition-colors cursor-pointer"
                onClick={() => setSelectedAppointment(appointment)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className={`p-3 rounded-full ${
                      appointment.status === "confirmed" ? "bg-green-100 text-green-600" :
                      appointment.status === "pending" ? "bg-yellow-100 text-yellow-600" :
                      appointment.status === "rejected" ? "bg-red-100 text-red-600" :
                      "bg-blue-100 text-blue-600"
                    }`}>
                      <Calendar className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-[#1C1C1C] font-['Poppins']">{appointment.petName}</h4>
                      <p className="text-[#666666] font-['Roboto']">{appointment.ownerName}</p>
                      <p className="text-sm text-[#666666] font-['Roboto']">{appointment.serviceType}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-2 mb-2">
                      <Clock className="h-4 w-4 text-[#666666]" />
                      <span className="text-sm text-[#666666] font-['Roboto']">
                        {appointment.time}
                      </span>
                    </div>
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(appointment.status)}`}
                    >
                      {getStatusIcon(appointment.status)}
                      <span className="ml-1 capitalize">{appointment.status}</span>
                    </span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-6 text-center text-[#666666] font-['Roboto']">
              No appointments for this day
            </div>
          )}
        </div>
      </div>
    );
  };

  // Month View Component
  const MonthView = () => {
    // Simple month view implementation
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-[#1C1C1C] font-['Poppins'] mb-4">
          Month View - {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
        </h3>
        <div className="grid grid-cols-7 gap-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="text-center font-semibold text-[#666666] py-2">
              {day}
            </div>
          ))}
          {/* Generate calendar days */}
          {Array.from({ length: 35 }, (_, i) => {
            const day = new Date(currentDate);
            day.setDate(1);
            day.setDate(day.getDate() - day.getDay() + i);
            
            const dayAppointments = getAppointmentsForDate(day);
            
            return (
              <div
                key={i}
                className={`p-2 border rounded-lg min-h-[80px] ${
                  day.getMonth() === currentDate.getMonth() 
                    ? 'bg-white' 
                    : 'bg-gray-100 text-gray-400'
                }`}
              >
                <div className="text-sm font-semibold">{day.getDate()}</div>
                {dayAppointments.length > 0 && (
                  <div className="mt-1 text-xs">
                    <span className="bg-blue-100 text-blue-800 px-1 rounded">
                      {dayAppointments.length} appt{dayAppointments.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const sidebarItems = [
    { name: "Dashboard", href: "/admin/dashboard", icon: BarChart3 },
    { name: "Pet Management", href: "/admin/pets", icon: Heart },
    { name: "Pet Owner Records", href: "/admin/owner-pets", icon: PawPrint },
    { name: "Adoption Records", href: "/admin/adoption-records", icon: FileText },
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
            <h1 className="text-2xl font-bold text-[#1C1C1C] font-['Poppins']">Appointments</h1>
          </div>

          <div className="flex items-center space-x-4">
            <button 
              onClick={generatePDFReport}
              className="bg-[#4A90E2] text-white px-4 py-2 rounded-lg hover:bg-[#3a7bc8] transition-all flex items-center space-x-2"
            >
              <Download className="h-4 w-4" />
              <span className="font-['Roboto']">Generate Report</span>
            </button>

            <button
              onClick={() => {
                setEditingAppointment(null);
                setFormData({
                  petName: "",
                  ownerName: "",
                  ownerEmail: "",
                  ownerPhone: "",
                  serviceType: "checkup",
                  date: new Date().toISOString().split('T')[0],
                  time: "09:00",
                  duration: 30,
                  veterinarian: "",
                  room: "",
                  notes: "",
                  status: "pending"
                });
                setShowCreateModal(true);
              }}
              className="bg-[#6D9886] text-white px-4 py-2 rounded-lg hover:bg-[#5a8070] transition-all flex items-center space-x-2"
            >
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
                  onClick={() => navigateDate('prev')}
                  className="p-2 hover:bg-[#F6F6F6] rounded-lg transition-colors"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <h2 className="text-xl font-bold text-[#1C1C1C] font-['Poppins']">
                  {viewMode === 'month' 
                    ? currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })
                    : formatDate(currentDate)
                  }
                </h2>
                <button
                  onClick={() => navigateDate('next')}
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

          {/* Status Filter Bar */}
          <div className="bg-white p-4 rounded-2xl shadow-lg mb-6">
            <div className="flex flex-wrap gap-2">
              <button 
                onClick={() => setStatusFilter("all")}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  statusFilter === "all" ? "bg-[#6D9886] text-white" : "bg-[#F6F6F6] text-[#666666] hover:bg-[#E5E5E5]"
                }`}
              >
                All Appointments
              </button>
              {["pending", "confirmed", "completed", "rejected"].map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${
                    statusFilter === status ? "bg-[#6D9886] text-white" : "bg-[#F6F6F6] text-[#666666] hover:bg-[#E5E5E5]"
                  }`}
                >
                  {getStatusIcon(status)}
                  <span className="capitalize">{status}</span>
                  <span className="bg-gray-200 text-gray-700 rounded-full px-2 py-1 text-xs">
                    {appointments.filter(a => a.status === status).length}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
              <p className="text-[#666666] font-['Roboto']">Loading appointments...</p>
            </div>
          )}

          {/* Week View Calendar */}
          {!loading && viewMode === "week" && (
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
                              key={appointment._id}
                              onClick={() => setSelectedAppointment(appointment)}
                              className={`p-2 rounded-lg text-xs cursor-pointer transition-colors mb-1 ${
                                appointment.status === "confirmed" ? "bg-green-100 border border-green-200 text-green-800 hover:bg-green-200" :
                                appointment.status === "pending" ? "bg-yellow-100 border border-yellow-200 text-yellow-800 hover:bg-yellow-200" :
                                appointment.status === "rejected" ? "bg-red-100 border border-red-200 text-red-800 hover:bg-red-200" :
                                "bg-blue-100 border border-blue-200 text-blue-800 hover:bg-blue-200"
                              }`}
                            >
                              <div className="font-semibold">{appointment.petName}</div>
                              <div className="opacity-90">{appointment.serviceType}</div>
                              <div className="flex items-center mt-1">
                                <div className={`w-2 h-2 rounded-full mr-1 ${
                                  appointment.status === "confirmed" ? "bg-green-500" :
                                  appointment.status === "pending" ? "bg-yellow-500" :
                                  appointment.status === "rejected" ? "bg-red-500" :
                                  "bg-blue-500"
                                }`}></div>
                                <span className="capitalize">{appointment.status}</span>
                              </div>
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

          {/* Day View */}
          {!loading && viewMode === "day" && <DayView />}

          {/* Month View */}
          {!loading && viewMode === "month" && <MonthView />}

          {/* Agenda View */}
          {!loading && viewMode === "agenda" && (
            <div className="bg-white rounded-2xl shadow-lg">
              <div className="p-6 border-b">
                <h3 className="text-xl font-bold text-[#1C1C1C] font-['Poppins']">
                  {statusFilter === "all" ? "All Appointments" : `${statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)} Appointments`}
                </h3>
              </div>
              <div className="divide-y">
                {filteredAppointments.length > 0 ? (
                  filteredAppointments.map((appointment, index) => (
                    <div
                      key={appointment._id || index}
                      className="p-6 hover:bg-[#FAFAFA] transition-colors cursor-pointer animate-fade-in-up"
                      style={{ animationDelay: `${index * 0.1}s` }}
                      onClick={() => setSelectedAppointment(appointment)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className={`p-3 rounded-full ${
                            appointment.status === "confirmed" ? "bg-green-100 text-green-600" :
                            appointment.status === "pending" ? "bg-yellow-100 text-yellow-600" :
                            appointment.status === "rejected" ? "bg-red-100 text-red-600" :
                            "bg-blue-100 text-blue-600"
                          }`}>
                            <Calendar className="h-6 w-6" />
                          </div>
                          <div>
                            <h4 className="font-bold text-[#1C1C1C] font-['Poppins']">{appointment.petName}</h4>
                            <p className="text-[#666666] font-['Roboto']">{appointment.ownerName}</p>
                            <p className="text-sm text-[#666666] font-['Roboto']">{appointment.serviceType}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center space-x-2 mb-2">
                            <Clock className="h-4 w-4 text-[#666666]" />
                            <span className="text-sm text-[#666666] font-['Roboto']">
                              {new Date(appointment.date).toLocaleDateString()} at {appointment.time}
                            </span>
                          </div>
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(appointment.status)}`}
                          >
                            {getStatusIcon(appointment.status)}
                            <span className="ml-1 capitalize">{appointment.status}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center text-[#666666] font-['Roboto']">
                    No {statusFilter !== "all" ? statusFilter : ""} appointments found
                  </div>
                )}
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
                    <p className="text-[#333333] font-['Roboto']">
                      <span className="font-semibold">Service:</span> {selectedAppointment.serviceType}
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
                      <span className="text-[#333333] font-['Roboto']">{selectedAppointment.ownerPhone || "Not provided"}</span>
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
                    <p className="text-[#333333] font-['Roboto']">{selectedAppointment.serviceType}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-[#666666] font-['Roboto']">Veterinarian:</span>
                    <p className="text-[#333333] font-['Roboto']">{selectedAppointment.veterinarian || "Not assigned"}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-[#666666] font-['Roboto']">Date & Time:</span>
                    <p className="text-[#333333] font-['Roboto']">
                      {new Date(selectedAppointment.date).toLocaleDateString()} at {selectedAppointment.time}
                    </p>
                  </div>
                  <div>
                    <span className="font-semibold text-[#666666] font-['Roboto']">Duration:</span>
                    <p className="text-[#333333] font-['Roboto']">{selectedAppointment.duration || 30} minutes</p>
                  </div>
                  <div>
                    <span className="font-semibold text-[#666666] font-['Roboto']">Room:</span>
                    <p className="text-[#333333] font-['Roboto']">{selectedAppointment.room || "Not assigned"}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-[#666666] font-['Roboto']">Status:</span>
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ml-2 ${getStatusColor(selectedAppointment.status)}`}
                    >
                      {getStatusIcon(selectedAppointment.status)}
                      <span className="ml-1 capitalize">{selectedAppointment.status}</span>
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

              {/* Status Management */}
              <div>
                <h4 className="font-bold text-[#1C1C1C] mb-3 font-['Poppins']">Manage Status</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <button 
                    onClick={() => updateAppointmentStatus(selectedAppointment._id, "confirmed")}
                    className={`p-3 rounded-xl flex flex-col items-center justify-center transition-all ${
                      selectedAppointment.status === "confirmed" 
                        ? "bg-green-500 text-white" 
                        : "bg-green-100 text-green-800 hover:bg-green-200"
                    }`}
                  >
                    <CheckCircle className="h-6 w-6 mb-1" />
                    <span className="text-sm font-medium">Confirm</span>
                  </button>
                  <button 
                    onClick={() => updateAppointmentStatus(selectedAppointment._id, "completed")}
                    className={`p-3 rounded-xl flex flex-col items-center justify-center transition-all ${
                      selectedAppointment.status === "completed" 
                        ? "bg-blue-500 text-white" 
                        : "bg-blue-100 text-blue-800 hover:bg-blue-200"
                    }`}
                  >
                    <Check className="h-6 w-6 mb-1" />
                    <span className="text-sm font-medium">Complete</span>
                  </button>
                  <button 
                    onClick={() => updateAppointmentStatus(selectedAppointment._id, "rejected")}
                    className={`p-3 rounded-xl flex flex-col items-center justify-center transition-all ${
                      selectedAppointment.status === "rejected" 
                        ? "bg-red-500 text-white" 
                        : "bg-red-100 text-red-800 hover:bg-red-200"
                    }`}
                  >
                    <XCircle className="h-6 w-6 mb-1" />
                    <span className="text-sm font-medium">Reject</span>
                  </button>
                  <button 
                    onClick={() => updateAppointmentStatus(selectedAppointment._id, "pending")}
                    className={`p-3 rounded-xl flex flex-col items-center justify-center transition-all ${
                      selectedAppointment.status === "pending" 
                        ? "bg-yellow-500 text-white" 
                        : "bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
                    }`}
                  >
                    <RotateCcw className="h-6 w-6 mb-1" />
                    <span className="text-sm font-medium">Reset</span>
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex space-x-4 pt-4 border-t">
                <button
                  onClick={() => setupEditForm(selectedAppointment)}
                  className="flex-1 bg-[#6D9886] text-white py-3 rounded-xl font-semibold hover:bg-[#5a8070] transition-all flex items-center justify-center"
                >
                  <Edit className="h-5 w-5 mr-2" />
                  Edit Appointment
                </button>
                <button
                  onClick={() => deleteAppointment(selectedAppointment._id)}
                  className="flex-1 bg-red-500 text-white py-3 rounded-xl font-semibold hover:bg-red-600 transition-all flex items-center justify-center"
                >
                  <Trash2 className="h-5 w-5 mr-2" />
                  Delete Appointment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create/Edit Appointment Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold text-[#1C1C1C] font-['Poppins']">
                  {editingAppointment ? "Edit Appointment" : "Create New Appointment"}
                </h3>
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingAppointment(null);
                  }}
                  className="p-2 hover:bg-[#F6F6F6] rounded-lg transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            <form onSubmit={editingAppointment ? updateAppointment : createAppointment} className="p-6 space-y-6">
              {editingAppointment ? (
                // Edit mode: Show only date and time fields, display other fields as read-only
                <>
                  {/* Read-only appointment details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">
                        Pet Name
                      </label>
                      <p className="text-[#333333] font-['Roboto']">{editingAppointment.petName}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">
                        Owner Name
                      </label>
                      <p className="text-[#333333] font-['Roboto']">{editingAppointment.ownerName}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">
                        Owner Email
                      </label>
                      <p className="text-[#333333] font-['Roboto']">{editingAppointment.ownerEmail}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">
                        Owner Phone
                      </label>
                      <p className="text-[#333333] font-['Roboto']">{editingAppointment.ownerPhone || "Not provided"}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">
                        Service Type
                      </label>
                      <p className="text-[#333333] font-['Roboto']">{editingAppointment.serviceType}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">
                        Duration (minutes)
                      </label>
                      <p className="text-[#333333] font-['Roboto']">{editingAppointment.duration || 30}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">
                        Veterinarian
                      </label>
                      <p className="text-[#333333] font-['Roboto']">{editingAppointment.veterinarian || "Not assigned"}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">
                        Room
                      </label>
                      <p className="text-[#333333] font-['Roboto']">{editingAppointment.room || "Not assigned"}</p>
                    </div>
                  </div>

                  {/* Editable date and time fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">
                        Date
                      </label>
                      <div className="relative">
                        <DatePicker
                          selected={formData.date ? new Date(formData.date) : null}
                          onChange={handleDateChange}
                          minDate={new Date()}
                          dateFormat="yyyy-MM-dd"
                          className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6D9886]"
                          placeholderText="Select a date"
                          required
                        />
                        <Calendar className="absolute right-3 top-3.5 text-gray-400" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">
                        Time
                      </label>
                      <div className="relative">
                        <select
                          name="time"
                          value={formData.time}
                          onChange={(e) => setFormData({...formData, time: e.target.value})}
                          className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6D9886] appearance-none"
                          required
                        >
                          <option value="">Select a time</option>
                          {timeSlots.map((time) => (
                            <option key={time} value={time}>
                              {time}
                            </option>
                          ))}
                        </select>
                        <Clock className="absolute right-3 top-3.5 text-gray-400 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  {/* Read-only notes and status */}
                  <div>
                    <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">
                      Notes
                    </label>
                    <p className="text-[#333333] bg-[#F6F6F6] p-4 rounded-xl font-['Roboto']">
                      {editingAppointment.notes || "No notes available"}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">
                      Status
                    </label>
                    <p className="text-[#333333] font-['Roboto']">{editingAppointment.status}</p>
                  </div>
                </>
              ) : (
                // Create mode: Show all fields
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">
                        Pet Name
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.petName}
                        onChange={(e) => setFormData({...formData, petName: e.target.value})}
                        className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6D9886]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">
                        Owner Name
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.ownerName}
                        onChange={(e) => setFormData({...formData, ownerName: e.target.value})}
                        className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6D9886]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">
                        Owner Email
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.ownerEmail}
                        onChange={(e) => setFormData({...formData, ownerEmail: e.target.value})}
                        className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6D9886]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">
                        Owner Phone
                      </label>
                      <input
                        type="tel"
                        value={formData.ownerPhone}
                        onChange={(e) => setFormData({...formData, ownerPhone: e.target.value})}
                        className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6D9886]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">
                        Service Type
                      </label>
                      <select
                        name="serviceType"
                        value={formData.serviceType}
                        onChange={(e) => setFormData({...formData, serviceType: e.target.value})}
                        className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6D9886]"
                        required
                      >
                        <option value="checkup">Regular Checkup</option>
                        <option value="vaccination">Vaccination</option>
                        <option value="grooming">Grooming</option>
                        <option value="dental">Dental Care</option>
                        <option value="surgery">Surgery</option>
                        <option value="emergency">Emergency</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">
                        Date
                      </label>
                      <div className="relative">
                        <DatePicker
                          selected={formData.date ? new Date(formData.date) : null}
                          onChange={handleDateChange}
                          minDate={new Date()}
                          dateFormat="yyyy-MM-dd"
                          className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6D9886]"
                          placeholderText="Select a date"
                          required
                        />
                        <Calendar className="absolute right-3 top-3.5 text-gray-400" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">
                        Time
                      </label>
                      <div className="relative">
                        <select
                          name="time"
                          value={formData.time}
                          onChange={(e) => setFormData({...formData, time: e.target.value})}
                          className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6D9886] appearance-none"
                          required
                        >
                          <option value="">Select a time</option>
                          {timeSlots.map((time) => (
                            <option key={time} value={time}>
                              {time}
                            </option>
                          ))}
                        </select>
                        <Clock className="absolute right-3 top-3.5 text-gray-400 pointer-events-none" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">
                        Duration (minutes)
                      </label>
                      <input
                        type="number"
                        required
                        value={formData.duration}
                        onChange={(e) => setFormData({...formData, duration: parseInt(e.target.value)})}
                        className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6D9886]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">
                        Veterinarian
                      </label>
                      <input
                        type="text"
                        value={formData.veterinarian}
                        onChange={(e) => setFormData({...formData, veterinarian: e.target.value})}
                        className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6D9886]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">
                        Room
                      </label>
                      <input
                        type="text"
                        value={formData.room}
                        onChange={(e) => setFormData({...formData, room: e.target.value})}
                        className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6D9886]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">
                      Notes
                    </label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({...formData, notes: e.target.value})}
                      rows={3}
                      className="w-full p-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6D9886]"
                    />
                  </div>
                </>
              )}

              <div className="flex space-x-4 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingAppointment(null);
                  }}
                  className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-400 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#6D9886] text-white py-3 rounded-xl font-semibold hover:bg-[#5a8070] transition-all"
                >
                  {editingAppointment ? "Update Appointment" : "Create Appointment"}
                </button>
              </div>
            </form>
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