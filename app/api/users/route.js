const { NextResponse } = require("next/server");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
const { connectToDatabase } = require("../../../lib/mongodb");

// Utility function to find user by email
async function findUserByEmail(users, email) {
  return await users.findOne({ email });
}

exports.POST = async function POST(request) {
  try {
    const { users } = await connectToDatabase();
    const { name, email, phone, password } = await request.json();

    // Validate inputs
    if (!name || !email || !password) {
      console.error("Missing required fields:", { name, email, password });
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
      console.error("Invalid email format:", email);
      return NextResponse.json({ error: "Invalid email format" }, { status: 400 });
    }
    if (phone && !/^(\+\d{1,3}[- ]?)?\d{10}$/.test(phone)) {
      console.error("Invalid phone number format:", phone);
      return NextResponse.json({ error: "Invalid phone number format" }, { status: 400 });
    }
    if (password.length < 8) {
      console.error("Password too short:", password.length);
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
    }

    const existingUser = await findUserByEmail(users, email);
    if (existingUser) {
      console.error("Email already exists:", email);
      return NextResponse.json({ error: "Email already exists" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const codeExpires = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    const user = {
      name,
      email,
      phone: phone || "",
      password: hashedPassword,
      verificationCode,
      codeExpires,
      isVerified: false,
      status: "Inactive",
      role: "user",
      failedLoginAttempts: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastLogin: null,
    };
    await users.insertOne(user);
    console.log("User created:", email);

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: "Verify Your Email - City Pet Animal Hospital",
      html: `
        <h1>Verification Code</h1>
        <p>Please use the following code to verify your email:</p>
        <h2 style="color: #6D9886;">${verificationCode}</h2>
        <p>This code expires in 5 minutes.</p>
        <p>Click <a href="http://localhost:3000/verify?email=${encodeURIComponent(email)}">here</a> to verify.</p>
      `,
    };
    await transporter.sendMail(mailOptions);
    console.log("Verification email sent to:", email);

    return NextResponse.json(
      { message: "User created, please check your email to verify your account within 5 minutes" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json({ error: error.message || "Failed to create user" }, { status: 500 });
  }
};