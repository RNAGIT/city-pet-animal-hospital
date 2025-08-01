const { connectToDatabase } = require('../lib/mongodb');
const bcrypt = require('bcryptjs');

async function testPasswordReset() {
  try {
    const { db } = await connectToDatabase();
    
    // Test email
    const testEmail = "test@petcare.com";
    
    // Check if test user exists
    let user = await db.collection("users").findOne({ email: testEmail });
    
    if (!user) {
      console.log("Creating test user...");
      const hashedPassword = await bcrypt.hash("oldpassword123", 12);
      
      const testUser = {
        name: "Test User",
        email: testEmail,
        password: hashedPassword,
        role: "user",
        status: "Active",
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      await db.collection("users").insertOne(testUser);
      console.log("Test user created successfully!");
    } else {
      console.log("Test user already exists");
    }
    
    // Test password reset
    console.log("\nTesting password reset functionality...");
    
    // Step 1: Check email exists
    const checkResponse = await fetch("http://localhost:3000/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: testEmail, action: "check" })
    });
    
    const checkData = await checkResponse.json();
    console.log("Email check result:", checkData);
    
    if (checkResponse.ok) {
      // Step 2: Reset password
      const newPassword = "NewPassword123!";
      const resetResponse = await fetch("http://localhost:3000/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          email: testEmail, 
          password: newPassword, 
          action: "reset" 
        })
      });
      
      const resetData = await resetResponse.json();
      console.log("Password reset result:", resetData);
      
      if (resetResponse.ok) {
        // Step 3: Verify password was changed
        const updatedUser = await db.collection("users").findOne({ email: testEmail });
        const isPasswordValid = await bcrypt.compare(newPassword, updatedUser.password);
        
        console.log("Password verification:", isPasswordValid ? "SUCCESS" : "FAILED");
        console.log("Test completed successfully!");
      }
    }
    
  } catch (error) {
    console.error("Test error:", error);
  } finally {
    process.exit(0);
  }
}

testPasswordReset(); 