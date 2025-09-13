// app/api/admin/users/route.js
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import bcrypt from "bcryptjs";

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user.role !== "superAdmin" && session.user.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { db } = await connectToDatabase();
    const users = await db.collection("users").find({}).toArray();

    return NextResponse.json({ users });
  } catch (error) {
    console.error("GET /api/admin/users error:", error);
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user.role !== "superAdmin" && session.user.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name, email, role, department } = await request.json();
    const { db } = await connectToDatabase();

    // Role-based restrictions for creating users
    if (session.user.role === "admin" && role === "superAdmin") {
      return NextResponse.json({ error: "Admins cannot create super admin accounts" }, { status: 403 });
    }

    // Check if user already exists
    const existingUser = await db.collection("users").findOne({ email });
    if (existingUser) {
      return NextResponse.json({ error: "User with this email already exists" }, { status: 400 });
    }

    // Generate a random password
    const randomPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).toUpperCase().slice(-4) + "!1";
    const hashedPassword = await bcrypt.hash(randomPassword, 10);

    const newUser = {
      name,
      email,
      password: hashedPassword,
      role: role || "user",
      department: department || "",
      status: "Active",
      createdAt: new Date(),
      lastLogin: null,
    };

    const result = await db.collection("users").insertOne(newUser);

    // Return the user data without password
    const { password, ...userData } = newUser;
    return NextResponse.json({ 
      message: "User created successfully", 
      user: { ...userData, _id: result.insertedId },
      tempPassword: randomPassword // Only for admin to share with new user
    }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/users error:", error);
    return NextResponse.json({ error: "Failed to create user" }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user.role !== "superAdmin" && session.user.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { db } = await connectToDatabase();

    // Handle bulk actions
    if (body.userIds && body.action) {
      const { userIds, action } = body;
      const objectIds = userIds.map(id => new ObjectId(id));
      
      let updateData = {};
      switch (action) {
        case "activate":
          updateData = { status: "Active" };
          break;
        case "deactivate":
          updateData = { status: "Inactive" };
          break;
        default:
          return NextResponse.json({ error: "Invalid action" }, { status: 400 });
      }

      const result = await db.collection("users").updateMany(
        { _id: { $in: objectIds } },
        { $set: updateData }
      );

      return NextResponse.json({ 
        message: `Successfully ${action}d ${result.modifiedCount} users` 
      }, { status: 200 });
    }

    // Handle single user update
    const { userId, name, email, role, status, department } = body;
    
    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 });
    }

    // Get the user being updated to check their current role
    const userToUpdate = await db.collection("users").findOne({ _id: new ObjectId(userId) });
    if (!userToUpdate) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Role change restrictions
    if (role !== undefined && role !== userToUpdate.role) {
      // Admins can only promote users to admin, not to superAdmin
      if (session.user.role === "admin" && role === "superAdmin") {
        return NextResponse.json({ error: "Admins cannot promote users to super admin" }, { status: 403 });
      }
      
      // Admins cannot demote other admins or super admins
      if (session.user.role === "admin" && (userToUpdate.role === "admin" || userToUpdate.role === "superAdmin")) {
        return NextResponse.json({ error: "Admins cannot modify other admin or super admin accounts" }, { status: 403 });
      }
      
      // Prevent demoting super admins
      if (userToUpdate.role === "superAdmin" && role !== "superAdmin") {
        return NextResponse.json({ error: "Cannot demote super admin" }, { status: 403 });
      }
    }

    const updateFields = {};
    if (name !== undefined) updateFields.name = name;
    if (email !== undefined) updateFields.email = email;
    if (role !== undefined) updateFields.role = role;
    if (status !== undefined) updateFields.status = status;
    if (department !== undefined) updateFields.department = department;

    // Check if email is being changed and if it already exists
    if (email) {
      const existingUser = await db.collection("users").findOne({ 
        email, 
        _id: { $ne: new ObjectId(userId) } 
      });
      if (existingUser) {
        return NextResponse.json({ error: "Email already exists" }, { status: 400 });
      }
    }

    const result = await db.collection("users").updateOne(
      { _id: new ObjectId(userId) },
      { $set: updateFields }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "User updated successfully" }, { status: 200 });
  } catch (error) {
    console.error("PUT /api/admin/users error:", error);
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user.role !== "superAdmin" && session.user.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { userId } = await request.json();
    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 });
    }

    const { db } = await connectToDatabase();
    
    // Check if user exists and get their role
    const user = await db.collection("users").findOne({ _id: new ObjectId(userId) });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Role-based deletion restrictions
    if (user.role === "superAdmin") {
      return NextResponse.json({ error: "Cannot delete super admin" }, { status: 400 });
    }
    
    // Admins cannot delete other admins
    if (session.user.role === "admin" && user.role === "admin") {
      return NextResponse.json({ error: "Admins cannot delete other admin accounts" }, { status: 403 });
    }

    const result = await db.collection("users").deleteOne({ _id: new ObjectId(userId) });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "User deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/admin/users error:", error);
    return NextResponse.json({ error: "Failed to delete user" }, { status: 500 });
  }
}