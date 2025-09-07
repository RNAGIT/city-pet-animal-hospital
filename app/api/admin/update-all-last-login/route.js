// app/api/admin/update-all-last-login/route.js
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user.role !== "superAdmin" && session.user.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { db } = await connectToDatabase();
    const usersCollection = db.collection("users");
    
    // Get all users
    const users = await usersCollection.find({}).toArray();
    
    // Update each user with a sample last login date
    const updates = [];
    for (const user of users) {
      // Generate a random last login date within the last 30 days
      const now = new Date();
      const randomDaysAgo = Math.floor(Math.random() * 30);
      const randomHoursAgo = Math.floor(Math.random() * 24);
      const randomMinutesAgo = Math.floor(Math.random() * 60);
      
      const lastLogin = new Date(now.getTime() - 
        (randomDaysAgo * 24 * 60 * 60 * 1000) - 
        (randomHoursAgo * 60 * 60 * 1000) - 
        (randomMinutesAgo * 60 * 1000)
      );
      
      updates.push({
        updateOne: {
          filter: { _id: user._id },
          update: { $set: { lastLogin: lastLogin } }
        }
      });
    }
    
    // Execute all updates
    const result = await usersCollection.bulkWrite(updates);
    
    return NextResponse.json({ 
      message: `Updated last login for ${result.modifiedCount} users`,
      modifiedCount: result.modifiedCount
    }, { status: 200 });
    
  } catch (error) {
    console.error("Error updating last login for all users:", error);
    return NextResponse.json({ error: "Failed to update last login" }, { status: 500 });
  }
}