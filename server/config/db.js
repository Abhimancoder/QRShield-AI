import mongoose from 'mongoose';

/**
 * Connect to MongoDB database
 * Includes graceful connection error handling and serverless optimization:
 * skips slow localhost connection attempts inside serverless runtimes when
 * no remote MONGODB_URI is configured, engaging the In-Memory Standby Store instantly.
 */
export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return true;
  }

  const uri = process.env.MONGODB_URI;
  const isServerless = Boolean(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);
  const isLocalUri = !uri || uri.includes('127.0.0.1') || uri.includes('localhost');

  if (isServerless && isLocalUri) {
    return false;
  }

  try {
    const conn = await mongoose.connect(
      uri || 'mongodb://127.0.0.1:27017/qrshield_ai',
      { serverSelectionTimeoutMS: 2000 }
    );
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.warn(`⚠️  MongoDB Connection Notice: ${error.message}`);
    console.warn('ℹ️  Server will continue running in memory/demo mode until MongoDB is connected.');
    return false;
  }
};
