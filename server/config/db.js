import mongoose from 'mongoose';

/**
 * Connect to MongoDB database
 * Includes graceful connection error handling so the server can run
 * even in offline/demo mode if MongoDB service isn't started yet.
 */
export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(
      process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/qrshield_ai',
      { serverSelectionTimeoutMS: 2000 } // Don't hang for 30s if local MongoDB isn't running
    );
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.warn(`⚠️  MongoDB Connection Notice: ${error.message}`);
    console.warn('ℹ️  Server will continue running in memory/demo mode until MongoDB is connected.');
    return false;
  }
};
