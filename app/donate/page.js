"use client"
import { SessionProvider } from "next-auth/react";//to provide the session to the child components
import { useSession } from "next-auth/react";//to authenticate the user
import { useRouter } from "next/navigation";//to navigate to the different pages
import { useState, useRef, useEffect } from "react";//to manage the state of the component
import Link from "next/link";//to link to the different pages
import Image from "next/image";//to display the image
import { Heart, DollarSign, CreditCard, Gift, Users, Star, ChevronRight, Loader2, PawPrint, Coins, HandHeart, Cat, Dog, Bird, Fish, BarChart3, Calendar, Activity, Settings, AlertCircle } from "lucide-react";//to display the icons

import Head from "next/head";//to display the title and the description of the page

import jsPDF from "jspdf";//to generate the pdf
import { validateEmail, validatePhone, sanitizePhoneInput } from '@/lib/validation-utils';//to validate the email and the phone number

export default function DonatePage() {
  return (
    <SessionProvider>
      <DonatePageContent />
    </SessionProvider>
  );
}

function DonatePageContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [donationAmount, setDonationAmount] = useState(0);
  const [donationType, setDonationType] = useState("one-time");
  const [donationCategory, setDonationCategory] = useState("cash");
  const [customAmount, setCustomAmount] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [receiptFile, setReceiptFile] = useState(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [nonCashItems, setNonCashItems] = useState([""]);
  const [nonCashDescription, setNonCashDescription] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState("drop-off");
  const [donationResult, setDonationResult] = useState(null);
  const [submittedDonationData, setSubmittedDonationData] = useState(null);
  const [error, setError] = useState("");
  const [userDonationStatus, setUserDonationStatus] = useState(null);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [isPageLoading, setIsPageLoading] = useState(true);
  const [topDonators, setTopDonators] = useState([]);
  const [currentDonatorIndex, setCurrentDonatorIndex] = useState(0);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [fallingIcons, setFallingIcons] = useState([]);
  const [donations, setDonations] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [userBanStatus, setUserBanStatus] = useState(null);
  const [emailError, setEmailError] = useState('');
  const [phoneError, setPhoneError] = useState('');

  
  const heroImages = [
    '/donate.jpg',
    '/bg.jpg',
    '/bg1.jpg',
    '/services.jpg'
  ];
  const fileInputRef = useRef(null);

  const predefinedAmounts = [500, 1000, 2000, 5000, 10000];

  const effectiveAmount = customAmount ? parseFloat(customAmount) : (donationAmount || 0);


  // receipt function
  const handleAddReceipt = () => {
    // If showing confirmation, clear it and start fresh
    if (showConfirmation) {
      setShowConfirmation(false);
      setReceiptFile(null);
      setSubmittedDonationData(null);
      setDonationResult(null);
    }
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // Validate file type - only allow images
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(selectedFile.type)) {
        alert('Please upload only image files (JPEG, PNG, GIF, WEBP)');
        return;
      }
      
      // Validate file size (max 5MB)
      const maxSize = 5 * 1024 * 1024; // 5MB in bytes
      if (selectedFile.size > maxSize) {
        alert('File size must be less than 5MB');
        return;
      }
      
      setReceiptFile(selectedFile);
    }
    e.target.value = "";
  };


  //fetch user donation status function
  const fetchUserDonationStatus = async () => {
    if (status !== "authenticated" || loadingStatus) return; // Prevent duplicate calls
    
    setLoadingStatus(true);
    try {
      const response = await fetch('/api/donations/user');
      const result = await response.json();
      
      if (result.success) {
        setUserDonationStatus(result.data);
        setDonations(result.data.recentDonations);
        await fetchUserBanStatuses(result.data.recentDonations);
      } else {
        setError(result.error || 'Failed to fetch donations');
      }
    } catch (error) {
      console.error('Fetch donations error:', error);
      setError('Failed to load donations');
    } finally {
      setLoadingStatus(false);
    }
  };

  //fetch top donators function
  const fetchTopDonators = async () => {
    if (topDonators.length > 0) return; // Prevent duplicate calls if already loaded
    
    try {
      const response = await fetch('/api/donations/top-donators');
      const result = await response.json();
      
      if (result.success) {
        setTopDonators(result.data);
      }
    } catch (error) {
      console.error('Error fetching top donators:', error);
    }
  };

  // Removed fetchDonations function - not needed for regular users

//fetch user ban status function
  const fetchUserBanStatus = async () => {
    if (status !== "authenticated") return;
    
    try {
      const response = await fetch('/api/profile');
      const result = await response.json();
      
      if (result.success) {
        setUserBanStatus(result.user.status);
      }
    } catch (error) {
      console.error('Error fetching user ban status:', error);
    }
  };

  const fetchUserBanStatuses = async (donations) => {
    // Placeholder function
  };

  // Note: fetchDonations removed - regular users don't need admin donation list

  // Page loading effect - reduced for better performance
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsPageLoading(false);
    }, 500); // Reduced from 2 seconds to 500ms

    return () => clearTimeout(timer);
  }, []);

  // Fetch top donators on page load
  useEffect(() => {
    fetchTopDonators();
  }, []);

  // Fetch user donation status when authenticated
  useEffect(() => {
    if (status === "authenticated") {
      fetchUserDonationStatus();
      fetchUserBanStatus();
    }
  }, [status]);

  // Rotate through top donators every second
  useEffect(() => {
    if (topDonators.length > 1) {
      const interval = setInterval(() => {
        setCurrentDonatorIndex((prevIndex) => 
          prevIndex === topDonators.length - 1 ? 0 : prevIndex + 1
        );
      }, 1000); // Change every 1 second

      return () => clearInterval(interval);
    }
  }, [topDonators.length]);

  // Rotate hero images every 2 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => 
        prevIndex === heroImages.length - 1 ? 0 : prevIndex + 1
      );
    }, 2000); // Change every 2 seconds

    return () => clearInterval(interval);
  }, [heroImages.length]);

  // Create falling icons effect
  useEffect(() => {
    const createFallingIcon = () => {
      const icons = [
        { component: PawPrint, color: 'text-yellow-400', size: 'h-4 w-4' },
        { component: Heart, color: 'text-red-400', size: 'h-5 w-5' },
        { component: DollarSign, color: 'text-green-400', size: 'h-4 w-4' },
        { component: Coins, color: 'text-yellow-500', size: 'h-3 w-3' },
        { component: Gift, color: 'text-purple-400', size: 'h-4 w-4' },
        { component: Cat, color: 'text-orange-400', size: 'h-4 w-4' },
        { component: Dog, color: 'text-blue-400', size: 'h-4 w-4' },
        { component: Bird, color: 'text-pink-400', size: 'h-3 w-3' },
        { component: Fish, color: 'text-cyan-400', size: 'h-3 w-3' },
        { component: Star, color: 'text-yellow-300', size: 'h-3 w-3' },
        { component: HandHeart, color: 'text-red-300', size: 'h-4 w-4' },
        { component: CreditCard, color: 'text-blue-500', size: 'h-3 w-3' }
      ];

      const randomIcon = icons[Math.floor(Math.random() * icons.length)];
      const randomX = Math.random() * 100; // Random horizontal position (0-100%)
      const randomDelay = Math.random() * 1; // Random delay (0-1 seconds)
      const randomDuration = 4 + Math.random() * 3; // Random duration (4-7 seconds)
      const randomOpacity = 0.4 + Math.random() * 0.4; // Random opacity (0.4-0.8)

      const newIcon = {
        id: Date.now() + Math.random(),
        component: randomIcon.component,
        color: randomIcon.color,
        size: randomIcon.size,
        x: randomX,
        delay: randomDelay,
        duration: randomDuration,
        opacity: randomOpacity
      };

      setFallingIcons(prev => [...prev, newIcon]);

      // Remove icon after animation completes
      setTimeout(() => {
        setFallingIcons(prev => prev.filter(icon => icon.id !== newIcon.id));
      }, (randomDuration + randomDelay) * 1000);
    };

    // Create falling icons every 0.8-2 seconds
    const interval = setInterval(createFallingIcon, 800 + Math.random() * 1200);

    return () => clearInterval(interval);
  }, []);

  // Duplicate useEffect hooks removed for better performance

  // Rotate through top donators every second
  useEffect(() => {
    if (topDonators.length > 1) {
      const interval = setInterval(() => {
        setCurrentDonatorIndex((prevIndex) => 
          prevIndex === topDonators.length - 1 ? 0 : prevIndex + 1
        );
      }, 1000); // Change every 1 second

      return () => clearInterval(interval);
    }
  }, [topDonators.length]);

  // Rotate hero images every 2 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => 
        prevIndex === heroImages.length - 1 ? 0 : prevIndex + 1
      );
    }, 2000); // Change every 2 seconds

    return () => clearInterval(interval);
  }, [heroImages.length]);

  // Create falling icons effect
  useEffect(() => {
    const createFallingIcon = () => {
      const icons = [
        { component: PawPrint, color: 'text-yellow-400', size: 'h-4 w-4' },
        { component: Heart, color: 'text-red-400', size: 'h-5 w-5' },
        { component: DollarSign, color: 'text-green-400', size: 'h-4 w-4' },
        { component: Coins, color: 'text-yellow-500', size: 'h-3 w-3' },
        { component: Gift, color: 'text-purple-400', size: 'h-4 w-4' },
        { component: Cat, color: 'text-orange-400', size: 'h-4 w-4' },
        { component: Dog, color: 'text-blue-400', size: 'h-4 w-4' },
        { component: Bird, color: 'text-pink-400', size: 'h-3 w-3' },
        { component: Fish, color: 'text-cyan-400', size: 'h-3 w-3' },
        { component: Star, color: 'text-yellow-300', size: 'h-3 w-3' },
        { component: HandHeart, color: 'text-red-300', size: 'h-4 w-4' },
        { component: CreditCard, color: 'text-blue-500', size: 'h-3 w-3' }
      ];

      const randomIcon = icons[Math.floor(Math.random() * icons.length)];
      const randomX = Math.random() * 100; // Random horizontal position (0-100%)
      const randomDelay = Math.random() * 1; // Random delay (0-1 seconds)
      const randomDuration = 4 + Math.random() * 3; // Random duration (4-7 seconds)
      const randomOpacity = 0.4 + Math.random() * 0.4; // Random opacity (0.4-0.8)

      const newIcon = {
        id: Date.now() + Math.random(),
        component: randomIcon.component,
        color: randomIcon.color,
        size: randomIcon.size,
        x: randomX,
        delay: randomDelay,
        duration: randomDuration,
        opacity: randomOpacity
      };

      setFallingIcons(prev => [...prev, newIcon]);

      // Remove icon after animation completes
      setTimeout(() => {
        setFallingIcons(prev => prev.filter(icon => icon.id !== newIcon.id));
      }, (randomDuration + randomDelay) * 1000);
    };

    // Create falling icons every 0.8-2 seconds
    const interval = setInterval(createFallingIcon, 800 + Math.random() * 1200);

    return () => clearInterval(interval);
  }, []);
