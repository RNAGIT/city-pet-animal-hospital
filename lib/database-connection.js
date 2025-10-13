import mongoose from 'mongoose';

class DatabaseConnection {
  constructor() {
    this.connection = null;
    this.isConnected = false;
  }

  async connect() {
    if (this.isConnected && this.connection) {
      return this.connection;
    }

    try {
      if (!process.env.MONGODB_URI) {
        throw new Error('MONGODB_URI environment variable is required');
      }

      const options = {
        bufferCommands: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
        family: 4,
        // Ensure consistent timezone handling
        useNewUrlParser: true,
        useUnifiedTopology: true
      };

      this.connection = await mongoose.connect(process.env.MONGODB_URI, options);
      this.isConnected = true;
      
      console.log('✅ Connected to MongoDB');
      console.log(`📍 Database: ${this.connection.connection.db.databaseName}`);
      console.log(`🌐 Host: ${this.connection.connection.host}`);
      
      return this.connection;
    } catch (error) {
      console.error('❌ MongoDB connection failed:', error.message);
      this.isConnected = false;
      throw error;
    }
  }

  async disconnect() {
    if (this.connection) {
      await mongoose.disconnect();
      this.connection = null;
      this.isConnected = false;
      console.log('🔌 Disconnected from MongoDB');
    }
  }

  getConnection() {
    return this.connection;
  }

  isConnectedToDB() {
    return this.isConnected && this.connection && mongoose.connection.readyState === 1;
  }

  // Get database info for debugging
  getDatabaseInfo() {
    if (!this.connection) {
      return null;
    }

    return {
      databaseName: this.connection.connection.db.databaseName,
      host: this.connection.connection.host,
      port: this.connection.connection.port,
      readyState: mongoose.connection.readyState,
      isConnected: this.isConnected
    };
  }
}

// Create singleton instance
const dbConnection = new DatabaseConnection();

export default dbConnection;
