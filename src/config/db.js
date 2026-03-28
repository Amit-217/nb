import mongoose from 'mongoose';
import TaskUpdate from '../models/taskUpdateModel.js';

export const connectDB = async () => {
  const uri = process.env.MONGO_URI || process.env.MONGO_URL;

  if (!uri) {
    throw new Error('MONGO_URI is not set in environment');
  }

  try {
    await mongoose.connect(uri);
    console.log('MongoDB connected');

    // Keep task update storage aligned with the current schema.
    // This removes any stale unique index that may still block follow-up messages.
    try {
      await TaskUpdate.syncIndexes();
    } catch (syncErr) {
      console.warn('TaskUpdate index sync skipped:', syncErr.message);
    }
  } catch (err) {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  }
};
