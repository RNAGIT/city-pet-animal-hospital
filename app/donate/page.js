"use client"
import { SessionProvider } from "next-auth/react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, DollarSign, CreditCard, Gift, Users, Star, ChevronRight } from "lucide-react";
import Head from "next/head";
import jsPDF from "jspdf";

export default function DonatePageWrapper() {
  return (
    <SessionProvider>
      <Head>
        <title>Donate - Support City Pet Animal Hospital</title>
        <meta name="description" content="Support our mission to help animals in need. Your donation helps provide medical care, food, shelter, and love to pets waiting for adoption." />
        <meta name="keywords" content="donate, pet charity, animal welfare, pet shelter donation, veterinary care donation, help animals" />
      </Head>
      <DonatePage />
    </SessionProvider>
  );
}

function DonatePage() {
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
  const [receiptFiles, setReceiptFiles] = useState([]);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [nonCashItems, setNonCashItems] = useState([""]);
  const [nonCashDescription, setNonCashDescription] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState("drop-off");
  const [donationResult, setDonationResult] = useState(null);
  const [error, setError] = useState("");
  const [userDonationStatus, setUserDonationStatus] = useState(null);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const fileInputRef = useRef(null);

  const predefinedAmounts = [500, 1000, 2000, 5000, 10000];

  const effectiveAmount = customAmount ? parseFloat(customAmount) : (donationAmount || 0);

  const handleAddReceipt = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files);
    setReceiptFiles([...receiptFiles, ...newFiles]);
    e.target.value = "";
  };

  const fetchUserDonationStatus = async () => {
    if (status !== "authenticated") return;
    
    setLoadingStatus(true);
    try {
      const response = await fetch('/api/donations/user');
      const result = await response.json();
      
      if (result.success) {
        setUserDonationStatus(result.data);
      }
    } catch (error) {
      console.error('Error fetching donation status:', error);
    } finally {
      setLoadingStatus(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated") {
      fetchUserDonationStatus();
    }
  }, [status]);

  const downloadPDF = async () => {
    if (!donationResult) return;
    
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    
    // Professional Header
    doc.setFillColor(109, 152, 134); // #6D9886
    doc.rect(0, 0, pageWidth, 50, 'F');
    
    // Company Logo/Title
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(28);
    doc.setFont('helvetica', 'bold');
    doc.text('City Pet Animal Hospital', pageWidth / 2, 25, { align: 'center' });
    
    // Subtitle
    doc.setFontSize(14);
    doc.setFont('helvetica', 'normal');
    doc.text('Donation Receipt', pageWidth / 2, 35, { align: 'center' });
    
    // Reset text color
    doc.setTextColor(0, 0, 0);
    
    let yPosition = 70;
    
    // 1. DONOR INFORMATION SECTION
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('DONOR INFORMATION', 20, yPosition);
    
    yPosition += 20;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    
    // Donor details - exactly as user filled
    doc.setFont('helvetica', 'bold');
    doc.text('First Name:', 20, yPosition);
    doc.setFont('helvetica', 'normal');
    doc.text(firstName || '', 80, yPosition);
    
    yPosition += 12;
    doc.setFont('helvetica', 'bold');
    doc.text('Last Name:', 20, yPosition);
    doc.setFont('helvetica', 'normal');
    doc.text(lastName || '', 80, yPosition);
    
    yPosition += 12;
    doc.setFont('helvetica', 'bold');
    doc.text('Email:', 20, yPosition);
    doc.setFont('helvetica', 'normal');
    doc.text(email || '', 80, yPosition);
    
    if (phone) {
      yPosition += 12;
      doc.setFont('helvetica', 'bold');
      doc.text('Phone:', 20, yPosition);
      doc.setFont('helvetica', 'normal');
      doc.text(phone, 80, yPosition);
    }
    
    // 2. DONATION DETAILS SECTION
    yPosition += 25;
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('DONATION DETAILS', 20, yPosition);
    
    yPosition += 20;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    
    // Donation Type
    doc.setFont('helvetica', 'bold');
    doc.text('Donation Type:', 20, yPosition);
    doc.setFont('helvetica', 'normal');
    doc.text(donationCategory === 'cash' ? 'Cash Donation' : 'Non-Cash Donation', 80, yPosition);
    
    yPosition += 12;
    
    if (donationCategory === 'cash') {
      // Amount
      doc.setFont('helvetica', 'bold');
      doc.text('Amount:', 20, yPosition);
      doc.setFont('helvetica', 'normal');
      const displayAmount = customAmount ? parseFloat(customAmount) : donationAmount;
      doc.text(`LKR ${displayAmount.toLocaleString()}`, 80, yPosition);
      
      yPosition += 12;
      
      // Donation Method (Monthly/One-time)
      doc.setFont('helvetica', 'bold');
      doc.text('Donation Method:', 20, yPosition);
      doc.setFont('helvetica', 'normal');
      doc.text(donationType === "monthly" ? "Monthly" : "One-time", 80, yPosition);
    } else {
      // Non-cash items
      doc.setFont('helvetica', 'bold');
      doc.text('Items:', 20, yPosition);
      doc.setFont('helvetica', 'normal');
      
      const items = nonCashItems.filter(item => item.trim());
      items.forEach((item, index) => {
        if (yPosition > pageHeight - 50) {
          doc.addPage();
          yPosition = 20;
        }
        doc.text(`• ${item}`, 80, yPosition);
        yPosition += 10;
      });
      
      if (nonCashDescription) {
        yPosition += 5;
        doc.setFont('helvetica', 'bold');
        doc.text('Description:', 20, yPosition);
        doc.setFont('helvetica', 'normal');
        yPosition += 10;
        
        // Split long descriptions
        const words = nonCashDescription.split(' ');
        let line = '';
        words.forEach(word => {
          const testLine = line + word + ' ';
          const textWidth = doc.getTextWidth(testLine);
          if (textWidth > pageWidth - 90) {
            doc.text(line, 80, yPosition);
            yPosition += 10;
            line = word + ' ';
          } else {
            line = testLine;
          }
        });
        if (line) {
          doc.text(line, 80, yPosition);
          yPosition += 10;
        }
      }
    }
    
    // 3. DATE AND TIME SECTION
    yPosition += 20;
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('DATE & TIME', 20, yPosition);
    
    yPosition += 20;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    
    const currentDate = new Date();
    doc.setFont('helvetica', 'bold');
    doc.text('Date:', 20, yPosition);
    doc.setFont('helvetica', 'normal');
    doc.text(currentDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }), 80, yPosition);
    
    yPosition += 12;
    doc.setFont('helvetica', 'bold');
    doc.text('Time:', 20, yPosition);
    doc.setFont('helvetica', 'normal');
    doc.text(currentDate.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }), 80, yPosition);
    
    // 4. PAYMENT SLIP SECTION
    if (receiptFiles.length > 0) {
      yPosition += 25;
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text('PAYMENT SLIPS', 20, yPosition);
      
      yPosition += 20;
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      
      // Add each receipt image to the PDF
      for (let i = 0; i < receiptFiles.length; i++) {
        const file = receiptFiles[i];
        
        // Check if we need a new page
        if (yPosition > pageHeight - 120) {
          doc.addPage();
          yPosition = 20;
        }
        
        doc.setFont('helvetica', 'bold');
        doc.text(`Payment Slip ${i + 1}:`, 20, yPosition);
        doc.setFont('helvetica', 'normal');
        doc.text(file.name, 80, yPosition);
        
        try {
          // Convert file to base64 and add to PDF
          const reader = new FileReader();
          await new Promise((resolve, reject) => {
            reader.onload = (e) => {
              try {
                const imgData = e.target.result;
                yPosition += 15;
                
                // Add image to PDF (resize to fit)
                const imgWidth = 120;
                const imgHeight = (imgWidth * 0.75);
                
                // Try different image formats
                let imageFormat = 'JPEG';
                if (file.type.includes('png')) imageFormat = 'PNG';
                else if (file.type.includes('gif')) imageFormat = 'GIF';
                
                doc.addImage(imgData, imageFormat, 20, yPosition, imgWidth, imgHeight);
                yPosition += imgHeight + 20;
                
                resolve();
              } catch (error) {
                console.error('Error adding image:', error);
                reject(error);
              }
            };
            reader.onerror = (error) => {
              console.error('FileReader error:', error);
              reject(error);
            };
            reader.readAsDataURL(file);
          });
        } catch (error) {
          console.error('Error adding image to PDF:', error);
          yPosition += 15;
          doc.setFont('helvetica', 'normal');
          doc.text('(Image could not be embedded)', 20, yPosition);
          yPosition += 20;
        }
      }
    }
    
    // 5. ORDER STATUS SECTION
    yPosition += 25;
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('ORDER STATUS', 20, yPosition);
    
    yPosition += 20;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Status:', 20, yPosition);
    doc.setFont('helvetica', 'normal');
    
    // Always show as Pending for new donations
    doc.setTextColor(255, 165, 0); // Orange color for pending
    doc.text('PENDING', 80, yPosition);
    doc.setTextColor(0, 0, 0);
    
    // 6. COMPANY DETAILS SECTION
    yPosition += 30;
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('CITY PET ANIMAL HOSPITAL', 20, yPosition);
    
    yPosition += 20;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    
    doc.text('Address: 123 Pet Care Street, Colombo, Sri Lanka', 20, yPosition);
    yPosition += 12;
    doc.text('Phone: (555) 123-4567', 20, yPosition);
    yPosition += 12;
    doc.text('Email: info@citypet.com', 20, yPosition);
    yPosition += 12;
    doc.text('Website: www.citypet.com', 20, yPosition);
    
    // Footer
    const footerY = pageHeight - 40;
    doc.setDrawColor(200, 200, 200);
    doc.line(20, footerY, pageWidth - 20, footerY);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Thank you for your generous donation!', 20, footerY + 10);
    doc.text('Your support helps us provide care for animals in need.', 20, footerY + 20);
    
    // Save the PDF
    doc.save(`donation-receipt-${donationResult.donationId}.pdf`);
  };

  const handleDonation = async (e) => {
    e.preventDefault();
    
    if (status !== "authenticated") {
      router.push("/login?redirect=/donate");
      return;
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

      // Add files
      receiptFiles.forEach((file) => {
        formData.append('files', file);
      });

      // Submit to API
      const response = await fetch('/api/donations', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

             if (result.success) {
         setDonationResult(result.data);
         setShowConfirmation(true);
         
         // Refresh donation status
         fetchUserDonationStatus();
         
         // Clear form
         setFirstName("");
         setLastName("");
         setEmail("");
         setPhone("");
         setCustomAmount("");
         setDonationAmount(0);
         setNonCashItems([""]);
         setNonCashDescription("");
         setReceiptFiles([]);
       } else {
         setError(result.error || 'Failed to submit donation');
       }
    } catch (error) {
      console.error('Donation submission error:', error);
      setError('An error occurred while submitting your donation. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">

      {/* Hero Section */}
      <section className="relative py-20 bg-gradient-to-r from-[#FFB344] to-[#e09d3a] text-white">
        <div className="absolute inset-0 opacity-20">
          <Image
            src="/placeholder.svg?height=400&width=1200"
            alt="Pets being helped by donations"
            fill
            className="object-cover"
          />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 font-['Poppins']">Make a Difference</h1>
          <p className="text-xl md:text-2xl max-w-3xl mx-auto font-['Roboto']">
            Your donation helps us provide medical care, shelter, and love to pets in need
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Donation Form */}
          <div className="bg-white p-8 rounded-2xl shadow-lg">
            <h2 className="text-3xl font-bold text-[#1C1C1C] mb-6 font-['Poppins']">Make a Donation</h2>

            {/* Donation Category Selection */}
            <div className="mb-8">
              <label className="block text-sm font-semibold text-[#1C1C1C] mb-3 font-['Poppins']">
                Choose Donation Type
              </label>
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => setDonationCategory("cash")}
                  className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all ${
                    donationCategory === "cash"
                      ? "bg-[#6D9886] text-white"
                      : "bg-[#F6F6F6] text-[#666666] hover:bg-[#E5E5E5]"
                  }`}
                >
                  Cash Donation
                </button>
                <button
                  type="button"
                  onClick={() => setDonationCategory("non-cash")}
                  className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all ${
                    donationCategory === "non-cash"
                      ? "bg-[#6D9886] text-white"
                      : "bg-[#F6F6F6] text-[#666666] hover:bg-[#E5E5E5]"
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
                      className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all ${
                        donationType === "one-time"
                          ? "bg-[#FFB344] text-white"
                          : "bg-[#F6F6F6] text-[#666666] hover:bg-[#E5E5E5]"
                      }`}
                    >
                      One-time
                    </button>
                    <button
                      type="button"
                      onClick={() => setDonationType("monthly")}
                      className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all ${
                        donationType === "monthly"
                          ? "bg-[#FFB344] text-white"
                          : "bg-[#F6F6F6] text-[#666666] hover:bg-[#E5E5E5]"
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
                        className={`py-3 px-4 rounded-xl font-semibold transition-all ${
                          donationAmount === amount && !customAmount
                            ? "bg-[#6D9886] text-white"
                            : "bg-[#F6F6F6] text-[#666666] hover:bg-[#E5E5E5]"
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
                      className="w-full pl-12 pr-4 py-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20 transition-all font-['Roboto']"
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
                      className="w-full px-4 py-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20 transition-all font-['Roboto']"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">Last Name</label>
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full px-4 py-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20 transition-all font-['Roboto']"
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
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20 transition-all font-['Roboto']"
                  />
                </div>

                {/* Payment Method */}
                <div>
                  <label className="block text-sm font-semibold text-[#1C1C1C] mb-3 font-['Poppins']">
                    Payment Method
                  </label>
                  <div className="space-y-3">
                    <div className="p-4 border border-[#E5E5E5] rounded-xl">
                      <p className="font-bold text-[#1C1C1C]">Bank Transfer</p>
                      <p className="text-[#666666]">Bank: Bank of Ceylon</p>
                      <p className="text-[#666666]">Branch: Colombo</p>
                      <p className="text-[#666666]">Account Number: 123456789</p>
                      <p className="text-[#666666]">Account Name: City Pet Project</p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">Upload Payment Slip</label>
                      <button
                        type="button"
                        onClick={handleAddReceipt}
                        className="bg-[#F6F6F6] text-[#666666] py-3 px-4 rounded-xl hover:bg-[#E5E5E5] transition-all"
                      >
                        {receiptFiles.length > 0 ? "Add Another Receipt" : "Upload Slip"}
                      </button>
                      <input
                        type="file"
                        ref={fileInputRef}
                        style={{ display: "none" }}
                        onChange={handleFileChange}
                        multiple
                      />
                                             {receiptFiles.length > 0 ? (
                         <div className="mt-4 space-y-2">
                           <h4 className="font-semibold">Added Receipts:</h4>
                           {receiptFiles.map((file, index) => (
                             <div key={index} className="flex justify-between items-center">
                               <span className="text-[#666666]">{file.name}</span>
                               <button
                                 type="button"
                                 onClick={() => setReceiptFiles(receiptFiles.filter((_, i) => i !== index))}
                                 className="text-red-600 hover:text-red-800"
                               >
                                 Delete
                               </button>
                             </div>
                           ))}
                         </div>
                       ) : (
                         <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-xl">
                           <p className="text-yellow-800 text-sm font-['Roboto']">
                             ⚠️ Please upload your payment slip to proceed with the donation.
                           </p>
                         </div>
                       )}
                    </div>
                  </div>
                </div>

                {/* Cash Donation Summary */}
                <div className="bg-[#F9F7F4] p-6 rounded-xl">
                  <h3 className="font-bold text-[#1C1C1C] mb-4 font-['Poppins']">Donation Summary</h3>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[#666666] font-['Roboto']">
                      {donationType === "monthly" ? "Monthly" : "One-time"} Donation:
                    </span>
                    <span className="font-bold text-[#1C1C1C] font-['Poppins']">
                      LKR {effectiveAmount > 0 ? effectiveAmount.toLocaleString() : '0'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-lg font-bold text-[#6D9886] pt-2 border-t border-[#E5E5E5]">
                    <span className="font-['Poppins']">Total:</span>
                    <span className="font-['Poppins']">
                      LKR {effectiveAmount > 0 ? effectiveAmount.toLocaleString() : '0'}
                    </span>
                  </div>
                </div>

                                 <button
                   type="submit"
                   disabled={isProcessing || effectiveAmount <= 0 || receiptFiles.length === 0}
                   className="w-full bg-[#FFB344] text-white py-4 rounded-xl font-semibold hover:bg-[#e09d3a] transition-all transform hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center"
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
                  ) : (
                    "Donate Cash"
                  )}
                </button>

                {showConfirmation && (
                  <div className="mt-6 p-4 bg-green-100 rounded-xl">
                    <p className="text-green-800 font-['Roboto']">Your payment will be verified by our team.</p>
                    <button
                      onClick={downloadPDF}
                      className="mt-2 bg-[#6D9886] text-white py-2 px-4 rounded-xl font-semibold hover:bg-[#5a7a6b] transition-all flex items-center"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      Download Professional Receipt
                    </button>
                  </div>
                )}
              </form>
            )}

            {/* Non-Cash Donation Form */}
            {donationCategory === "non-cash" && (
              <form onSubmit={handleDonation} className="space-y-6">
                <h3 className="text-xl font-bold text-[#1C1C1C] font-['Poppins'] mb-4">Non-Cash Donation Details</h3>
                
                {/* Non-Cash Donation Items */}
                <div>
                  <label className="block text-sm font-semibold text-[#1C1C1C] mb-3 font-['Poppins']">
                    What would you like to donate?
                  </label>
                  <div className="space-y-3">
                    {nonCashItems.map((item, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <input
                          type="text"
                          placeholder={`Item ${index + 1} (e.g., Pet food, Blankets, Toys)`}
                          value={item}
                          onChange={(e) => {
                            const newItems = [...nonCashItems]
                            newItems[index] = e.target.value
                            setNonCashItems(newItems)
                          }}
                          className="flex-1 px-4 py-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20 transition-all font-['Roboto']"
                        />
                        {nonCashItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const newItems = nonCashItems.filter((_, i) => i !== index)
                              setNonCashItems(newItems)
                            }}
                            className="px-3 py-3 bg-red-100 text-red-600 rounded-xl hover:bg-red-200 transition-all"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                    
                    <button
                      type="button"
                      onClick={() => setNonCashItems([...nonCashItems, ""])}
                      className="w-full py-3 px-4 border-2 border-dashed border-[#6D9886] text-[#6D9886] rounded-xl hover:bg-[#6D9886] hover:bg-opacity-10 transition-all font-semibold"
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
                      className="w-full px-4 py-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20 transition-all font-['Roboto'] resize-none"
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
                      className="w-full px-4 py-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20 transition-all font-['Roboto']"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">Last Name</label>
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full px-4 py-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20 transition-all font-['Roboto']"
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
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20 transition-all font-['Roboto']"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+94 XX XXX XXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-3 border border-[#E5E5E5] rounded-xl focus:outline-none focus:border-[#6D9886] focus:ring-2 focus:ring-[#6D9886] focus:ring-opacity-20 transition-all font-['Roboto']"
                  />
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
                <div className="bg-[#F9F7F4] p-6 rounded-xl">
                  <h3 className="font-bold text-[#1C1C1C] mb-4 font-['Poppins']">Donation Summary</h3>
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
                  <div className="text-lg font-bold text-[#6D9886] pt-2 border-t border-[#E5E5E5]">
                    <span className="font-['Poppins']">Thank you for your generous donation!</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isProcessing || nonCashItems.filter(item => item.trim()).length === 0}
                  className="w-full bg-[#FFB344] text-white py-4 rounded-xl font-semibold hover:bg-[#e09d3a] transition-all transform hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center"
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
                     </div>

           {/* Impact Information */}
           <div className="space-y-8">
             {/* Your Impact */}
             <div className="bg-white p-8 rounded-2xl shadow-lg">
              <h3 className="text-2xl font-bold text-[#1C1C1C] mb-6 font-['Poppins']">
                {donationCategory === "cash" ? "Your Impact" : "Ways to Help with Non-Cash Donations"}
              </h3>
              <div className="space-y-6">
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
                    className="flex items-center space-x-4 p-4 bg-[#F6F6F6] rounded-xl animate-fade-in-up"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="text-2xl">{item.icon}</div>
                    <div>
                      <div className="font-bold text-[#6D9886] font-['Poppins']">{item.amount}</div>
                      <div className="text-[#333333] font-['Roboto']">{item.impact}</div>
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
                    className="flex items-center space-x-4 p-4 bg-[#F6F6F6] rounded-xl animate-fade-in-up"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="text-2xl">{item.icon}</div>
                    <div>
                      <div className="font-bold text-[#6D9886] font-['Poppins']">{item.category}</div>
                      <div className="text-[#333333] font-['Roboto'] text-sm">{item.description}</div>
                    </div>
                  </div>
                ))}
              </div>
              
              {donationCategory === "non-cash" && (
                <div className="mt-6 p-4 bg-[#E8F5E8] rounded-xl">
                  <p className="text-[#2D5A2D] text-sm font-['Roboto']">
                    <strong>Note:</strong> All non-cash donations are reviewed by our team to ensure they meet our current needs and safety standards. You'll receive a confirmation once your donation has been processed.
                  </p>
                </div>
              )}
            </div>

            {/* Donation Status Section - Only show for authenticated users */}
            {status === "authenticated" && (
              <div className="bg-white p-8 rounded-2xl shadow-lg">
                <h3 className="text-2xl font-bold text-[#1C1C1C] mb-6 font-['Poppins']">
                  Your Donation Status
                </h3>
                
                {loadingStatus ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#6D9886]"></div>
                  </div>
                ) : userDonationStatus ? (
                  <div className="space-y-6">
                    {/* Summary Cards - Only showing counts */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-green-50 p-4 rounded-xl border border-green-200">
                        <div className="text-2xl font-bold text-green-600 font-['Poppins']">
                          {userDonationStatus.summary.completedCount}
                        </div>
                        <div className="text-sm text-green-700 font-['Roboto']">Completed</div>
                        <div className="text-xs text-green-600">donations</div>
                      </div>
                      
                      <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200">
                        <div className="text-2xl font-bold text-yellow-600 font-['Poppins']">
                          {userDonationStatus.summary.pendingCount}
                        </div>
                        <div className="text-sm text-yellow-700 font-['Roboto']">Pending</div>
                        <div className="text-xs text-yellow-600">donations</div>
                      </div>
                      
                      <div className="bg-red-50 p-4 rounded-xl border border-red-200">
                        <div className="text-2xl font-bold text-red-600 font-['Poppins']">
                          {userDonationStatus.summary.rejectedCount}
                        </div>
                        <div className="text-sm text-red-700 font-['Roboto']">Rejected</div>
                        <div className="text-xs text-red-600">donations</div>
                      </div>
                      
                      <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
                        <div className="text-2xl font-bold text-blue-600 font-['Poppins']">
                          {userDonationStatus.summary.totalCount}
                        </div>
                        <div className="text-sm text-blue-700 font-['Roboto']">Total</div>
                        <div className="text-xs text-blue-600">donations</div>
                      </div>
                    </div>

                    {/* Recent Donations */}
                    <div>
                      <h4 className="text-lg font-bold text-[#1C1C1C] mb-4 font-['Poppins']">Recent Donations</h4>
                      {userDonationStatus.recentDonations.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                          {userDonationStatus.recentDonations.map((donation, index) => (
                            <div key={index} className="bg-[#F6F6F6] rounded-xl p-4 hover:shadow-md transition-shadow">
                              <div className="mb-2">
                                <div className="font-semibold text-[#1C1C1C] font-['Poppins'] text-sm mb-1">
                                  {donation.category === 'cash' ? `LKR ${donation.amount?.toLocaleString() || 'N/A'}` : 'Non-Cash Order'}
                                </div>
                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                  donation.status === 'accepted' ? 'bg-green-100 text-green-800' :
                                  donation.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-red-100 text-red-800'
                                }`}>
                                  {donation.status.charAt(0).toUpperCase() + donation.status.slice(1)}
                                </span>
                              </div>
                              <div className="text-xs text-[#666666] font-['Roboto'] mb-2">
                                {donation.category === 'cash' && donation.donationType && (
                                  <span className="capitalize">{donation.donationType} • </span>
                                )}
                                {new Date(donation.submittedAt).toLocaleDateString()}
                              </div>
                              {donation.category === 'non-cash' && donation.items && (
                                <div className="text-xs text-[#666666] font-['Roboto']">
                                  {donation.items.map(item => item.name).join(', ')}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8 text-[#666666] font-['Roboto']">
                          No donations yet. Make your first donation above!
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-[#666666] font-['Roboto']">
                    Unable to load donation status.
                  </div>
                )}
              </div>
            )}
           </div>
         </div>
       </div>

      {/* Footer */}
      <footer className="bg-[#1C1C1C] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Heart className="h-8 w-8 text-[#6D9886]" />
                <span className="text-xl font-bold font-['Poppins']">PetCare Hub</span>
              </div>
              <p className="text-gray-400 font-['Roboto']">
                Connecting hearts, saving lives. Your trusted partner in pet adoption and veterinary care.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-bold mb-4 font-['Poppins']">Quick Links</h3>
              <ul className="space-y-2 font-['Roboto']">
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
              <h3 className="text-lg font-bold mb-4 font-['Poppins']">Services</h3>
              <ul className="space-y-2 font-['Roboto']">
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
              <h3 className="text-lg font-bold mb-4 font-['Poppins']">Contact Info</h3>
              <ul className="space-y-2 text-gray-400 font-['Roboto']">
                <li>1234 Pet Care Street</li>
                <li>City, State 12345</li>
                <li>Phone: (555) 123-4567</li>
                <li>Emergency: (555) 911-PETS</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400 font-['Roboto']">
            <p>&copy; 2024 PetCare Hub. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}