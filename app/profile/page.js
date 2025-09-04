"use client";
// app/profile/page.js
import { SessionProvider } from "next-auth/react";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, User, Mail, Phone, Calendar, DollarSign, FileText, LogOut } from "lucide-react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import Head from "next/head";
// REMOVE: import { connectToDatabase } from "@/lib/mongodb";

export default function ProfilePageWrapper() {
  return (
    <SessionProvider>
      <Head>
        <title>My Profile - City Pet Animal Hospital</title>
        <meta name="description" content="Manage your profile, view your adopted pets, and see your donation history at City Pet Animal Hospital." />
        <meta name="keywords" content="user profile, pet adoption history, donation history, account management" />
      </Head>
      <ProfilePage />
    </SessionProvider>
  );
}

function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [userData, setUserData] = useState(null);
  const [pets, setPets] = useState([]);
  const [donations, setDonations] = useState([]);
  const [adoptions, setAdoptions] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const handleSignOut = () => {
    signOut({ callbackUrl: "/" });
  };

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    async function fetchUserData() {
      if (session?.user?.email) {
        setIsLoading(true);
        try {
          const response = await fetch("/api/profile");
          if (!response.ok) throw new Error("Failed to fetch profile data");
          const { user, pets, donations, adoptions, medicalRecords } = await response.json();
          setUserData(user);
          setPets(pets);
          setDonations(donations);
          setAdoptions(adoptions);
          setMedicalRecords(medicalRecords);
        } catch (err) {
          console.error(err);
        } finally {
          setIsLoading(false);
        }
      }
    }
    fetchUserData();
  }, [session, status, router]);

  if (status === "loading" || isLoading) {
    return (
      <div className="min-h-screen bg-[#F9F7F4] flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (!session || !userData) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#F9F7F4]">

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-[#1C1C1C] mb-8 font-['Poppins']">My Profile</h1>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* User Info */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">User Information</h2>
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <User className="h-5 w-5 text-[#6D9886]" />
                <p className="text-[#333333] font-['Roboto']">{userData.name}</p>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="h-5 w-5 text-[#6D9886]" />
                <p className="text-[#333333] font-['Roboto']">{userData.email}</p>
              </div>
              {userData.phone && (
                <div className="flex items-center space-x-3">
                  <Phone className="h-5 w-5 text-[#6D9886]" />
                  <p className="text-[#333333] font-['Roboto']">{userData.phone}</p>
                </div>
              )}
            </div>
          </div>
          {/* Pets */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">My Pets</h2>
            {pets.length === 0 ? (
              <p className="text-[#666666] font-['Roboto']">No pets adopted yet.</p>
            ) : (
              <div className="space-y-4">
                {pets.map((pet) => (
                  <div key={pet._id} className="flex items-center space-x-4">
                    <Image
                      src={pet.images?.[0] || "/placeholder.svg"}
                      alt={pet.name}
                      width={60}
                      height={60}
                      className="rounded-full object-cover"
                    />
                    <div>
                      <p className="font-semibold text-[#1C1C1C] font-['Poppins']">{pet.name}</p>
                      <p className="text-sm text-[#666666] font-['Roboto']">{pet.breed} • {pet.age} years</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          {/* Donation History */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">Donation History</h2>
            {donations && donations.summary ? (
              <div className="space-y-6">
                {/* Summary Cards - Only showing counts */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-green-50 p-4 rounded-xl border border-green-200">
                    <div className="text-2xl font-bold text-green-600 font-['Poppins']">
                      {donations.summary.completedCount}
                    </div>
                    <div className="text-sm text-green-700 font-['Roboto']">Completed</div>
                    <div className="text-xs text-green-600">donations</div>
                  </div>
                  
                  <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200">
                    <div className="text-2xl font-bold text-yellow-600 font-['Poppins']">
                      {donations.summary.pendingCount}
                    </div>
                    <div className="text-sm text-yellow-700 font-['Roboto']">Pending</div>
                    <div className="text-xs text-yellow-600">donations</div>
                  </div>
                  
                  <div className="bg-red-50 p-4 rounded-xl border border-red-200">
                    <div className="text-2xl font-bold text-red-600 font-['Poppins']">
                      {donations.summary.rejectedCount}
                    </div>
                    <div className="text-sm text-red-700 font-['Roboto']">Rejected</div>
                    <div className="text-xs text-red-600">donations</div>
                  </div>
                  
                  <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
                    <div className="text-2xl font-bold text-blue-600 font-['Poppins']">
                      {donations.summary.totalCount}
                    </div>
                    <div className="text-sm text-blue-700 font-['Roboto']">Total</div>
                    <div className="text-xs text-blue-600">donations</div>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-[#666666] font-['Roboto']">No donations yet.</p>
            )}
          </div>
          {/* Adoption History */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">Adoption History</h2>
            {adoptions.length === 0 ? (
              <p className="text-[#666666] font-['Roboto']">No adoptions yet.</p>
            ) : (
              <div className="space-y-4">
                {adoptions.map((adoption) => (
                  <div key={adoption._id} className="flex items-center space-x-3">
                    <Calendar className="h-5 w-5 text-[#6D9886]" />
                    <p className="text-[#333333] font-['Roboto']">
                      Adopted {adoption.petName} on {new Date(adoption.date).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
          {/* Medical Records */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-[#1C1C1C] mb-4 font-['Poppins']">Pet Medical Records</h2>
            {medicalRecords.length === 0 ? (
              <p className="text-[#666666] font-['Roboto']">No medical records yet.</p>
            ) : (
              <div className="space-y-4">
                {medicalRecords.map((record) => (
                  <div key={record._id} className="border-l-4 border-[#6D9886] pl-4">
                    <p className="font-semibold text-[#1C1C1C] font-['Poppins']">{record.recordType}</p>
                    <p className="text-sm text-[#666666] font-['Roboto']">
                      Date: {new Date(record.date).toLocaleDateString()}
                    </p>
                    <p className="text-sm text-[#666666] font-['Roboto']">Veterinarian: {record.veterinarian}</p>
                    <p className="text-sm text-[#666666] font-['Roboto']">Notes: {record.notes}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}