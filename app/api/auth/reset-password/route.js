import { connectToDatabase } from "@/lib/mongodb";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function POST(request) {
  try {
    const { email, password, action } = await request.json();
    const { db } = await connectToDatabase();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    if (action === "check") {
      const user = await db.collection("users").findOne({ email });
      if (!user) {
        return NextResponse.json({ error: "No account found with this email address" }, { status: 404 });
      }
      return NextResponse.json({ 
        message: "Email verified", 
        user: { 
          id: user._id, 
          email: user.email, 
          name: user.name 
        } 
      }, { status: 200 });
    }

    if (action === "reset") {
      if (!password) {
        return NextResponse.json({ error: "Password is required" }, { status: 400 });
      }

      // Validate password strength
      const minLength = 8;
      const hasUpperCase = /[A-Z]/.test(password);
      const hasLowerCase = /[a-z]/.test(password);
      const hasNumbers = /\d/.test(password);
      const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

      if (password.length < minLength || !hasUpperCase || !hasLowerCase || !hasNumbers || !hasSpecialChar) {
        return NextResponse.json({ 
          error: "Password must be at least 8 characters long and contain uppercase, lowercase, number, and special character" 
        }, { status: 400 });
      }

      const hashedPassword = await bcrypt.hash(password, 12);
      const result = await db.collection("users").updateOne(
        { email },
        { 
          $set: { 
            password: hashedPassword,
            updatedAt: new Date()
          } 
        }
      );

      if (result.matchedCount === 0) {
        return NextResponse.json({ error: "No account found with this email address" }, { status: 404 });
      }

      return NextResponse.json({ 
        message: "Password reset successfully. You can now login with your new password." 
      }, { status: 200 });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json({ error: "Failed to process request. Please try again." }, { status: 500 });
  }
}