import { MongoClient, ObjectId } from "mongodb";
import bcrypt from "bcryptjs";

let client;
let clientPromise;

// Log MONGODB_URI (partially masked for security)
const uri = process.env.MONGODB_URI;
if (uri) {
  // Extract username and db for diagnostics
  const match = uri.match(/mongodb\+srv:\/\/(.*?):(.*?)@.*?\/(.*?)\?/);
  const user = match ? match[1] : 'unknown';
  const dbName = match ? match[3] : 'unknown';
  console.log(`MONGODB_URI: mongodb+srv://${user}:****@.../${dbName}`);
} else {
  console.log('MONGODB_URI: Not loaded');
}

if (!process.env.MONGODB_URI) {
  throw new Error("Please add your MongoDB URI to .env.local");
}

const options = {
  connectTimeoutMS: 10000,
  serverSelectionTimeoutMS: 10000,
};

// Retry connection up to 3 times
async function connectWithRetry(maxRetries = 3, delay = 1000) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      client = new MongoClient(uri, options);
      return await client.connect();
    } catch (err) {
      console.error(`Connection attempt ${i + 1} failed:`, err);
      if (i < maxRetries - 1) {
        console.log(`Retrying in ${delay}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      } else {
        throw err;
      }
    }
  }
}

if (process.env.NODE_ENV === "development") {
  if (!global._mongoClientPromise) {
    global._mongoClientPromise = connectWithRetry().catch((err) => {
      console.error("MongoDB connection error:", err);
      throw err;
    });
  }
  clientPromise = global._mongoClientPromise;
} else {
  clientPromise = connectWithRetry().catch((err) => {
    console.error("MongoDB connection error:", err);
    throw err;
  });
}

export async function connectToDatabase() {
  try {
    const client = await clientPromise;
    const db = client.db("petcare");

    const users = db.collection("users");
    const pets = db.collection("pets");
    const donations = db.collection("donations");
    const adoptions = db.collection("adoptions");
    const adoptionApplications = db.collection("adoption_applications");
    const medicalRecords = db.collection("medical_records");

    // Seed super admin user if not exists
    const superAdminEmail = "samithamadhushanka123@gmail.com";
    const superAdminExists = await users.findOne({ email: superAdminEmail });
    const hashedPassword = await bcrypt.hash("samitha123", 10);
    if (!superAdminExists) {
      await users.insertOne({
        email: superAdminEmail,
        password: hashedPassword,
        role: "superAdmin",
        name: "Samitha Madhushanka",
        phone: "",
        createdAt: new Date(),
        lastLogin: null,
        status: "Active",
      });
      console.log("Super admin seeded successfully");
    } else {
      // Always update the password to ensure it matches
      await users.updateOne(
        { email: superAdminEmail },
        { $set: { password: hashedPassword } }
      );
      console.log("Super admin password updated and verified.");
    }

    return { client, db, users, pets, donations, adoptions, adoptionApplications, medicalRecords };
  } catch (error) {
    console.error("Failed to connect to database:", error instanceof Error ? error.message : String(error));
    console.error("Full error object:", error);
    if (error instanceof Error && error.name === "MongoServerError" && (error as any).code === 8000) {
      console.error("MongoDB Atlas authentication failed. Suggestions:");
      console.error("- Double-check your username and password in the connection string.");
      console.error("- Ensure the user has access to the 'petcare' database in Atlas.");
      console.error("- If your password contains special characters, ensure it is URL-encoded.");
      console.error("- Make sure your IP is whitelisted in Atlas Network Access.");
      console.error("- Try connecting with mongosh using the same URI to verify credentials.");
    }
    throw error;
  }
}

export { ObjectId };