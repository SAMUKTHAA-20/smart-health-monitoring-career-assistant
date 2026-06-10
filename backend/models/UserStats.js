import mongoose from 'mongoose';

const userStatsSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  points: { type: Number, default: 0 },
  currentStreak: { type: Number, default: 0 },
  longestStreak: { type: Number, default: 0 },
  lastActive: { type: Date, default: Date.now },
  badges: [{ type: String }]
}, { timestamps: true });

// Ensure unique record per user
userStatsSchema.index({ userId: 1 }, { unique: true });

export default mongoose.model('UserStats', userStatsSchema);
