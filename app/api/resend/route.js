import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import User from "@/lib/models/User.js";
import { connectToDatabase } from "@/lib/mongodb";

export async function POST(request) {
  try {
    await connectToDatabase();
    const { email } = await request.json();
    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }
    const user = await User.findByEmail(email);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    if (user.isVerified) {
      return NextResponse.json({ error: "Email already verified" }, { status: 400 });
    }

    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const codeExpires = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    await User.findByIdAndUpdate(user._id, { verificationCode, codeExpires });

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASSWORD }
    });
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: "Resend Verification Code - City Pet Animal Hospital",
      html: `
        <h1>Verification Code</h1>
        <p>Please use the following code to verify your email:</p>
        <h2 style="color: #6D9886;">${verificationCode}</h2>
        <p>This code expires in 5 minutes.</p>
        <p>Click <a href="http://localhost:3000/verify?email=${encodeURIComponent(email)}">here</a> to verify.</p>
      `
    };

    await transporter.sendMail(mailOptions);
    return NextResponse.json({ message: "Verification code resent" }, { status: 200 });
  } catch (error) {
    console.error("Resend error:", error);
    return NextResponse.json({ error: error.message || "Failed to resend code" }, { status: 500 });
  }
}