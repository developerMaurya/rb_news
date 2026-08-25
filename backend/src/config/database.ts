import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const ATLAS_URI = 'mongodb+srv://ethersoftware:ethersoftware@cluster0.ane4omy.mongodb.net/jansanvad?appName=Cluster0';
const LOCAL_URI = 'mongodb://127.0.0.1:27017/jansanvad';
const PRIMARY_URI = process.env.MONGODB_URI || ATLAS_URI;

/**
 * Connects to MongoDB with automated fallback resilience.
 */
export const connectDatabase = async (retries = 3, delayMs = 1500): Promise<typeof mongoose> => {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  // 1. Try Primary URI (local or Atlas)
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const conn = await mongoose.connect(PRIMARY_URI, {
        autoIndex: true,
        serverSelectionTimeoutMS: 10000,
        connectTimeoutMS: 10000,
        socketTimeoutMS: 45000,
        family: 4, // Force IPv4 to resolve Windows OpenSSL TLS internal error on MongoDB Atlas
      });

      console.log(`✅ MongoDB Connected: ${conn.connection.host} | DB: ${conn.connection.name}`);
      return conn;
    } catch (error: unknown) {
      const err = error as Error;
      console.warn(`⚠️ MongoDB Connection Attempt ${attempt}/${retries} Failed (${PRIMARY_URI}):`, err.message || err);

      if (attempt < retries) {
        console.log(`🔄 Retrying connection in ${delayMs / 1000}s...`);
        await new Promise((res) => setTimeout(res, delayMs));
      }
    }
  }

  // 2. Fallback to Local MongoDB if Primary URI (e.g. Atlas) failed
  if (PRIMARY_URI !== LOCAL_URI) {
    console.log(`⚠️ Primary MongoDB Atlas connection failed. Falling back to Local MongoDB: ${LOCAL_URI}...`);
    try {
      const conn = await mongoose.connect(LOCAL_URI, {
        autoIndex: true,
        serverSelectionTimeoutMS: 10000,
        family: 4,
      });
      console.log(`✅ Fallback MongoDB Connected: ${conn.connection.host} | DB: ${conn.connection.name}`);
      return conn;
    } catch (fallbackErr: any) {
      console.error(`❌ Local Fallback Connection Failed: ${fallbackErr.message}`);
    }
  }

  console.error('❌ Could not connect to any MongoDB instance. Please start your local MongoDB server.');
  process.exit(1);
};

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️ MongoDB disconnected.');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB Connection Event Error:', err.message || err);
});

export const closeDatabase = async (): Promise<void> => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
    console.log('🔌 MongoDB connection closed gracefully.');
  }
};
