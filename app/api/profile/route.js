import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import connectToMongoose from '@/lib/mongoose';
import Donation from '@/lib/models/Donation';

export async function GET(request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { db } = await connectToDatabase();
  const user = await db.collection("users").findOne({ email: session.user.email });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const userId = user._id.toString();
  const pets = await db.collection("pets").find({ ownerId: userId }).toArray();
  const adoptions = await db.collection("adoptions").find({ userId }).toArray();
  const petIds = pets.map((pet) => pet._id.toString());
  const medicalRecords = await db.collection("medical_records").find({ petId: { $in: petIds } }).toArray();

  // Fetch donation data using the same structure as donation page
  let donationData = null;
  try {
    await connectToMongoose();
    const userEmail = session.user.email;
    const userDonations = await Donation.find({ email: userEmail }).sort({ submittedAt: -1 });

    // Calculate totals by status
    const completedDonations = userDonations.filter(d => d.status === 'accepted');
    const pendingDonations = userDonations.filter(d => d.status === 'pending');
    const rejectedDonations = userDonations.filter(d => d.status === 'rejected');

    // Get last 10 donations
    const recentDonations = userDonations.slice(0, 10);

    donationData = {
      summary: {
        completedCount: completedDonations.length,
        pendingCount: pendingDonations.length,
        rejectedCount: rejectedDonations.length,
        totalCount: userDonations.length
      },
      recentDonations: recentDonations.map(donation => ({
        id: donation._id,
        amount: donation.amount,
        category: donation.category,
        status: donation.status,
        submittedAt: donation.submittedAt,
        donationType: donation.donationType,
        items: donation.items
      }))
    };
  } catch (error) {
    console.error('Error fetching donation data:', error);
    donationData = {
      summary: {
        completedCount: 0,
        pendingCount: 0,
        rejectedCount: 0,
        totalCount: 0
      },
      recentDonations: []
    };
  }

  return NextResponse.json({ user, pets, donations: donationData, adoptions, medicalRecords });
}