//download receipt function
  const downloadPDF = async () => {
    if (!donationResult || !submittedDonationData) {
      console.error('Cannot generate PDF: Missing donation result or submitted data');
      alert('Unable to generate PDF. Please submit a donation first.');
      return;
    }
    
    try {
      const doc = new jsPDF('p', 'mm', 'a4');
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 20;
      const contentWidth = pageWidth - (margin * 2);
      
      // Use the preserved donation data
      const {
        firstName: submittedFirstName,
        lastName: submittedLastName,
        email: submittedEmail,
        phone: submittedPhone,
        donationType: submittedDonationType,
        donationCategory: submittedDonationCategory,
        amount: submittedAmount,
        receiptFile: submittedReceiptFile,
        submissionDate
      } = submittedDonationData;
      
      // Clean white background
      doc.setFillColor(255, 255, 255);
      doc.rect(0, 0, pageWidth, pageHeight, 'F');
      
      // Professional Header with gradient effect
      doc.setFillColor(255, 193, 7); // Golden yellow
      doc.rect(0, 0, pageWidth, 50, 'F');
      
      // Header border
      doc.setDrawColor(255, 152, 0);
      doc.setLineWidth(2);
      doc.line(0, 50, pageWidth, 50);
      
      // Company Logo/Title
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(24);
      doc.setFont('helvetica', 'bold');
      doc.text('CITY PET CARE CENTER', pageWidth / 2, 20, { align: 'center' });
      
      // Subtitle
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text('Professional Pet Care & Rescue Services', pageWidth / 2, 30, { align: 'center' });
      
      // Receipt title
      doc.setFontSize(18);
      doc.setTextColor(0, 0, 0);
      doc.setFont('helvetica', 'bold');
      doc.text('DONATION RECEIPT', pageWidth / 2, 65, { align: 'center' });
      
      let yPosition = 80;
      
      // Receipt Details Section - Clean and professional
      doc.setFillColor(248, 249, 250);
      doc.roundedRect(margin, yPosition, contentWidth, 60, 5, 5, 'F');
      
      // Section border
      doc.setDrawColor(220, 220, 220);
      doc.setLineWidth(0.5);
      doc.roundedRect(margin, yPosition, contentWidth, 60, 5, 5, 'S');
      
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(255, 152, 0);
      doc.text('RECEIPT DETAILS', margin + 10, yPosition + 12);
      
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
      
      const submissionDateObj = new Date(submissionDate);
      const formattedDate = submissionDateObj.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
      
      // Clean two column layout
      doc.text(`Receipt Date:`, margin + 15, yPosition + 25);
      doc.text(formattedDate, margin + 50, yPosition + 25);
      
      doc.text(`Receipt ID:`, margin + 15, yPosition + 32);
      doc.text(donationResult.id || 'N/A', margin + 50, yPosition + 32);
      
      doc.text(`Donor Name:`, margin + 15, yPosition + 39);
      doc.text(`${submittedFirstName} ${submittedLastName}`, margin + 50, yPosition + 39);
      
      doc.text(`Email:`, margin + 15, yPosition + 46);
      doc.text(submittedEmail, margin + 50, yPosition + 46);
      
      if (submittedPhone) {
        doc.text(`Phone:`, margin + 15, yPosition + 53);
        doc.text(submittedPhone, margin + 50, yPosition + 53);
      }
      
      yPosition += 75;
      
      // Donation Information Section
      doc.setFillColor(248, 249, 250);
      doc.roundedRect(margin, yPosition, contentWidth, 40, 5, 5, 'F');
      doc.roundedRect(margin, yPosition, contentWidth, 40, 5, 5, 'S');
      
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(255, 152, 0);
      doc.text('DONATION INFORMATION', margin + 10, yPosition + 12);
      
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
      
      doc.text(`Donation Type:`, margin + 15, yPosition + 22);
      doc.text(submittedDonationType === "monthly" ? "Monthly Recurring" : "One-time", margin + 60, yPosition + 22);
      
      doc.text(`Category:`, margin + 15, yPosition + 29);
      doc.text(submittedDonationCategory === "cash" ? "Cash Donation" : "Non-Cash Donation", margin + 60, yPosition + 29);
      
      doc.text(`Currency:`, margin + 15, yPosition + 36);
      doc.text('Sri Lankan Rupees (LKR)', margin + 60, yPosition + 36);
      
      yPosition += 55;
      
      // Amount highlight section - Professional and clean
      doc.setFillColor(255, 248, 220);
      doc.roundedRect(margin, yPosition, contentWidth, 30, 5, 5, 'F');
      doc.setDrawColor(255, 193, 7);
      doc.setLineWidth(2);
      doc.roundedRect(margin, yPosition, contentWidth, 30, 5, 5, 'S');
      
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(255, 152, 0);
      doc.text('DONATION AMOUNT', pageWidth / 2, yPosition + 12, { align: 'center' });
      
      doc.setFontSize(20);
      doc.setTextColor(0, 0, 0);
      doc.text(`LKR ${submittedAmount.toLocaleString()}`, pageWidth / 2, yPosition + 22, { align: 'center' });
      
      yPosition += 45;
      
      // Payment Receipt Section - Clean image handling
      if (submittedReceiptFile) {
        doc.setFillColor(248, 249, 250);
        doc.roundedRect(margin, yPosition, contentWidth, 70, 5, 5, 'F');
        doc.roundedRect(margin, yPosition, contentWidth, 70, 5, 5, 'S');
        
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(255, 152, 0);
        doc.text('PAYMENT RECEIPT', margin + 10, yPosition + 12);
        
        // Add receipt image with proper sizing
        if (submittedReceiptFile instanceof File) {
          try {
            const reader = new FileReader();
            await new Promise((resolve, reject) => {
              reader.onload = (e) => {
                try {
                  const imgData = e.target.result;
                  
                  // Calculate proper image dimensions
                  const maxWidth = contentWidth - 20;
                  const maxHeight = 45;
                  
                  let imageFormat = 'JPEG';
                  if (submittedReceiptFile.type.includes('png')) imageFormat = 'PNG';
                  else if (submittedReceiptFile.type.includes('gif')) imageFormat = 'GIF';
                  else if (submittedReceiptFile.type.includes('webp')) imageFormat = 'WEBP';
                  
                  // Add clean border around image
                  doc.setDrawColor(200, 200, 200);
                  doc.setLineWidth(1);
                  doc.rect(margin + 10, yPosition + 18, maxWidth, maxHeight, 'S');
                  
                  // Add image with proper fit
                  doc.addImage(imgData, imageFormat, margin + 10, yPosition + 18, maxWidth, maxHeight);
                  
                  resolve();
                } catch (error) {
                  console.error('Error adding image:', error);
                  doc.setFontSize(10);
                  doc.setTextColor(108, 117, 125);
                  doc.text('Payment receipt attached', margin + 15, yPosition + 35);
                  resolve();
                }
              };
              reader.onerror = reject;
              reader.readAsDataURL(submittedReceiptFile);
            });
          } catch (error) {
            console.error('Error processing payment receipt:', error);
            doc.setFontSize(10);
            doc.setTextColor(108, 117, 125);
            doc.text('Payment receipt attached', margin + 15, yPosition + 35);
          }
        }
        
        yPosition += 85;
      }
      
      // Thank you section - Clean and professional
      doc.setFontSize(12);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(255, 152, 0);
      doc.text('Thank you for your generous contribution!', pageWidth / 2, yPosition + 10, { align: 'center' });
      doc.text('Your donation helps us provide care and shelter to pets in need.', pageWidth / 2, yPosition + 18, { align: 'center' });
      
      yPosition += 35;
      
      // Professional Footer
      const footerY = pageHeight - 40;
      
      // Footer background
      doc.setFillColor(33, 37, 41);
      doc.rect(0, footerY, pageWidth, 40, 'F');
      
      // Footer border
      doc.setDrawColor(255, 193, 7);
      doc.setLineWidth(2);
      doc.line(0, footerY, pageWidth, footerY);
      
      // Footer content
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(255, 255, 255);
      doc.text('CITY PET CARE CENTER', pageWidth / 2, footerY + 8, { align: 'center' });
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text('123 Pet Care Street, Colombo, Sri Lanka', pageWidth / 2, footerY + 15, { align: 'center' });
      doc.text('Email: info@citypetcare.com | Phone: +94 11 234 5678', pageWidth / 2, footerY + 22, { align: 'center' });
      doc.text('This is an automated receipt. No signature required.', pageWidth / 2, footerY + 29, { align: 'center' });
      
      // Generate filename with current date
      const dateStr = submissionDateObj.toISOString().split('T')[0];
      const filename = `donation-receipt-${dateStr}-${donationResult.id || 'new'}.pdf`;
      
      // Save the PDF
      doc.save(filename);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF. Please try again.');
    }
  };
