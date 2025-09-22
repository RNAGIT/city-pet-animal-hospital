"use client";
import { useState, useEffect, useRef } from 'react';
import { Calendar, Clock, PawPrint, Trash2, Edit, FileText, Plus, X, ChevronLeft, ChevronRight, Heart, Star, Shield, Activity } from 'lucide-react';
import Image from 'next/image';
import { useSession } from 'next-auth/react';
import jsPDF from 'jspdf';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

export default function AppointmentPage() {
  const { data: session } = useSession();
  
  // Image slider data
  const sliderImages = [
    {
      src: '/Appointment/huu.jpg',
      alt: 'Veterinarian examining a dog',
      caption: 'Professional Care for Your Pets'
    },
    {
      src: '/Appointment/happy.jpg',
      alt: 'Happy cat at the vet',
      caption: 'Compassionate Treatment'
    },
    {
      src: '/Appointment/lab.jpg',
      alt: 'Vet technician holding a puppy',
      caption: 'Expert Team Ready to Help'
    }
  ];

  const [appointments, setAppointments] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isReviewFormOpen, setIsReviewFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [currentView, setCurrentView] = useState('list');
  const [filter, setFilter] = useState('upcoming');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [testimonialsVisible, setTestimonialsVisible] = useState(false);
  const [servicesVisible, setServicesVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const servicesRef = useRef(null);

  // Form state
  const [formData, setFormData] = useState({
    petName: '',
    serviceType: 'checkup',
    date: '',
    time: '',
    notes: ''
  });

  // Review form state
  const [reviewFormData, setReviewFormData] = useState({
    name: '',
    role: 'Pet Owner',
    rating: 5,
    comment: '',
    date: new Date().toISOString().split('T')[0]
  });

  // Refs for scroll animations
  const statsRef = useRef(null);
  const contentRef = useRef(null);
  const testimonialsRef = useRef(null);

  // Fetch appointments from API
  useEffect(() => {
    if (session) {
      fetchAppointments();
      fetchReviews();
    }
  }, [session]);

  const fetchAppointments = async () => {
    try {
      const url = filter !== 'all' 
        ? `/api/appointments?filter=${filter}`
        : '/api/appointments';
        
      const response = await fetch(url);
      
      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Server returned non-JSON response');
      }
      
      if (response.ok) {
        const data = await response.json();
        setAppointments(data);
      } else {
        const errorData = await response.json();
        console.error('Failed to fetch appointments:', errorData.error);
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
      // Show user-friendly error
      setSubmitError('Failed to load appointments. Please try again.');
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await fetch('/api/reviews');
      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Server returned non-JSON response');
      }
      
      if (response.ok) {
        const data = await response.json();
        setReviews(data);
      } else {
        console.error('Failed to fetch reviews:', response.status);
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  // Generate available time slots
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

  // Intersection Observer for scroll animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
          }
        });
      },
      { threshold: 0.1 }
    );

    const testimonialsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setTestimonialsVisible(true);
          }
        });
      },
      { threshold: 0.1 }
    );

    const servicesObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setServicesVisible(true);
          }
        });
      },
      { threshold: 0.1 }
    );

    if (statsRef.current) observer.observe(statsRef.current);
    if (contentRef.current) observer.observe(contentRef.current);
    if (testimonialsRef.current) testimonialsObserver.observe(testimonialsRef.current);
    if (servicesRef.current) servicesObserver.observe(servicesRef.current);

    return () => {
      if (statsRef.current) observer.unobserve(statsRef.current);
      if (contentRef.current) observer.unobserve(contentRef.current);
      if (testimonialsRef.current) testimonialsObserver.unobserve(testimonialsRef.current);
      if (servicesRef.current) servicesObserver.unobserve(servicesRef.current);
    };
  }, []);

  // Auto-advance slider
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % sliderImages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [sliderImages.length]);

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  const goToPrevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + sliderImages.length) % sliderImages.length);
  };

  const goToNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % sliderImages.length);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleReviewInputChange = (e) => {
    const { name, value } = e.target;
    setReviewFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleRatingChange = (rating) => {
    setReviewFormData(prev => ({ ...prev, rating }));
  };

  // Handle date change for DatePicker
  const handleDateChange = (date) => {
    setFormData(prev => ({
      ...prev,
      date: date ? date.toISOString().split('T')[0] : ''
    }));
  };

  // Update handleSubmit to use API
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError('');
    
    try {
      const method = editingId ? 'PUT' : 'POST';
      const url = editingId ? `/api/appointments/${editingId}` : '/api/appointments';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      if (response.ok) {
        // Refresh appointments
        fetchAppointments();
        setIsFormOpen(false);
        setFormData({
          petName: '',
          serviceType: 'checkup',
          date: '',
          time: '',
          notes: ''
        });
        setEditingId(null);
      } else {
        const errorData = await response.json();
        setSubmitError(errorData.error || 'Failed to save appointment');
      }
    } catch (error) {
      setSubmitError('Error saving appointment: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError('');
    
    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(reviewFormData),
      });
      
      if (response.ok) {
        // Refresh reviews
        fetchReviews();
        setIsReviewFormOpen(false);
        setReviewFormData({
          name: '',
          role: 'Pet Owner',
          rating: 5,
          comment: '',
          date: new Date().toISOString().split('T')[0]
        });
      } else {
        const errorData = await response.json();
        setSubmitError(errorData.error || 'Failed to save review');
      }
    } catch (error) {
      setSubmitError('Error saving review: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (appointment) => {
    setFormData({
      petName: appointment.petName,
      serviceType: appointment.serviceType,
      date: appointment.date,
      time: appointment.time,
      notes: appointment.notes || ''
    });
    setEditingId(appointment._id);
    setIsFormOpen(true);
  };

  // Update handleDelete to use API
  const handleDelete = async (id) => {
    try {
      const response = await fetch(`/api/appointments/${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        // Refresh appointments
        fetchAppointments();
      } else {
        console.error('Failed to delete appointment');
      }
    } catch (error) {
      console.error('Error deleting appointment:', error);
    }
  };

  const filteredAppointments = appointments.filter(appt => {
    if (!appt.date) return false;
    
    const apptDate = new Date(appt.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Ensure dates are valid
    if (isNaN(apptDate.getTime())) return false;

    if (filter === 'upcoming') return apptDate >= today;
    if (filter === 'past') return apptDate < today;
    return true;
  });

  const services = [
    {
      icon: <Heart className="h-8 w-8 text-amber-600" />,
      title: "Wellness Exams",
      description: "Regular checkups to keep your pet healthy and happy"
    },
    {
      icon: <Shield className="h-8 w-8 text-amber-600" />,
      title: "Vaccinations",
      description: "Complete vaccination services for all life stages"
    },
    {
      icon: <Activity className="h-8 w-8 text-amber-600" />,
      title: "Surgery",
      description: "Advanced surgical procedures with modern equipment"
    },
    {
      icon: <PawPrint className="h-8 w-8 text-amber-600" />,
      title: "Grooming",
      description: "Professional grooming services for all breeds"
    }
  ];

  const generateReport = async () => {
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
  };

  return (
    <div className="min-h-screen bg-[#F9F7F4]">
      {/* Hero Section with Updated Text and Button */}
      <section className="relative text-black overflow-hidden h-[32rem]">
        {/* Background Image Slider */}
        <div className="absolute inset-0">
          {sliderImages.map((image, index) => (
            <div key={index} className={`absolute inset-0 transition-opacity duration-1000 ${index === currentSlide ? 'opacity-100' : 'opacity-0'}`}>
              <Image
                src={image.src}
                alt={image.alt}
                width={1920}
                height={1080}
                className="object-cover w-full h-full"
                priority={index === 0}
                quality={100}
                unoptimized={true}
                style={{
                  imageRendering: 'high-quality',
                }}
              />
            </div>
          ))}
        </div>

        {/* Updated Content Container */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col lg:flex-row items-center">
          <div className="w-full lg:w-1/2 p-6 sm:p-8 text-center lg:text-left">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6 leading-tight">
              We Give Special Care to<br />
              <span className="text-4xl sm:text-5xl md:text-6xl">Your Loving Pets</span>
            </h1>
            <p className="text-base sm:text-lg md:text-xl mb-8 max-w-lg mx-auto lg:mx-0 text-gray-800">
              Your pet deserves the best care. Schedule appointments with trusted veterinarians, groomers, and pet specialists in City Pet Kottawa
            </p>
            <button
              onClick={() => {
                setIsFormOpen(true);
                setCurrentView('form');
              }}
              className="bg-yellow-500 hover:bg-yellow-600 text-black px-6 sm:px-8 py-3 sm:py-4 rounded-full font-semibold transition-all transform hover:scale-105 flex items-center justify-center shadow-lg w-full sm:w-auto hover:shadow-xl"
            >
              <Plus className="mr-2" /> Book Appointment
            </button>
          </div>
        </div>

        {/* Slider Navigation Controls */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex space-x-3">
          {sliderImages.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-4 h-4 rounded-full transition-all ${index === currentSlide ? 'bg-white w-6' : 'bg-white/50'} hover:scale-110`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
        <button
          onClick={goToPrevSlide}
          className="absolute left-8 top-1/2 -translate-y-1/2 bg-white/30 text-white p-3 rounded-full hover:bg-white/50 transition-colors backdrop-blur-sm hover:scale-110"
          aria-label="Previous slide"
        >
          <ChevronLeft size={28} />
        </button>
        <button
          onClick={goToNextSlide}
          className="absolute right-8 top-1/2 -translate-y-1/2 bg-white/30 text-white p-3 rounded-full hover:bg-white/50 transition-colors backdrop-blur-sm hover:scale-110"
          aria-label="Next slide"
        >
          <ChevronRight size={28} />
        </button>
      </section>

      {/* Stats Section with Scroll Animation */}
      <section ref={statsRef} className="bg-amber-50 text-gray-800 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`grid grid-cols-1 md:grid-cols-3 gap-8 text-center transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <div className="bg-amber-100/70 p-6 rounded-xl border border-amber-200 transform hover:scale-105 transition-all duration-300 hover:shadow-lg">
              <h3 className="text-4xl font-bold mb-2">500+</h3>
              <p className="text-lg">Happy Pets</p>
            </div>
            <div className="bg-amber-100/70 p-6 rounded-xl border border-amber-200 transform hover:scale-105 transition-all duration-300 hover:shadow-lg">
              <h3 className="text-4xl font-bold mb-2">98%</h3>
              <p className="text-lg">Satisfaction Rate</p>
            </div>
            <div className="bg-amber-100/70 p-6 rounded-xl border border-amber-200 transform hover:scale-105 transition-all duration-300 hover:shadow-lg">
              <h3 className="text-4xl font-bold mb-2">24/7</h3>
              <p className="text-lg">Emergency Service</p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Section with Scroll Animation */}
      <section ref={contentRef} className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* View Navigation */}
          <div className={`flex flex-wrap justify-between items-center mb-8 gap-4 transition-all duration-700 delay-100 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <div className="flex space-x-2">
              <button
                onClick={() => setCurrentView('list')}
                className={`px-6 py-3 rounded-lg font-medium transition-all ${
                  currentView === 'list' 
                    ? 'bg-yellow-500 text-black shadow-md hover:bg-yellow-600' 
                    : 'bg-white text-yellow-600 border border-yellow-500 hover:bg-yellow-50'
                } hover:scale-105`}
              >
                My Appointments
              </button>
              <button
                onClick={() => generateReport()}
                className={`px-6 py-3 rounded-lg font-medium transition-all ${
                  currentView === 'report' 
                    ? 'bg-yellow-500 text-black shadow-md hover:bg-yellow-600' 
                    : 'bg-white text-yellow-600 border border-yellow-500 hover:bg-yellow-50'
                } hover:scale-105`}
              >
                Generate Report
              </button>
            </div>
            
            {currentView === 'list' && (
              <div className="flex space-x-2">
                <button
                  onClick={() => {
                    setFilter('upcoming');
                    fetchAppointments();
                  }}
                  className={`px-4 py-2 rounded-lg text-sm transition-all ${
                    filter === 'upcoming' 
                      ? 'bg-yellow-500 text-black shadow hover:bg-yellow-600' 
                      : 'bg-white text-yellow-600 border border-yellow-500 hover:bg-yellow-50'
                  } hover:scale-105`}
                >
                  Upcoming
                </button>
                <button
                  onClick={() => {
                    setFilter('past');
                    fetchAppointments();
                  }}
                  className={`px-4 py-2 rounded-lg text-sm transition-all ${
                    filter === 'past' 
                      ? 'bg-yellow-500 text-black shadow hover:bg-yellow-600' 
                      : 'bg-white text-yellow-600 border border-yellow-500 hover:bg-yellow-50'
                  } hover:scale-105`}
                >
                  Past
                </button>
                <button
                  onClick={() => {
                    setFilter('all');
                    fetchAppointments();
                  }}
                  className={`px-4 py-2 rounded-lg text-sm transition-all ${
                    filter === 'all' 
                      ? 'bg-yellow-500 text-black shadow hover:bg-yellow-600' 
                      : 'bg-white text-yellow-600 border border-yellow-500 hover:bg-yellow-50'
                  } hover:scale-105`}
                >
                  All
                </button>
              </div>
            )}
          </div>

          {/* Appointment Form Modal */}
          {isFormOpen && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto transform transition-all duration-300 scale-95 hover:scale-100">
                <div className="p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">
                      {editingId ? 'Edit Appointment' : 'New Appointment'}
                    </h2>
                    <button
                      onClick={() => {
                        setIsFormOpen(false);
                        setEditingId(null);
                        setFormData({
                          petName: '',
                          serviceType: 'checkup',
                          date: '',
                          time: '',
                          notes: ''
                        });
                        setSubmitError('');
                      }}
                      className="text-gray-500 hover:text-gray-700 hover:scale-110 transition-transform"
                    >
                      <X size={24} />
                    </button>
                  </div>
                  
                  {submitError && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                      {submitError}
                    </div>
                  )}
                  
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-gray-700 mb-2">Pet Name</label>
                        <input
                          type="text"
                          name="petName"
                          value={formData.petName}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="block text-gray-700 mb-2">Service Type</label>
                        <select
                          name="serviceType"
                          value={formData.serviceType}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all"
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
                        <label className="block text-gray-700 mb-2">Date</label>
                        <div className="relative">
                          <DatePicker
                            selected={formData.date ? new Date(formData.date) : null}
                            onChange={handleDateChange}
                            minDate={new Date()}
                            dateFormat="yyyy-MM-dd"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all"
                            placeholderText="Select a date"
                            required
                          />
                          <Calendar className="absolute right-3 top-3.5 text-gray-400" />
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-gray-700 mb-2">Time</label>
                        <div className="relative">
                          <select
                            name="time"
                            value={formData.time}
                            onChange={handleInputChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all appearance-none"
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
                    
                    <div>
                      <label className="block text-gray-700 mb-2">Notes</label>
                      <textarea
                        name="notes"
                        value={formData.notes}
                        onChange={handleInputChange}
                        rows="4"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all"
                        placeholder="Any special instructions or concerns..."
                      ></textarea>
                    </div>
                    
                    <div className="flex justify-end space-x-4 pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setIsFormOpen(false);
                          setEditingId(null);
                          setFormData({
                            petName: '',
                            serviceType: 'checkup',
                            date: '',
                            time: '',
                            notes: ''
                          });
                          setSubmitError('');
                        }}
                        className="px-6 py-3 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-all hover:scale-105"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-6 py-3 bg-yellow-500 text-black rounded-lg font-medium hover:bg-yellow-600 shadow-md transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isSubmitting ? 'Saving...' : (editingId ? 'Update Appointment' : 'Book Appointment')}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* Review Form Modal */}
          {isReviewFormOpen && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto transform transition-all duration-300 scale-95 hover:scale-100">
                <div className="p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">
                      Share Your Experience
                    </h2>
                    <button
                      onClick={() => {
                        setIsReviewFormOpen(false);
                        setReviewFormData({
                          name: '',
                          role: 'Pet Owner',
                          rating: 5,
                          comment: '',
                          date: new Date().toISOString().split('T')[0]
                        });
                        setSubmitError('');
                      }}
                      className="text-gray-500 hover:text-gray-700 hover:scale-110 transition-transform"
                    >
                      <X size={24} />
                    </button>
                  </div>
                  
                  {submitError && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                      {submitError}
                    </div>
                  )}
                  
                  <form onSubmit={handleReviewSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-gray-700 mb-2">Your Name</label>
                        <input
                          type="text"
                          name="name"
                          value={reviewFormData.name}
                          onChange={handleReviewInputChange}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all"
                          required
                          placeholder="John Doe"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-gray-700 mb-2">Your Role</label>
                        <select
                          name="role"
                          value={reviewFormData.role}
                          onChange={handleReviewInputChange}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all"
                          required
                        >
                          <option value="Pet Owner">Pet Owner</option>
                          <option value="Dog Owner">Dog Owner</option>
                          <option value="Cat Owner">Cat Owner</option>
                          <option value="Bird Owner">Bird Owner</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-gray-700 mb-2">Your Rating</label>
                      <div className="flex space-x-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => handleRatingChange(star)}
                            className="p-1 transition-all hover:scale-110"
                          >
                            <Star
                              className={`h-8 w-8 ${
                                star <= reviewFormData.rating
                                  ? 'fill-yellow-400 text-yellow-400'
                                  : 'text-gray-300'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-gray-700 mb-2">Your Review</label>
                      <textarea
                        name="comment"
                        value={reviewFormData.comment}
                        onChange={handleReviewInputChange}
                        rows="4"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all"
                        placeholder="Share your experience with City Pet Animal Hospital..."
                        required
                      ></textarea>
                    </div>
                    
                    <div className="flex justify-end space-x-4 pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setIsReviewFormOpen(false);
                          setReviewFormData({
                            name: '',
                            role: 'Pet Owner',
                            rating: 5,
                            comment: '',
                            date: new Date().toISOString().split('T')[0]
                          });
                          setSubmitError('');
                        }}
                        className="px-6 py-3 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-all hover:scale-105"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-6 py-3 bg-yellow-500 text-black rounded-lg font-medium hover:bg-yellow-600 shadow-md transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isSubmitting ? 'Submitting...' : 'Submit Review'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* Appointment List View */}
          {currentView === 'list' && (
            <div className={`bg-white rounded-xl shadow-sm overflow-hidden transition-all duration-700 delay-200 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
              {filteredAppointments.length === 0 ? (
                <div className="p-12 text-center">
                  <PawPrint className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-medium text-gray-700 mb-2">No appointments found</h3>
                  <p className="text-gray-500 mb-4">
                    {filter === 'upcoming' 
                      ? "You don't have any upcoming appointments." 
                      : filter === 'past' 
                        ? "You don't have any past appointments."
                        : "You don't have any appointments yet."}
                  </p>
                  <button
                    onClick={() => {
                      setIsFormOpen(true);
                      setCurrentView('form');
                    }}
                    className="bg-yellow-500 text-black px-6 py-3 rounded-lg font-medium hover:bg-yellow-600 flex items-center mx-auto shadow-md transition-all hover:scale-105"
                  >
                    <Plus className="mr-2" /> Book Your First Appointment
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-gray-200">
                  {filteredAppointments.map((appointment) => (
                    <li key={appointment._id} className="p-6 hover:bg-gray-50 transition-all duration-300 group hover:shadow-md">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                        <div className="flex items-start space-x-4">
                          <div className={`p-3 rounded-lg transition-all group-hover:scale-105 ${
                            appointment.serviceType === 'emergency' ? 'bg-red-100 text-red-600' :
                            appointment.serviceType === 'vaccination' ? 'bg-blue-100 text-blue-600' :
                            appointment.serviceType === 'grooming' ? 'bg-purple-100 text-purple-600' :
                            'bg-amber-100 text-amber-600'
                          }`}>
                            <PawPrint className="h-6 w-6" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                              {appointment.petName}
                            </h3>
                            <p className="text-gray-600 capitalize">
                              {appointment.serviceType.replace(/-/g, ' ')}
                            </p>
                            <div className="flex items-center mt-1 text-gray-500">
                              <Calendar className="h-4 w-4 mr-1" />
                              <span className="text-sm">
                                {new Date(appointment.date).toLocaleDateString('en-US', {
                                  weekday: 'short',
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric'
                                })}
                              </span>
                              <span className="mx-2">•</span>
                              <Clock className="h-4 w-4 mr-1" />
                              <span className="text-sm">{appointment.time}</span>
                            </div>
                            {appointment.notes && (
                              <p className="mt-2 text-sm text-gray-500">
                                <span className="font-medium">Notes:</span> {appointment.notes}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="mt-4 md:mt-0 flex flex-wrap gap-2">
                          <button
                            onClick={() => handleEdit(appointment)}
                            className="p-2 text-amber-600 hover:bg-amber-100 rounded-lg transition-all hover:scale-110"
                            title="Edit"
                          >
                            <Edit className="h-5 w-5" />
                          </button>
                          <button
                            onClick={() => handleDelete(appointment._id)}
                            className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-all hover:scale-110"
                            title="Delete"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                          <span className={`px-3 py-1 rounded-full text-xs self-start md:self-center transition-all ${
                            appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                            appointment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-blue-100 text-blue-800'
                          } group-hover:scale-105`}>
                            {appointment.status}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </section>
      
      {/* Testimonials Section with Side Scroll Animation */}
      <section ref={testimonialsRef} className="bg-amber-50 py-16 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center mb-8">
            <h2 className={`text-3xl font-bold text-gray-800 transition-all duration-700 ${testimonialsVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-20'}`}>
              What Pet Owners Say
            </h2>
            <button
              onClick={() => setIsReviewFormOpen(true)}
              className="mt-4 md:mt-0 px-6 py-3 bg-yellow-500 text-black rounded-lg font-medium hover:bg-yellow-600 flex items-center shadow-md transition-all hover:scale-105"
            >
              <Star className="mr-2 h-5 w-5" /> Share Your Experience
            </button>
          </div>
          
          {reviews.length === 0 ? (
            <div className="text-center py-12">
              <Star className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-medium text-gray-700 mb-2">No reviews yet</h3>
              <p className="text-gray-500 mb-4">Be the first to share your experience with City Pet Animal Hospital</p>
              <button
                onClick={() => setIsReviewFormOpen(true)}
                className="bg-yellow-500 text-black px-6 py-3 rounded-lg font-medium hover:bg-yellow-600 flex items-center mx-auto shadow-md transition-all hover:scale-105"
              >
                <Star className="mr-2 h-5 w-5" /> Write First Review
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {reviews.map((review, index) => {
                // Generate initials if they don't exist
                const displayInitials = review.initials || 
                  (review.name ? review.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '');
                
                return (
                  <div 
                    key={review._id} 
                    className={`bg-white p-6 rounded-xl shadow-md transform transition-all duration-700 hover:scale-105 hover:shadow-lg ${
                      testimonialsVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-20'
                    }`}
                    style={{ transitionDelay: `${index * 100}ms` }}
                  >
                    <div className="flex items-center mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`h-5 w-5 ${i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} 
                        />
                      ))}
                    </div>
                    <p className="text-gray-600 mb-4 italic">{review.comment}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-amber-600 flex items-center justify-center text-white font-bold mr-3">
                          {displayInitials}
                        </div>
                        <div>
                          <p className="font-medium">{review.name}</p>
                          <p className="text-sm text-gray-500">{review.role}</p>
                        </div>
                      </div>
                      <span className="text-sm text-gray-400">
                        {new Date(review.date).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Services Section */}
      <section ref={servicesRef} className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className={`text-3xl font-bold text-center text-gray-800 mb-12 transition-all duration-700 ${servicesVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-20'}`}>
            Our Services
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {services.map((service, index) => (
              <div 
                key={index}
                className={`text-center p-6 rounded-xl bg-amber-50 border border-amber-200 transform transition-all duration-700 hover:scale-105 hover:shadow-lg ${
                  servicesVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-20'
                }`}
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  {service.icon}
                </div>
                <h3 className="text-xl font-semibold mb-2">{service.title}</h3>
                <p className="text-gray-600">{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">City Pet Animal Hospital</h3>
              <p className="text-gray-300 mb-4">
                Providing exceptional care for your beloved pets in Kottawa since 2010.
              </p>
              <p className="text-gray-300">
                <strong>Address:</strong> 123 Pet Care Lane, Kottawa
              </p>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-4">Contact Us</h3>
              <p className="text-gray-300 mb-2">
                <strong>Phone:</strong> (011) 234-5678
              </p>
              <p className="text-gray-300 mb-2">
                <strong>Email:</strong> info@citypetkottawa.com
              </p>
              <p className="text-gray-300">
                <strong>Emergency:</strong> (011) 234-EMER
              </p>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-4">Hours</h3>
              <p className="text-gray-300 mb-1">Monday-Friday: 8:00 AM - 6:00 PM</p>
              <p className="text-gray-300 mb-1">Saturday: 9:00 AM - 4:00 PM</p>
              <p className="text-gray-300">Sunday: Emergency only</p>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2023 City Pet Animal Hospital. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}