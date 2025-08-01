const { connectToDatabase } = require('../lib/mongodb');
const bcrypt = require('bcryptjs');

async function createSuperAdmin() {
  try {
    const { db } = await connectToDatabase();
    
    // Check if super admin already exists
    const existingAdmin = await db.collection("users").findOne({ role: "superAdmin" });
    
    if (existingAdmin) {
      console.log("Super admin already exists:", existingAdmin.email);
      return;
    }
    
    // Create super admin user
    const hashedPassword = await bcrypt.hash("admin123", 12);
    
    const superAdmin = {
      name: "Super Administrator",
      email: "admin@petcare.com",
      password: hashedPassword,
      role: "superAdmin",
      status: "Active",
      department: "Administration",
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const result = await db.collection("users").insertOne(superAdmin);
    
    console.log("Super admin created successfully!");
    console.log("Email: admin@petcare.com");
    console.log("Password: admin123");
    console.log("User ID:", result.insertedId);
    
  } catch (error) {
    console.error("Error creating super admin:", error);
  } finally {
    process.exit(0);
  }
}

createSuperAdmin(); 