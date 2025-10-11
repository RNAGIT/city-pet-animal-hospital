const { NextResponse } = require("next/server");
const { connectToDatabase } = require("../../../lib/mongodb");

// Utility function to find user by email
async function findUserByEmail(users, email) {
  return await users.findOne({ email });
}

exports.POST = async function POST(request) {
  try {
    const { users } = await connectToDatabase();
    const { email, code } = await request.json();

    if (!email || !code) {
      console.error("Missing email or code:", { email, code });
      return NextResponse.json({ error: "Email and code are required" }, { status: 400 });
    }

    const user = await findUserByEmail(users, email);
    if (!user) {
      console.error("User not found:", email);
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.isVerified) {
      console.error("Email already verified:", email);
      return NextResponse.json({ error: "Email already verified" }, { status: 400 });
    }

    if (user.verificationCode !== code || user.codeExpires < new Date()) {
      console.error("Invalid or expired code for:", email, { code, expires: user.codeExpires });
      return NextResponse.json({ error: "Invalid or expired code" }, { status: 400 });
    }

    await users.updateOne(
      { email },
      {
        $set: { isVerified: true, status: "Active", updatedAt: new Date() },
        $unset: { verificationCode: "", codeExpires: "" },
      }
    );
    console.log("Email verified for:", email);

    return NextResponse.json({ message: "Email verified successfully" }, { status: 200 });
  } catch (error) {
    console.error("Verification error:", error);
    return NextResponse.json({ error: error.message || "Failed to verify email" }, { status: 500 });
  }
};