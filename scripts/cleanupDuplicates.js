import mongoose from 'mongoose';
import HealthActivity from './backend/models/HealthActivity.js';
import UserStats from './backend/models/UserStats.js';
import dotenv from 'dotenv';

dotenv.config({ path: './backend/.env' });

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/health_assistant';

async function cleanup() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for cleanup...');

    // 1. Cleanup HealthActivity Duplicates (same user and day)
    const activities = await HealthActivity.find().sort({ date: 1 });
    const seen = new Set();
    const toDelete = [];

    for (const act of activities) {
      if (!act.date) continue;
      const day = new Date(act.date).setHours(0, 0, 0, 0);
      const key = `${act.userId || 'mock'}-${day}`;
      if (seen.has(key)) {
        toDelete.push(act._id);
      } else {
        seen.add(key);
      }
    }

    if (toDelete.length > 0) {
      await HealthActivity.deleteMany({ _id: { $in: toDelete } });
      console.log(`Deleted ${toDelete.length} duplicate activities.`);
    } else {
      console.log('No duplicate activities found.');
    }

    // 2. Cleanup UserStats Duplicates (keep only one)
    const stats = await UserStats.find().sort({ updatedAt: -1 });
    if (stats.length > 1) {
      const idsToDelete = stats.slice(1).map(s => s._id);
      await UserStats.deleteMany({ _id: { $in: idsToDelete } });
      console.log(`Deleted ${idsToDelete.length} duplicate stats.`);
    } else {
      console.log('No duplicate stats found.');
    }

    console.log('Cleanup complete.');
    process.exit(0);
  } catch (err) {
    console.error('Cleanup failed:', err);
    process.exit(1);
  }
}

cleanup();
