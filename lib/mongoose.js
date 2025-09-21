import mongoose from 'mongoose';

if (!process.env.MONGODB_URI) {
  throw new Error('Please add your MongoDB URI to .env.local');
}

const uri = process.env.MONGODB_URI;
const options = {
  bufferCommands: false,
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  family: 4
};

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function connectToMongoose() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, options).then((mongoose) => {
      console.log('✅ Connected to MongoDB via Mongoose');
      return mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    console.error('❌ MongoDB connection failed:', e.message);
    
    // Provide helpful error messages
    if (e.message.includes('IP')) {
      console.error('💡 Solution: Add your IP address to MongoDB Atlas Network Access whitelist');
    } else if (e.message.includes('authentication')) {
      console.error('💡 Solution: Check your MongoDB username and password in MONGODB_URI');
    } else if (e.message.includes('MONGODB_URI')) {
      console.error('💡 Solution: Add MONGODB_URI to your .env.local file');
    }
    
    throw e;
  }

  return cached.conn;
}

export default connectToMongoose;
