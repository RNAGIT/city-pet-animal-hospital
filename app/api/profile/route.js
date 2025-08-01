import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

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
  const donations = await db.collection("donations").find({ userId }).toArray();
  const adoptions = await db.collection("adoptions").find({ userId }).toArray();
  const petIds = pets.map((pet) => pet._id.toString());
  const medicalRecords = await db.collection("medical_records").find({ petId: { $in: petIds } }).toArray();

  return NextResponse.json({ user, pets, donations, adoptions, medicalRecords });
}