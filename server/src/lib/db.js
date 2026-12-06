import mongoose from 'mongoose';
import { config } from './config.js';

export const dbReady = () => mongoose.connection.readyState === 1;

export async function connectDb() {
  if (!config.mongoUri) {
    console.log('[db] MONGO_URI not set -> using in-memory data from shared/items.json');
    return false;
  }
  try {
    await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 5000 });
    console.log('[db] MongoDB connected');
    return true;
  } catch (err) {
    console.warn('[db] MongoDB unavailable, falling back to in-memory data:', err.message);
    return false;
  }
}
