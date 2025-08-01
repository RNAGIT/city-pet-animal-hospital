// app/api/password-reset/route.js
import { connectToDatabase } from "@/lib/mongodb";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { sendResetEmail } from "@/lib/email"; // Optional, if using nodemailer

export async function POST(request) {
  try {
    const { email } = await request.json();
    const { db } = await connectToDatabase();
    const user = await db.collection("users").findOne({ email });
    if (!user) {
      return NextResponse.json({ error: "No user found with this email" }, { status: 404 });
    }

    // Generate reset token
    const token = Math.random().toString(36).slice(2);
    const resetTokenExpires = new Date(Date.now() + 3600000); // 1 hour expiry
    await db.collection("users").updateOne(
      { email },
      { $set: { resetToken: token, resetTokenExpires } }
    );

    // Send reset email (optional, requires nodemailer setup)
    await sendResetEmail(email, token);

    return NextResponse.json({ message: "Password reset link sent" }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "An error occurred" }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const { email, token, password } = await request.json();
    const { db } = await connectToDatabase();
    const user = await db.collection("users").findOne({
      email,
      resetToken: token,
      resetTokenExpires: { $gt: new Date() },
    });

    if (!user) {
      return NextResponse.json({ error: "Invalid or expired reset token" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await db.collection("users").updateOne(
      { email },
      { $set: { password: hashedPassword }, $unset: { resetToken: "", resetTokenExpires: "" } }
    );

    return NextResponse.json({ message: "Password reset successfully" }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "An error occurred" }, { status: 500 });
  }
}