//handle donation function
  const handleDonation = async (e) => {
    e.preventDefault();
    
    if (status !== "authenticated") {
      router.push("/login?redirect=/donate");
      return;
    }

    // Check if user is banned
    if (userBanStatus === 'Banned') {
      setError('You are banned from making donations. Please contact support if you believe this is an error.');
      return;
    }

    // Validate email
    const emailValidation = validateEmail(email);
    if (!emailValidation.isValid) {
      setError(emailValidation.message);
      return;
    }

    // Validate phone if provided
    if (phone) {
      const phoneValidation = validatePhone(phone);
      if (!phoneValidation.isValid) {
        setError(`Phone: ${phoneValidation.message}`);
        return;
      }
    }

    setIsProcessing(true);
    setError("");

    try {
      // Create FormData for file upload
      const formData = new FormData();
      
      // Add basic donation data
      formData.append('firstName', firstName);
      formData.append('lastName', lastName);
      formData.append('email', email);
      formData.append('category', donationCategory);
      
      if (phone) formData.append('phone', phone);

      // Add category-specific data
      if (donationCategory === 'cash') {
        formData.append('donationType', donationType);
        formData.append('amount', effectiveAmount.toString());
        formData.append('currency', 'LKR');
      } else {
        // Filter out empty items and format them properly
        const validItems = nonCashItems
          .filter(item => item.trim())
          .map(item => ({ name: item.trim() }));
        
        formData.append('items', JSON.stringify(validItems));
        if (nonCashDescription) formData.append('description', nonCashDescription);
        formData.append('deliveryMethod', deliveryMethod);
      }

      // Add file (single receipt)
      if (receiptFile) {
        formData.append('files', receiptFile);
      }

      // Submit to API
      const response = await fetch('/api/donations', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

             if (result.success) {
         setDonationResult(result.data);
         
         // Store the submitted donation data before clearing form
         setSubmittedDonationData({
           firstName,
           lastName,
           email,
           phone,
           donationType,
           donationCategory,
           amount: effectiveAmount,
           receiptFile: receiptFile, // Store the actual File object
           submissionDate: new Date().toISOString(),
           nonCashItems: donationCategory === 'non-cash' ? [...nonCashItems] : null,
           nonCashDescription: donationCategory === 'non-cash' ? nonCashDescription : null
         });
         
         setShowConfirmation(true);
         
         // Refresh donation status
         fetchUserDonationStatus();
         
         // Clear form (but keep receiptFile reference for PDF generation)
         setFirstName("");
         setLastName("");
         setEmail("");
         setPhone("");
         setCustomAmount("");
         setDonationAmount(0);
         setNonCashItems([""]);
         setNonCashDescription("");
         // Don't clear receiptFile immediately to allow PDF generation
         // It will be cleared when user starts a new donation
       } else {
         setError(result.error || 'Failed to submit donation');
       }
    } catch (error) {
      console.error('Donation submission error:', error);
      setError('Failed to submit donation. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  }

  //to filter donations based on search term
  const filteredDonations = donations.filter(donation =>
    (donation.firstName && donation.firstName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (donation.lastName && donation.lastName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (donation.email && donation.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (donation.items && donation.items.some(item => 
      item && item.name && item.name.toLowerCase().includes(searchTerm.toLowerCase())
    ))
  )

  const sidebarItems = [
    { name: "Dashboard", href: "/admin/dashboard", icon: BarChart3 },
    { name: "Pet Management", href: "/admin/pets", icon: Heart },
    { name: "Appointments", href: "/admin/appointments", icon: Calendar },
    { name: "Records", href: "/admin/records", icon: Activity },
    { name: "Donations", href: "/admin/donations", icon: DollarSign, active: true },
    { name: "Users & Staff", href: "/admin/users", icon: Users },
    { name: "Settings", href: "/admin/settings", icon: Settings },
  ]

  // Loading screen component
  if (isPageLoading) {
  return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-amber-100 flex items-center justify-center">
        <div className="text-center">
          <div className="relative mb-8">
            <div className="donation-loading-spinner rounded-full h-20 w-20 border-4 border-yellow-200 border-t-yellow-500 mx-auto"></div>
            <Heart className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-8 w-8 text-yellow-600 donation-loading-heart" />
          </div>
          <h2 className="text-2xl font-bold text-yellow-800 mb-2 font-['Poppins']">Loading Donation Page</h2>
          <p className="text-yellow-700 font-['Roboto']">Preparing your donation experience...</p>
        </div>
      </div>
    );
  }

  // Loading screen component
  if (isPageLoading) {
  return (

      <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-amber-100 flex items-center justify-center">
        <div className="text-center">
          <div className="relative mb-8">
            <div className="donation-loading-spinner rounded-full h-20 w-20 border-4 border-yellow-200 border-t-yellow-500 mx-auto"></div>
            <Heart className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-8 w-8 text-yellow-600 donation-loading-heart" />
          </div>
          <h2 className="text-2xl font-bold text-yellow-800 mb-2 font-['Poppins']">Loading Donation Page</h2>
          <p className="text-yellow-700 font-['Roboto']">Preparing your donation experience...</p>
        </div>
      </div>
    );
  }

  return (

    <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-amber-50 relative overflow-hidden">
      
      {/* Falling Icons from Navbar */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-10">
        {fallingIcons.map((icon) => {
          const IconComponent = icon.component;
          return (
            <div
              key={icon.id}
              className={`absolute ${icon.color} ${icon.size} animate-fall-down`}
              style={{
                left: `${icon.x}%`,
                animationDelay: `${icon.delay}s`,
                animationDuration: `${icon.duration}s`,
                opacity: icon.opacity,
                filter: 'drop-shadow(0 0 8px rgba(255, 193, 7, 0.3))',
              }}
            >
              <IconComponent className="w-full h-full" />
              {/* Sparkle effect */}
              <div className="absolute inset-0 animate-twinkle">
                <Star className="w-1 h-1 text-yellow-200 absolute top-0 left-0" />
              </div>
            </div>
          );
        })}
        
        {/* Additional floating sparkles */}
        <div className="absolute top-10 left-10 animate-twinkle">
          <Star className="h-2 w-2 text-yellow-300 opacity-60" />
        </div>
        <div className="absolute top-20 right-20 animate-twinkle" style={{animationDelay: '1s'}}>
          <Star className="h-1 w-1 text-yellow-400 opacity-50" />
        </div>
        <div className="absolute top-32 left-1/4 animate-twinkle" style={{animationDelay: '2s'}}>
          <Star className="h-1.5 w-1.5 text-yellow-200 opacity-70" />
        </div>
        <div className="absolute top-40 right-1/3 animate-twinkle" style={{animationDelay: '0.5s'}}>
          <Star className="h-1 w-1 text-yellow-300 opacity-60" />
        </div>
      </div>

      {/* Hero Section - Fully Responsive */}
      <section className="relative py-12 sm:py-16 md:py-20 lg:py-24 bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-600 text-white overflow-hidden">
        {/* Background Images with Yellow Tint - Rotating */}
        <div className="absolute inset-0">
          {heroImages.map((imageSrc, index) => (
          <Image
              key={imageSrc}
              src={imageSrc}
              alt={`Donation Hero ${index + 1}`}
              fill
              className={`object-cover transition-opacity duration-1000 ${
                index === currentImageIndex ? 'opacity-100' : 'opacity-0'
              }`}
              priority={index === 0}
              quality={90}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 100vw, 100vw"
              style={{
                filter: 'sepia(0.2) hue-rotate(15deg) saturate(1.1)',
              }}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-r from-yellow-600/70 via-amber-600/60 to-yellow-600/70"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/20"></div>
        </div>
        
        {/* Decorative donation icons - Responsive positioning */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {/* Floating donation icons - Hidden on mobile, visible on larger screens */}
          <div className="hidden sm:block absolute top-20 left-10 animate-float-up-down">
            <DollarSign className="h-8 w-8 text-yellow-200 opacity-60" />
          </div>
          <div className="hidden md:block absolute top-32 right-16 animate-gentle-sway" style={{animationDelay: '0.5s'}}>
            <Coins className="h-6 w-6 text-yellow-300 opacity-50" />
          </div>
          <div className="hidden lg:block absolute top-40 left-1/4 animate-float-up-down" style={{animationDelay: '1s'}}>
            <HandHeart className="h-7 w-7 text-yellow-100 opacity-70" />
          </div>
          <div className="hidden md:block absolute top-24 right-1/3 animate-gentle-sway" style={{animationDelay: '1.5s'}}>
            <Gift className="h-5 w-5 text-yellow-200 opacity-60" />
          </div>
          
          {/* Pet footprints - Responsive sizing */}
          <div className="absolute bottom-16 sm:bottom-20 left-8 sm:left-20 animate-paw-walk">
            <PawPrint className="h-4 w-4 sm:h-6 sm:w-6 text-yellow-200 opacity-40" />
          </div>
          <div className="hidden sm:block absolute bottom-32 left-32 animate-paw-walk" style={{animationDelay: '0.3s'}}>
            <PawPrint className="h-4 w-4 text-yellow-300 opacity-30" />
          </div>
          <div className="hidden md:block absolute bottom-24 left-44 animate-paw-walk" style={{animationDelay: '0.6s'}}>
            <PawPrint className="h-5 w-5 text-yellow-100 opacity-35" />
          </div>
          
          <div className="absolute bottom-20 sm:bottom-28 right-8 sm:right-24 animate-paw-walk" style={{animationDelay: '0.9s'}}>
            <PawPrint className="h-5 w-5 sm:h-7 sm:w-7 text-yellow-200 opacity-45" />
          </div>
          <div className="hidden sm:block absolute bottom-36 right-40 animate-paw-walk" style={{animationDelay: '1.2s'}}>
            <PawPrint className="h-4 w-4 text-yellow-300 opacity-30" />
          </div>
          <div className="hidden lg:block absolute bottom-20 right-56 animate-paw-walk" style={{animationDelay: '1.5s'}}>
            <PawPrint className="h-5 w-5 text-yellow-100 opacity-40" />
          </div>
          
          {/* Additional decorative elements - Responsive */}
          <div className="absolute top-12 sm:top-16 left-1/2 animate-twinkle">
            <Star className="h-3 w-3 sm:h-4 sm:w-4 text-yellow-200 opacity-50" />
          </div>
          <div className="hidden sm:block absolute top-28 left-1/3 animate-twinkle" style={{animationDelay: '0.7s'}}>
            <Star className="h-3 w-3 text-yellow-300 opacity-40" />
          </div>
          <div className="hidden md:block absolute top-36 right-1/4 animate-twinkle" style={{animationDelay: '1.4s'}}>
            <Star className="h-5 w-5 text-yellow-100 opacity-60" />
          </div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 text-center">
          <div className="animate-fade-in-up">
            <Heart className="h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 text-yellow-100 mx-auto mb-4 sm:mb-6 donation-loading-heart" />
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold mb-4 sm:mb-6 font-['Poppins'] text-white drop-shadow-lg leading-tight">
              Make a Difference
            </h1>
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl max-w-3xl mx-auto font-['Roboto'] text-yellow-100 drop-shadow-md px-2 sm:px-0">
            Your donation helps us provide medical care, shelter, and love to pets in need
          </p>
        </div>
        </div>

      </section>

      {/* Horizontal Top Donators Section - Fully Responsive */}
      {topDonators.length > 0 && (
        <section className="bg-gradient-to-r from-yellow-100 to-amber-100 py-3 sm:py-4 md:py-6 lg:py-8 border-t-2 sm:border-t-4 border-yellow-400">
          <div className="max-w-7xl mx-auto px-2 sm:px-3 md:px-4 lg:px-8">
            <div className="text-center mb-3 sm:mb-4 md:mb-6">
              <h2 className="text-base sm:text-lg md:text-xl lg:text-2xl font-bold text-gray-800 font-['Poppins'] mb-1 sm:mb-2">
                🏆 Top Donators
              </h2>
              <p className="text-xs sm:text-sm md:text-base text-gray-600 font-['Roboto']">
                Thank you to our generous supporters!
              </p>
            </div>
            
            <div className="bg-white/80 backdrop-blur-sm rounded-lg sm:rounded-xl md:rounded-2xl p-2 sm:p-3 md:p-4 lg:p-6 shadow-lg border border-black sm:border-2 relative overflow-hidden">
              {/* Decorative Elements - Responsive */}
              <div className="absolute top-1 left-1 sm:top-2 sm:left-2 animate-float-up-down">
                <PawPrint className="h-3 w-3 sm:h-4 sm:w-4 text-yellow-400/60" />
              </div>
              <div className="absolute top-2 right-2 sm:top-3 sm:right-3 animate-gentle-sway" style={{animationDelay: '0.5s'}}>
                <DollarSign className="h-2 w-2 sm:h-3 sm:w-3 text-green-500/60" />
              </div>
              <div className="absolute bottom-1 left-2 sm:bottom-2 sm:left-4 animate-float-up-down" style={{animationDelay: '1s'}}>
                <Heart className="h-2 w-2 sm:h-3 sm:w-3 text-red-400/60" />
              </div>
              <div className="absolute bottom-2 right-1 sm:bottom-3 sm:right-2 animate-gentle-sway" style={{animationDelay: '1.5s'}}>
                <PawPrint className="h-2 w-2 sm:h-3 sm:w-3 text-amber-400/60" />
              </div>
              
              <div className="flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-3 md:space-y-0 sm:space-x-3 md:space-x-4 lg:space-x-6">
                {/* Medal Icon */}
                <div className="flex-shrink-0 order-1 sm:order-1 relative">
                  {currentDonatorIndex === 0 && <span className="text-xl sm:text-2xl md:text-3xl lg:text-4xl">🥇</span>}
                  {currentDonatorIndex === 1 && <span className="text-xl sm:text-2xl md:text-3xl lg:text-4xl">🥈</span>}
                  {currentDonatorIndex === 2 && <span className="text-xl sm:text-2xl md:text-3xl lg:text-4xl">🥉</span>}
                  {currentDonatorIndex > 2 && <span className="text-lg sm:text-xl md:text-2xl lg:text-3xl">⭐</span>}
                  
                  {/* Small donation icon next to medal */}
                  <div className="absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1">
                    <Coins className="h-2 w-2 sm:h-3 sm:w-3 text-yellow-600" />
                  </div>
                </div>
                
                {/* Donator Info */}
                <div className="text-center order-2 sm:order-2 flex-1 min-w-0 px-1 sm:px-2 relative">
                  {/* Small decorative icons around the text */}
                  <div className="absolute -left-0.5 top-0.5 sm:-left-1 sm:top-1 animate-twinkle">
                    <Star className="h-1.5 w-1.5 sm:h-2 sm:w-2 text-yellow-400/70" />
                  </div>
                  <div className="absolute -right-0.5 top-1 sm:-right-1 sm:top-2 animate-twinkle" style={{animationDelay: '0.8s'}}>
                    <Star className="h-1.5 w-1.5 sm:h-2 sm:w-2 text-amber-400/70" />
                  </div>
                  
                  <div className="relative h-6 sm:h-8 md:h-10 lg:h-12 flex items-center justify-center">
                    {topDonators.map((donator, index) => (
                      <div
                        key={index}
                        className={`absolute inset-0 transition-all duration-700 ease-in-out ${
                          index === currentDonatorIndex 
                            ? 'opacity-100 transform translate-x-0' 
                            : 'opacity-0 transform translate-x-2 sm:translate-x-4 md:translate-x-8'
                        }`}
                      >
                        <div className="text-center">
                          <p className="text-gray-800 font-bold font-['Poppins'] text-xs sm:text-sm md:text-base lg:text-lg truncate px-1">
                            {donator.firstName} {donator.lastName}
                          </p>
                          <p className="text-yellow-600 text-xs sm:text-sm font-['Roboto'] font-semibold flex items-center justify-center gap-0.5 sm:gap-1">
                            <DollarSign className="h-2 w-2 sm:h-3 sm:w-3" />
                            LKR {donator.totalAmount?.toLocaleString() || 'N/A'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* Small paw print at bottom */}
                  <div className="absolute -bottom-0.5 left-1/2 transform -translate-x-1/2 animate-paw-walk">
                    <PawPrint className="h-1.5 w-1.5 sm:h-2 sm:w-2 text-yellow-500/60" />
                  </div>
                </div>
                
                {/* Progress Indicators */}
                <div className="flex-shrink-0 text-center order-3 sm:order-3 relative">
                  {/* Small donation icon above progress */}
                  <div className="absolute -top-1 sm:-top-2 left-1/2 transform -translate-x-1/2 animate-gentle-sway">
                    <Gift className="h-2 w-2 sm:h-3 sm:w-3 text-green-500/70" />
                  </div>
                  
                  <div className="text-xs text-gray-500 font-['Roboto'] mb-1 sm:mb-2">
                    #{currentDonatorIndex + 1} of {topDonators.length}
                  </div>
                  <div className="flex justify-center space-x-0.5 sm:space-x-1 relative">
                    {topDonators.slice(0, 5).map((_, index) => (
                      <div
                        key={index}
                        className={`w-1 h-1 sm:w-1.5 sm:h-1.5 md:w-2 md:h-2 rounded-full transition-all duration-300 relative ${
                          index === currentDonatorIndex 
                            ? 'bg-yellow-500 scale-125' 
                            : 'bg-gray-300'
                        }`}
                      >
                        {/* Small paw print on active indicator */}
                        {index === currentDonatorIndex && (
                          <div className="absolute -top-0.5 left-1/2 transform -translate-x-1/2">
                            <PawPrint className="h-0.5 w-0.5 sm:h-1 sm:w-1 text-yellow-600" />
                          </div>
                        )}
                      </div>
                    ))}
                    {topDonators.length > 5 && (
                      <div className="text-gray-400 text-xs ml-0.5 sm:ml-1">
                        +{topDonators.length - 5}
                      </div>
                    )}
                  </div>
                  
                  {/* Small heart icon below progress */}
                  <div className="absolute -bottom-1 sm:-bottom-2 left-1/2 transform -translate-x-1/2 animate-float-up-down" style={{animationDelay: '1.2s'}}>
                    <Heart className="h-1.5 w-1.5 sm:h-2 sm:w-2 text-red-400/70" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Donation Form */}
          <div className="bg-white p-8 rounded-3xl shadow-2xl border border-yellow-100 donation-card-hover">
            <div className="flex items-center mb-6">
              <Heart className="h-8 w-8 text-yellow-500 mr-3" />
              <h2 className="text-3xl font-bold text-gray-800 mb-0 font-['Poppins']">Make a Donation</h2>
            </div>

            {/* Ban Status Check */}
            {userBanStatus === 'Banned' && (
              <div className="mb-8 p-6 bg-red-50 border border-red-200 rounded-xl">
                <div className="flex items-center mb-4">
                  <div className="p-2 bg-red-100 rounded-full mr-3">
                    <Heart className="h-6 w-6 text-red-600" />
                  </div>
                  <h3 className="text-xl font-bold text-red-800 font-['Poppins']">Donation Access Restricted</h3>
                </div>
                <p className="text-red-700 font-['Roboto'] mb-4">
                  You are currently banned from making donations. If you believe this is an error, please contact our support team.
                </p>
                <div className="flex items-center text-sm text-red-600 font-['Roboto']">
                  <span className="mr-2">Status:</span>
                  <span className="px-2 py-1 bg-red-100 rounded-full font-semibold">Banned</span>
                </div>
              </div>
            )}

            {/* Donation Form - Show for all users, but handle ban status in submission */}
              <>
                {/* Donation Category Selection */}
                <div className="mb-8">
              <label className="block text-sm font-semibold text-[#1C1C1C] mb-3 font-['Poppins']">
                Choose Donation Type
              </label>
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => {
                    setDonationCategory("cash");
                    // Clear confirmation state when starting new donation
                    if (showConfirmation) {
                      setShowConfirmation(false);
                      setReceiptFile(null);
                      setSubmittedDonationData(null);
                      setDonationResult(null);
                    }
                  }}
                  className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 ${
                    donationCategory === "cash"
                      ? "bg-gradient-to-r from-yellow-500 to-amber-500 text-white shadow-lg"
                      : "bg-gray-100 text-gray-600 hover:bg-yellow-50 hover:text-yellow-700 border border-gray-200"
                  }`}
                >
                  Cash Donation
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDonationCategory("non-cash");
                    // Clear confirmation state when starting new donation
                    if (showConfirmation) {
                      setShowConfirmation(false);
                      setReceiptFile(null);
                      setSubmittedDonationData(null);
                      setDonationResult(null);
                    }
                  }}
                  className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 ${
                    donationCategory === "non-cash"
                      ? "bg-gradient-to-r from-yellow-500 to-amber-500 text-white shadow-lg"
                      : "bg-gray-100 text-gray-600 hover:bg-yellow-50 hover:text-yellow-700 border border-gray-200"
                  }`}
                >
                  <Gift className="inline-block mr-2 h-4 w-4" />
                  Non-Cash Donation
                </button>
              </div>
            </div>

            {/* Error Display */}
            {error && (
              <div className="mb-6 p-4 bg-red-100 rounded-xl">
                <p className="text-red-800 font-['Roboto']">{error}</p>
              </div>
            )}

            {/* Cash Donation Form */}
            {donationCategory === "cash" && (
              <form onSubmit={handleDonation} className="space-y-6">
                <h3 className="text-xl font-bold text-[#1C1C1C] font-['Poppins'] mb-4">Cash Donation Details</h3>
                
                {/* Donation Type */}
                <div>
                  <label className="block text-sm font-semibold text-[#1C1C1C] mb-3 font-['Poppins']">
                    Donation Type
                  </label>
                  <div className="flex space-x-4">
                    <button
                      type="button"
                      onClick={() => setDonationType("one-time")}
                      className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 ${
                        donationType === "one-time"
                          ? "bg-gradient-to-r from-yellow-400 to-yellow-500 text-white shadow-lg"
                          : "bg-gray-100 text-gray-600 hover:bg-yellow-50 hover:text-yellow-700 border border-gray-200"
                      }`}
                    >
                      One-time
                    </button>
                    <button
                      type="button"
                      onClick={() => setDonationType("monthly")}
                      className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 ${
                        donationType === "monthly"
                          ? "bg-gradient-to-r from-yellow-400 to-yellow-500 text-white shadow-lg"
                          : "bg-gray-100 text-gray-600 hover:bg-yellow-50 hover:text-yellow-700 border border-gray-200"
                      }`}
                    >
                      Monthly
                    </button>
                  </div>
                </div>

                {/* Amount Selection */}
                <div>
                  <label className="block text-sm font-semibold text-[#1C1C1C] mb-3 font-['Poppins']">
                    Donation Amount
                  </label>
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    {predefinedAmounts.map((amount) => (
                      <button
                        key={amount}
                        type="button"
                        onClick={() => {
                          setDonationAmount(amount)
                          setCustomAmount("")
                        }}
                        className={`py-3 px-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 ${
                          donationAmount === amount && !customAmount
                            ? "bg-gradient-to-r from-yellow-500 to-amber-500 text-white shadow-lg"
                            : "bg-gray-100 text-gray-600 hover:bg-yellow-50 hover:text-yellow-700 border border-gray-200"
                        }`}
                      >
                        LKR {amount}
                      </button>
                    ))}
                  </div>

                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#666666]">LKR</span>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      placeholder="Custom amount"
                      value={customAmount}
                      onChange={(e) => {
                        const value = e.target.value;
                        // Only allow positive numbers
                        if (value === '' || (parseFloat(value) >= 0 && !isNaN(parseFloat(value)))) {
                          setCustomAmount(value);
                          setDonationAmount(0);
                        }
                      }}
                      className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400 focus:ring-opacity-20 font-['Roboto'] bg-white hover:bg-yellow-50 donation-input-focus"
                    />
                  </div>
                </div>

                {/* Donor Information */}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">First Name</label>
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-200 rounded-lg sm:rounded-xl focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400 focus:ring-opacity-20 font-['Roboto'] bg-white hover:bg-yellow-50 donation-input-focus text-sm sm:text-base"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">Last Name</label>
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-200 rounded-lg sm:rounded-xl focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400 focus:ring-opacity-20 font-['Roboto'] bg-white hover:bg-yellow-50 donation-input-focus text-sm sm:text-base"
                    />
                  </div>
                </div>

                <div className="mt-6">
                  <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (e.target.value) {
                        const validation = validateEmail(e.target.value);
                        setEmailError(validation.isValid ? '' : validation.message);
                      } else {
                        setEmailError('');
                      }
                    }}
                    onBlur={(e) => {
                      if (e.target.value) {
                        const validation = validateEmail(e.target.value);
                        setEmailError(validation.isValid ? '' : validation.message);
                      }
                    }}
                    className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 transition-all font-['Roboto'] text-sm sm:text-base ${
                      emailError ? 'border-red-300 focus:border-red-500 focus:ring-red-400' : 'border-[#E5E5E5] focus:border-[#6D9886] focus:ring-[#6D9886] focus:ring-opacity-20'
                    }`}
                  />
                  {emailError && (
                    <p className="mt-1 text-xs text-red-600 flex items-center">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      {emailError}
                    </p>
                  )}
                  {!emailError && email && (
                    <p className="mt-1 text-xs text-green-600">✓ Valid email format</p>
                  )}
                </div>

                {/* Payment Method */}
                <div className="mt-6">
                  <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 sm:mb-3 font-['Poppins']">
                    Payment Method
                  </label>
                  <div className="space-y-2 sm:space-y-3">
                    <div className="p-3 sm:p-4 border border-[#E5E5E5] rounded-lg sm:rounded-xl">
                      <p className="font-bold text-[#1C1C1C] text-sm sm:text-base">Bank Transfer</p>
                      <p className="text-[#666666] text-xs sm:text-sm">Bank: Bank of Ceylon</p>
                      <p className="text-[#666666] text-xs sm:text-sm">Branch: Colombo</p>
                      <p className="text-[#666666] text-xs sm:text-sm">Account Number: 123456789</p>
                      <p className="text-[#666666] text-xs sm:text-sm">Account Name: City Pet Animal Hospital</p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-[#1C1C1C] mb-1 sm:mb-2 font-['Poppins']">Upload Payment Slip</label>
                      <button
                        type="button"
                        onClick={handleAddReceipt}
                        className="bg-gradient-to-r from-yellow-500 to-amber-500 text-white py-2 sm:py-3 px-3 sm:px-4 rounded-lg sm:rounded-xl hover:from-yellow-600 hover:to-amber-600 transition-all duration-300 transform hover:scale-105 shadow-lg text-sm sm:text-base"
                      >
                        {receiptFile ? "Replace Receipt" : "Upload Receipt"}
                      </button>
                      <input
                        type="file"
                        ref={fileInputRef}
                        style={{ display: "none" }}
                        onChange={handleFileChange}
                        accept="image/*"
                      />
                      {receiptFile ? (
                        <div className="mt-4 space-y-2">
                          <h4 className="font-semibold">Receipt Uploaded:</h4>
                          <div className="flex justify-between items-center p-3 bg-green-50 border border-green-200 rounded-xl">
                            <div className="flex items-center space-x-2">
                              <span className="text-green-600">📷</span>
                              <span className="text-green-800 font-medium">{receiptFile.name}</span>
                              <span className="text-green-600 text-sm">({(receiptFile.size / 1024).toFixed(1)} KB)</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setReceiptFile(null)}
                              className="text-red-600 hover:text-red-800 px-2 py-1 rounded hover:bg-red-50 transition-colors"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-xl">
                          <p className="text-yellow-800 text-sm font-['Roboto']">
                            ⚠️ Please upload a payment receipt image to proceed with the donation.
                          </p>
                          <p className="text-yellow-700 text-xs mt-1 font-['Roboto']">
                            Accepted formats: JPEG, PNG, GIF, WEBP (Max size: 5MB)
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Cash Donation Summary */}
                <div className="bg-gradient-to-r from-yellow-50 to-amber-50 p-4 sm:p-6 rounded-lg sm:rounded-xl border border-yellow-200">
                  <h3 className="font-bold text-gray-800 mb-3 sm:mb-4 font-['Poppins'] flex items-center text-sm sm:text-base">
                    <DollarSign className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-600 mr-1 sm:mr-2" />
                    Donation Summary
                  </h3>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[#666666] font-['Roboto'] text-xs sm:text-sm">
                      {donationType === "monthly" ? "Monthly" : "One-time"} Donation:
                    </span>
                    <span className="font-bold text-[#1C1C1C] font-['Poppins'] text-xs sm:text-sm">
                      LKR {effectiveAmount > 0 ? effectiveAmount.toLocaleString() : '0'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm sm:text-lg font-bold text-yellow-600 pt-2 border-t border-yellow-300">
                    <span className="font-['Poppins']">Total:</span>
                    <span className="font-['Poppins']">
                      LKR {effectiveAmount > 0 ? effectiveAmount.toLocaleString() : '0'}
                    </span>
                  </div>
                </div>

                 <button
                   type="submit"
                   disabled={isProcessing || effectiveAmount <= 0 || !receiptFile || userBanStatus === 'Banned'}
                   className={`w-full donation-button-primary text-white py-3 sm:py-4 rounded-lg sm:rounded-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center shadow-lg text-sm sm:text-base ${
                     userBanStatus === 'Banned' ? 'bg-gray-400 cursor-not-allowed' : ''
                   }`}
                 >
                  {isProcessing ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Processing Cash Donation...
                    </>
                  ) : userBanStatus === 'Banned' ? (
                    "Donation Restricted"
                  ) : (
                    "Donate Cash"
                  )}
                </button>

                {showConfirmation && (
                  <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-green-100 rounded-lg sm:rounded-xl">
                    <p className="text-green-800 font-['Roboto'] mb-2 sm:mb-3 text-sm sm:text-base">✅ Your payment will be verified by our team.</p>
                    <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
                      <button
                        onClick={downloadPDF}
                        className="bg-gradient-to-r from-yellow-500 to-amber-500 text-white py-2 px-3 sm:px-4 rounded-lg sm:rounded-xl font-semibold hover:from-yellow-600 hover:to-amber-600 transition-all duration-300 transform hover:scale-105 flex items-center justify-center shadow-lg text-sm sm:text-base"
                      >
                        <svg className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        Download Receipt
                      </button>
                      <button
                        onClick={() => {
                          setShowConfirmation(false);
                          setReceiptFile(null);
                          setSubmittedDonationData(null);
                          setDonationResult(null);
                          setFirstName("");
                          setLastName("");
                          setEmail("");
                          setPhone("");
                          setCustomAmount("");
                          setDonationAmount(0);
                        }}
                        className="bg-gray-500 text-white py-2 px-3 sm:px-4 rounded-lg sm:rounded-xl font-semibold hover:bg-gray-600 transition-all flex items-center justify-center text-sm sm:text-base"
                      >
                        Make Another Donation
                      </button>
                    </div>
                  </div>
                )}
              </form>
            )}

            {/* Non-Cash Donation Form */}
            {donationCategory === "non-cash" && (
              <form onSubmit={handleDonation} className="space-y-4 sm:space-y-6">
                <h3 className="text-lg sm:text-xl font-bold text-[#1C1C1C] font-['Poppins'] mb-3 sm:mb-4">Non-Cash Donation Details</h3>
                
                {/* Non-Cash Donation Items */}
                <div>
                  <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 sm:mb-3 font-['Poppins']">
                    What would you like to donate?
                  </label>
                  <div className="space-y-2 sm:space-y-3">
                    {nonCashItems.map((item, index) => (
                      <div key={index} className="flex items-center space-x-1 sm:space-x-2">
                        <input
                          type="text"
                          placeholder={`Item ${index + 1} (e.g., Pet food, Blankets, Toys)`}
                          value={item}
                          onChange={(e) => {
                            const newItems = [...nonCashItems]
                            newItems[index] = e.target.value
                            setNonCashItems(newItems)
                          }}
                          className="flex-1 px-3 sm:px-4 py-2 sm:py-3 border border-[#E5E5E5] rounded-lg sm:rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20 transition-all font-['Roboto'] text-sm sm:text-base"
                        />
                        {nonCashItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const newItems = nonCashItems.filter((_, i) => i !== index)
                              setNonCashItems(newItems)
                            }}
                            className="px-2 sm:px-3 py-2 sm:py-3 bg-red-100 text-red-600 rounded-lg sm:rounded-xl hover:bg-red-200 transition-all text-sm sm:text-base"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                    
                    <button
                      type="button"
                      onClick={() => setNonCashItems([...nonCashItems, ""])}
                      className="w-full py-2 sm:py-3 px-3 sm:px-4 border-2 border-dashed border-[#6D9886] text-[#6D9886] rounded-lg sm:rounded-xl hover:bg-[#6D9886] hover:bg-opacity-10 transition-all font-semibold text-sm sm:text-base"
                    >
                      + Add Another Item
                    </button>
                  </div>

                  <div className="mt-4">
                    <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                      Additional Details (Optional)
                    </label>
                    <textarea
                      placeholder="Please describe your donation items, quantities, condition, etc."
                      value={nonCashDescription}
                      onChange={(e) => setNonCashDescription(e.target.value)}
                      rows={4}
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-[#E5E5E5] rounded-lg sm:rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20 transition-all font-['Roboto'] text-sm sm:text-base resize-none"
                    />
                  </div>
                </div>

                {/* Donor Information */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">First Name</label>
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-200 rounded-lg sm:rounded-xl focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400 focus:ring-opacity-20 font-['Roboto'] bg-white hover:bg-yellow-50 donation-input-focus text-sm sm:text-base"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">Last Name</label>
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-200 rounded-lg sm:rounded-xl focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400 focus:ring-opacity-20 font-['Roboto'] bg-white hover:bg-yellow-50 donation-input-focus text-sm sm:text-base"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (e.target.value) {
                        const validation = validateEmail(e.target.value);
                        setEmailError(validation.isValid ? '' : validation.message);
                      } else {
                        setEmailError('');
                      }
                    }}
                    onBlur={(e) => {
                      if (e.target.value) {
                        const validation = validateEmail(e.target.value);
                        setEmailError(validation.isValid ? '' : validation.message);
                      }
                    }}
                    className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 transition-all font-['Roboto'] text-sm sm:text-base ${
                      emailError ? 'border-red-300 focus:border-red-500 focus:ring-red-400' : 'border-[#E5E5E5] focus:border-[#6D9886] focus:ring-[#6D9886] focus:ring-opacity-20'
                    }`}
                  />
                  {emailError && (
                    <p className="mt-1 text-xs text-red-600 flex items-center">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      {emailError}
                    </p>
                  )}
                  {!emailError && email && (
                    <p className="mt-1 text-xs text-green-600">✓ Valid email format</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+94771234567 (9 digits after +94)"
                    value={phone}
                    onChange={(e) => {
                      const sanitized = sanitizePhoneInput(e.target.value);
                      setPhone(sanitized);
                      if (sanitized) {
                        const validation = validatePhone(sanitized);
                        setPhoneError(validation.isValid ? '' : validation.message);
                      } else {
                        setPhoneError('');
                      }
                    }}
                    onBlur={(e) => {
                      if (e.target.value) {
                        const validation = validatePhone(e.target.value);
                        setPhoneError(validation.isValid ? '' : validation.message);
                      }
                    }}
                    maxLength={12}
                    className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 transition-all font-['Roboto'] text-sm sm:text-base ${
                      phoneError ? 'border-red-300 focus:border-red-500 focus:ring-red-400' : 'border-[#E5E5E5] focus:border-[#6D9886] focus:ring-[#6D9886] focus:ring-opacity-20'
                    }`}
                  />
                  {phoneError && (
                    <p className="mt-1 text-xs text-red-600 flex items-center">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      {phoneError}
                    </p>
                  )}
                  {!phoneError && phone && phone.length === 12 && (
                    <p className="mt-1 text-xs text-green-600">✓ Valid Sri Lankan phone number</p>
                  )}
                  {(!phone || phone.length < 12) && !phoneError && (
                    <p className="mt-1 text-xs text-gray-500">
                      Required format: +94 followed by 9 digits (e.g., +94771234567)
                    </p>
                  )}
                </div>

                {/* Delivery/Pickup Information */}
                <div>
                  <label className="block text-sm font-semibold text-[#1C1C1C] mb-3 font-['Poppins']">
                    How would you like to deliver your donation?
                  </label>
                  <div className="space-y-3">
                    <div className="p-4 border border-[#E5E5E5] rounded-xl">
                      <div className="flex items-center space-x-2">
                        <input type="radio" name="delivery" value="drop-off" className="text-[#6D9886]" defaultChecked />
                        <span className="font-semibold">Drop off at our facility</span>
                      </div>
                      <p className="text-[#666666] text-sm mt-1 ml-6">
                        Address: 123 Pet Care Street, Colombo<br />
                        Hours: Monday-Saturday 9:00 AM - 6:00 PM
                      </p>
                    </div>
                    <div className="p-4 border border-[#E5E5E5] rounded-xl">
                      <div className="flex items-center space-x-2">
                        <input type="radio" name="delivery" value="pickup" className="text-[#6D9886]" />
                        <span className="font-semibold">Schedule pickup</span>
                      </div>
                      <p className="text-[#666666] text-sm mt-1 ml-6">
                        We can arrange to pick up your donation (subject to availability)
                      </p>
                    </div>
                  </div>
                </div>

                {/* Non-Cash Donation Summary */}
                <div className="bg-gradient-to-r from-yellow-50 to-amber-50 p-6 rounded-xl border border-yellow-200">
                  <h3 className="font-bold text-gray-800 mb-4 font-['Poppins'] flex items-center">
                    <Gift className="h-5 w-5 text-yellow-600 mr-2" />
                    Donation Summary
                  </h3>
                  <div className="mb-2">
                    <span className="text-[#666666] font-['Roboto']">Category:</span>
                    <span className="font-bold text-[#1C1C1C] font-['Poppins'] ml-2">Non-Cash Donation</span>
                  </div>

                  <div className="mb-2">
                    <span className="text-[#666666] font-['Roboto']">Items:</span>
                    <div className="mt-1 space-y-1">
                      {nonCashItems.filter(item => item.trim()).map((item, index) => (
                        <div key={index} className="text-sm text-[#1C1C1C] font-['Roboto'] bg-white px-2 py-1 rounded">
                          • {item}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="text-lg font-bold text-yellow-600 pt-2 border-t border-yellow-300">
                    <span className="font-['Poppins']">Thank you for your generous donation!</span>
                  </div>

                </div>

                <button
                  type="submit"
                  disabled={isProcessing || nonCashItems.filter(item => item.trim()).length === 0 || userBanStatus === 'Banned'}
                  className={`w-full bg-gradient-to-r from-yellow-500 to-amber-500 text-white py-4 rounded-xl font-semibold hover:from-yellow-600 hover:to-amber-600 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center shadow-lg ${
                    userBanStatus === 'Banned' ? 'bg-gray-400 cursor-not-allowed' : ''
                  }`}
                >
                  {isProcessing ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Processing Non-Cash Donation...
                    </>
                  ) : userBanStatus === 'Banned' ? (
                    <>
                      <Gift className="mr-2 h-5 w-5" />
                      Donation Restricted
                    </>
                  ) : (
                    <>
                      <Gift className="mr-2 h-5 w-5" />
                      Submit Non-Cash Donation
                    </>
                  )}
                </button>

                {showConfirmation && (
                  <div className="mt-6 p-4 bg-green-100 rounded-xl">
                    <p className="text-green-800 font-['Roboto']">Your non-cash donation request has been submitted! Our team will contact you within 24-48 hours to coordinate the details.</p>
                  </div>
                )}
              </form>
            )}
              </>
          </div>

           {/* Impact Information */}
           <div className="space-y-6 sm:space-y-8">
             {/* Your Impact */}
             <div className="bg-white p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl shadow-xl sm:shadow-2xl border border-yellow-100 donation-card-hover">
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-[#1C1C1C] mb-4 sm:mb-6 font-['Poppins']">
                {donationCategory === "cash" ? "Your Impact" : "Ways to Help with Non-Cash Donations"}
              </h3>
              <div className="space-y-4 sm:space-y-6">
                                 {donationCategory === "cash" ? [
                   {
                     amount: "LKR 500",
                     impact: "Provides vaccinations for 20 pets",
                     icon: "💉",
                   },
                   {
                     amount: "LKR 1000",
                     impact: "Covers spay/neuter surgery for 5 pets",
                     icon: "🏥",
                   },
                   {
                     amount: "LKR 2000",
                     impact: "Feeds 40 pets for one week",
                     icon: "🍽️",
                   },
                   {
                     amount: "LKR 5000",
                     impact: "Provides emergency medical care for 10 pets",
                     icon: "🚑",
                   },
                   {
                     amount: "LKR 10000",
                     impact: "Supports complete shelter operations for a day",
                     icon: "🏠",
                   },
                 ].map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-3 sm:space-x-4 p-3 sm:p-4 bg-gradient-to-r from-yellow-50 to-amber-50 rounded-lg sm:rounded-xl animate-fade-in-up border border-yellow-200 hover:shadow-md transition-all duration-300"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="text-xl sm:text-2xl">{item.icon}</div>
                    <div>
                      <div className="font-bold text-yellow-600 font-['Poppins'] text-sm sm:text-base">{item.amount}</div>
                      <div className="text-[#333333] font-['Roboto'] text-xs sm:text-sm">{item.impact}</div>
                    </div>
                  </div>
                )) : [
                  {
                    category: "Pet Food & Treats",
                    description: "Dry food, wet food, treats, and special dietary items",
                    icon: "🥘",
                  },
                  {
                    category: "Bedding & Comfort",
                    description: "Blankets, towels, pet beds, and carriers",
                    icon: "🛏️",
                  },
                  {
                    category: "Toys & Enrichment",
                    description: "Interactive toys, balls, ropes, and puzzle feeders",
                    icon: "🧸",
                  },
                  {
                    category: "Medical Supplies",
                    description: "Bandages, syringes, medications, and first aid items",
                    icon: "⚕️",
                  },
                  {
                    category: "Cleaning Supplies",
                    description: "Disinfectants, paper towels, trash bags, and cleaners",
                    icon: "🧽",
                  },
                  {
                    category: "Office & Equipment",
                    description: "Paper, pens, computers, and facility equipment",
                    icon: "💻",
                  },
                ].map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-3 sm:space-x-4 p-3 sm:p-4 bg-gradient-to-r from-yellow-50 to-amber-50 rounded-lg sm:rounded-xl animate-fade-in-up border border-yellow-200 hover:shadow-md transition-all duration-300"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="text-xl sm:text-2xl">{item.icon}</div>
                    <div>
                      <div className="font-bold text-yellow-600 font-['Poppins'] text-sm sm:text-base">{item.category}</div>
                      <div className="text-[#333333] font-['Roboto'] text-xs sm:text-sm">{item.description}</div>
                    </div>
                  </div>
                ))}
              </div>
              
              {donationCategory === "non-cash" && (
                <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-[#E8F5E8] rounded-lg sm:rounded-xl">
                  <p className="text-[#2D5A2D] text-xs sm:text-sm font-['Roboto']">
                    <strong>Note:</strong> All non-cash donations are reviewed by our team to ensure they meet our current needs and safety standards. You'll receive a confirmation once your donation has been processed.
                  </p>
                </div>
              )}
              </div>

            {/* Donation Status Section - Only show for authenticated users */}
            {status === "authenticated" && (
              <div className="bg-white p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl shadow-xl sm:shadow-2xl border border-yellow-100 donation-card-hover">
                <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-[#1C1C1C] mb-4 sm:mb-6 font-['Poppins']">
                  Your Donation Status
                </h3>
                
                {loadingStatus ? (
                  <div className="flex justify-center py-6 sm:py-8">
                    <div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-yellow-500"></div>
                  </div>
                ) : userDonationStatus ? (
                  <div className="space-y-4 sm:space-y-6">
                    {/* Summary Cards - Only showing counts */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4">
                      <div className="bg-green-50 p-2 sm:p-4 rounded-lg sm:rounded-xl border border-green-200">
                        <div className="text-lg sm:text-2xl font-bold text-green-600 font-['Poppins']">
                          {userDonationStatus.summary.completedCount}
                        </div>
                        <div className="text-xs sm:text-sm text-green-700 font-['Roboto']">Completed</div>
                        <div className="text-xs text-green-600">donations</div>
                      </div>
                      
                      <div className="bg-yellow-50 p-2 sm:p-4 rounded-lg sm:rounded-xl border border-yellow-200">
                        <div className="text-lg sm:text-2xl font-bold text-yellow-600 font-['Poppins']">
                          {userDonationStatus.summary.pendingCount}
                        </div>
                        <div className="text-xs sm:text-sm text-yellow-700 font-['Roboto']">Pending</div>
                        <div className="text-xs text-yellow-600">donations</div>
                      </div>
                      
                      <div className="bg-red-50 p-2 sm:p-4 rounded-lg sm:rounded-xl border border-red-200">
                        <div className="text-lg sm:text-2xl font-bold text-red-600 font-['Poppins']">
                          {userDonationStatus.summary.rejectedCount}
                        </div>
                        <div className="text-xs sm:text-sm text-red-700 font-['Roboto']">Rejected</div>
                        <div className="text-xs text-red-600">donations</div>
                      </div>
                      
                      <div className="bg-blue-50 p-2 sm:p-4 rounded-lg sm:rounded-xl border border-blue-200">
                        <div className="text-lg sm:text-2xl font-bold text-blue-600 font-['Poppins']">
                          {userDonationStatus.summary.totalCount}
                        </div>
                        <div className="text-xs sm:text-sm text-blue-700 font-['Roboto']">Total</div>
                        <div className="text-xs text-blue-600">donations</div>
                      </div>
                    </div>

                    {/* Recent Donations */}
                    <div>
                      <h4 className="text-base sm:text-lg font-bold text-[#1C1C1C] mb-3 sm:mb-4 font-['Poppins']">Recent Donations</h4>
                      {userDonationStatus.recentDonations.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 sm:gap-4">
                          {userDonationStatus.recentDonations.map((donation, index) => (
                            <div key={index} className="bg-[#F6F6F6] rounded-lg sm:rounded-xl p-2 sm:p-4 hover:shadow-md transition-shadow">
                              <div className="mb-1 sm:mb-2">
                                <div className="font-semibold text-[#1C1C1C] font-['Poppins'] text-xs sm:text-sm mb-1">
                                  {donation.category === 'cash' ? `LKR ${donation.amount?.toLocaleString() || 'N/A'}` : 'Non-Cash Order'}
                                </div>
                                <span className={`px-1 sm:px-2 py-0.5 sm:py-1 rounded-full text-xs font-semibold ${
                                  donation.status === 'accepted' ? 'bg-green-100 text-green-800' :
                                  donation.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-red-100 text-red-800'
                                }`}>
                                  {donation.status ? donation.status.charAt(0).toUpperCase() + donation.status.slice(1) : 'Unknown'}
                                </span>
                              </div>
                              <div className="text-xs text-[#666666] font-['Roboto'] mb-1 sm:mb-2">
                                {donation.category === 'cash' && donation.donationType && (
                                  <span className="capitalize">{donation.donationType} • </span>
                                )}
                                {new Date(donation.submittedAt).toLocaleDateString()}
                              </div>
                              {donation.category === 'non-cash' && donation.items && (
                                <div className="text-xs text-[#666666] font-['Roboto']">
                                  {donation.items.map(item => item && item.name ? item.name : 'Unknown Item').join(', ')}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-6 sm:py-8 text-[#666666] font-['Roboto'] text-sm sm:text-base">
                          No donations yet. Make your first donation above!
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6 sm:py-8 text-[#666666] font-['Roboto'] text-sm sm:text-base">
                    Unable to load donation status.
                  </div>
                )}
              </div>
            )}
           </div>
         </div>
       </div>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-gray-800 to-gray-900 text-white py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-3 sm:mb-4">
                <Heart className="h-6 w-6 sm:h-8 sm:w-8 text-yellow-400" />
                <span className="text-lg sm:text-xl font-bold font-['Poppins']">PetCare Hub</span>
              </div>
              <p className="text-gray-400 font-['Roboto'] text-sm sm:text-base">
                Connecting hearts, saving lives. Your trusted partner in pet adoption and veterinary care.
              </p>
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold mb-3 sm:mb-4 font-['Poppins']">Quick Links</h3>
              <ul className="space-y-1 sm:space-y-2 font-['Roboto'] text-sm sm:text-base">
                <li>
                  <Link href="/about" className="text-gray-400 hover:text-white transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/services" className="text-gray-400 hover:text-white transition-colors">
                    Services
                  </Link>
                </li>
                <li>
                  <Link href="/pets" className="text-gray-400 hover:text-white transition-colors">
                    Adopt a Pet
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="text-gray-400 hover:text-white transition-colors">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold mb-3 sm:mb-4 font-['Poppins']">Services</h3>
              <ul className="space-y-1 sm:space-y-2 font-['Roboto'] text-sm sm:text-base">
                <li>
                  <Link href="/services#adoption" className="text-gray-400 hover:text-white transition-colors">
                    Pet Adoption
                  </Link>
                </li>
                <li>
                  <Link href="/services#veterinary" className="text-gray-400 hover:text-white transition-colors">
                    Veterinary Care
                  </Link>
                </li>
                <li>
                  <Link href="/services#emergency" className="text-gray-400 hover:text-white transition-colors">
                    Emergency Services
                  </Link>
                </li>
                <li>
                  <Link href="/services#grooming" className="text-gray-400 hover:text-white transition-colors">
                    Pet Grooming
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold mb-3 sm:mb-4 font-['Poppins']">Contact Info</h3>
              <ul className="space-y-1 sm:space-y-2 text-gray-400 font-['Roboto'] text-sm sm:text-base">
                <li>No. 133/2E, High level Road,</li>
                <li>Kottawa. Sri Lanka</li>
                <li>Phone: 0777901213</li>
                <li>Emergency: 0718314202</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-6 sm:mt-8 pt-6 sm:pt-8 text-center text-gray-400 font-['Roboto'] text-sm sm:text-base">
            <p>&copy; 2024 PetCare Hub. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
