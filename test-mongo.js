const { MongoClient } = require("mongodb");

const uri = "mongodb+srv://citypet:citypet3469@cluster0.nopaest.mongodb.net/petcare?retryWrites=true&w=majority&appName=Cluster0"; // Paste your MONGODB_URI
async function testConnection() {
  const client = new MongoClient(uri, {
    connectTimeoutMS: 10000,
    serverSelectionTimeoutMS: 10000,
  });
  try {
    await client.connect();
    console.log("Connected to MongoDB");
    const db = client.db("petcare");
    await db.collection("users").findOne();
    console.log("Queried users collection successfully");
  } catch (err) {
    console.error("Connection error:", err);
  } finally {
    await client.close();
  }
}
testConnection();