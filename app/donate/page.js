"use client"
import { SessionProvider } from "next-auth/react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useRef } from "react";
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
  const [donationAmount, setDonationAmount] = useState(50);
  const [donationType, setDonationType] = useState("one-time");
  const [customAmount, setCustomAmount] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [receiptFiles, setReceiptFiles] = useState([]);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const fileInputRef = useRef(null);

  const predefinedAmounts = [25, 50, 100, 250, 500];

  const effectiveAmount = customAmount ? parseFloat(customAmount) : donationAmount;

  const handleAddReceipt = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files);
    setReceiptFiles([...receiptFiles, ...newFiles]);
    e.target.value = "";
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.text(`Donor: ${firstName} ${lastName}`, 10, 10);
    doc.text(`Email: ${email}`, 10, 20);
    doc.text(`Amount: LKR ${effectiveAmount}`, 10, 30);
    doc.text(`Donation Type: ${donationType === "monthly" ? "Monthly" : "One-time"}`, 10, 40);
    doc.save("donation_receipt.pdf");
  };

  const handleDonation = async (e) => {
    e.preventDefault();
    if (status !== "authenticated") {
      router.push("/login?redirect=/donate");
      return;
    }
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setShowConfirmation(true);
    }, 2000);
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

            <form onSubmit={handleDonation} className="space-y-6">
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
                    placeholder="Custom amount"
                    value={customAmount}
                    onChange={(e) => {
                      setCustomAmount(e.target.value)
                      setDonationAmount(0)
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
                    {receiptFiles.length > 0 && (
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
                    )}
                    {receiptFiles.length > 0 && (
                      <button
                        type="button"
                        disabled={receiptFiles.length === 0}
                        onClick={() => setReceiptFiles(receiptFiles.slice(0, -1))}
                        className="ml-4 bg-[#F6F6F6] text-[#666666] py-3 px-4 rounded-xl hover:bg-[#E5E5E5] disabled:opacity-50 transition-all"
                      >
                        Delete Last Added Receipt
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Donation Summary */}
              <div className="bg-[#F9F7F4] p-6 rounded-xl">
                <h3 className="font-bold text-[#1C1C1C] mb-4 font-['Poppins']">Donation Summary</h3>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[#666666] font-['Roboto']">
                    {donationType === "monthly" ? "Monthly" : "One-time"} Donation:
                  </span>
                  <span className="font-bold text-[#1C1C1C] font-['Poppins']">LKR {customAmount || donationAmount}</span>
                </div>
                <div className="flex justify-between items-center text-lg font-bold text-[#6D9886] pt-2 border-t border-[#E5E5E5]">
                  <span className="font-['Poppins']">Total:</span>
                  <span className="font-['Poppins']">LKR {customAmount || donationAmount}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isProcessing || (!customAmount && !donationAmount) || receiptFiles.length === 0}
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
                    Processing...
                  </>
                ) : (
                  <>
                    <Gift className="mr-2 h-5 w-5" />
                    Donate Now
                  </>
                )}
              </button>

              {showConfirmation && (
                <div className="mt-6 p-4 bg-green-100 rounded-xl">
                  <p className="text-green-800 font-['Roboto']">Your payments will be checked by our team.</p>
                  <button
                    onClick={downloadPDF}
                    className="mt-2 bg-[#6D9886] text-white py-2 px-4 rounded-xl font-semibold hover:bg-[#5a7a6b] transition-all"
                  >
                    Download Receipt as PDF
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* Impact Information */}
          <div className="space-y-8">
            {/* Your Impact */}
            <div className="bg-white p-8 rounded-2xl shadow-lg">
              <h3 className="text-2xl font-bold text-[#1C1C1C] mb-6 font-['Poppins']">Your Impact</h3>
              <div className="space-y-6">
                {[
                  {
                    amount: "LKR 25",
                    impact: "Provides vaccinations for one pet",
                    icon: "💉",
                  },
                  {
                    amount: "LKR 50",
                    impact: "Covers spay/neuter surgery for one pet",
                    icon: "🏥",
                  },
                  {
                    amount: "LKR 100",
                    impact: "Feeds 10 pets for one week",
                    icon: "🍽️",
                  },
                  {
                    amount: "LKR 250",
                    impact: "Provides emergency medical care",
                    icon: "🚑",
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
                ))}
              </div>
            </div>

            {/* Success Stories */}
            <div className="bg-white p-8 rounded-2xl shadow-lg">
              <h3 className="text-2xl font-bold text-[#1C1C1C] mb-6 font-['Poppins']">Recent Success Stories</h3>
              <div className="space-y-6">
                {[
                  {
                    name: "Bella",
                    story: "Thanks to donor support, Bella received life-saving surgery and found her forever home.",
                    image: "/placeholder.svg?height=60&width=60",
                  },
                  {
                    name: "Max",
                    story: "Monthly donations helped cover Max's ongoing medical treatment for his special needs.",
                    image: "/placeholder.svg?height=60&width=60",
                  },
                ].map((story, index) => (
                  <div
                    key={index}
                    className="flex items-start space-x-4 animate-fade-in-up"
                    style={{ animationDelay: `${index * 0.2}s` }}
                  >
                    <Image
                      src={story.image || "/placeholder.svg"}
                      alt={story.name}
                      width={60}
                      height={60}
                      className="rounded-full object-cover"
                    />
                    <div>
                      <h4 className="font-bold text-[#1C1C1C] font-['Poppins']">{story.name}</h4>
                      <p className="text-[#666666] font-['Roboto']">{story.story}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Other Ways to Help */}
            <div className="bg-white p-8 rounded-2xl shadow-lg">
              <h3 className="text-2xl font-bold text-[#1C1C1C] mb-6 font-['Poppins']">Other Ways to Help</h3>
              <div className="space-y-4">
                <Link
                  href="/volunteer"
                  className="flex items-center justify-between p-4 bg-[#6D9886] bg-opacity-10 rounded-xl hover:bg-opacity-20 transition-all"
                >
                  <div className="flex items-center space-x-3">
                    <Users className="h-6 w-6 text-[#6D9886]" />
                    <span className="font-semibold text-[#6D9886] font-['Roboto']">Volunteer with Us</span>
                  </div>
                  <ChevronRight className="h-5 w-5 text-[#6D9886]" />
                </Link>
                <Link
                  href="/pets"
                  className="flex items-center justify-between p-4 bg-[#FFB344] bg-opacity-10 rounded-xl hover:bg-opacity-20 transition-all"
                >
                  <div className="flex items-center space-x-3">
                    <Heart className="h-6 w-6 text-[#FFB344]" />
                    <span className="font-semibold text-[#FFB344] font-['Roboto']">Adopt a Pet</span>
                  </div>
                  <ChevronRight className="h-5 w-5 text-[#FFB344]" />
                </Link>
                <Link
                  href="/foster"
                  className="flex items-center justify-between p-4 bg-[#8B5CF6] bg-opacity-10 rounded-xl hover:bg-opacity-20 transition-all"
                >
                  <div className="flex items-center space-x-3">
                    <Star className="h-6 w-6 text-[#8B5CF6]" />
                    <span className="font-semibold text-[#8B5CF6] font-['Roboto']">Foster a Pet</span>
                  </div>
                  <ChevronRight className="h-5 w-5 text-[#8B5CF6]" />
                </Link>
              </div>
            </div>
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