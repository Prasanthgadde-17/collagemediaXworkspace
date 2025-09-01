import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/prof_path_pro';
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || 'prof_path_pro';

let isConnected = false;

export const connectMongoDB = async (): Promise<void> => {
  try {
    if (isConnected) {
      console.log('MongoDB already connected');
      return;
    }

    const conn = await mongoose.connect(MONGODB_URI, {
      dbName: MONGODB_DB_NAME,
      // Connection options for better error handling
      serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
      socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
      bufferCommands: false, // Disable mongoose buffering
      bufferMaxEntries: 0, // Disable mongoose buffering
    });

    isConnected = true;
    console.log(`✅ MongoDB connected successfully to: ${conn.connection.host}`);
    console.log(`📊 Database: ${conn.connection.name}`);
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    console.error('💡 For development, you can either:');
    console.error('   1. Install MongoDB locally: https://docs.mongodb.com/manual/installation/');
    console.error('   2. Use MongoDB Atlas (cloud): https://www.mongodb.com/atlas');
    console.error('   3. Use Docker: docker run -d -p 27017:27017 mongo:latest');
    console.error('   4. For testing purposes, the server will continue with limited functionality');

    // Don't throw error, allow server to start with degraded functionality
    console.warn('⚠️  Server starting with MongoDB connection failed - some features may not work');
    isConnected = false;
  }
};

export const disconnectMongoDB = async (): Promise<void> => {
  try {
    await mongoose.disconnect();
    isConnected = false;
    console.log('✅ MongoDB disconnected successfully');
  } catch (error) {
    console.error('❌ MongoDB disconnection error:', error);
    throw error;
  }
};

export const getConnectionStatus = () => {
  return {
    isConnected: mongoose.connection.readyState === 1,
    readyState: mongoose.connection.readyState,
    host: mongoose.connection.host,
    database: mongoose.connection.name,
    collections: Object.keys(mongoose.connection.collections || {})
  };
};

// Handle connection events
mongoose.connection.on('connected', () => {
  console.log('🔗 Mongoose connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('🔌 Mongoose disconnected from MongoDB');
  isConnected = false;
});

// Handle application termination
process.on('SIGINT', async () => {
  await disconnectMongoDB();
  process.exit(0);
});

export default mongoose;
