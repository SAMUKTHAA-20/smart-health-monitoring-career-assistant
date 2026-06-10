import mongoose from 'mongoose';

const healthActivitySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  date: { type: Date, default: Date.now },
  waterIntake: { type: Number, default: 0 }, // in glasses or ml
  steps: { type: Number, default: 0 },
  diet: {
    breakfast: { type: String, default: 'Healthy', enum: ['Healthy', 'Medium', 'Junk', 'None'] },
    lunch: { type: String, default: 'Healthy', enum: ['Healthy', 'Medium', 'Junk', 'None'] },
    dinner: { type: String, default: 'Healthy', enum: ['Healthy', 'Medium', 'Junk', 'None'] }
  },
  screenTime: { type: Number, default: 0 }, // minutes
  mood: { type: String, default: 'Medium', enum: ['Low', 'Medium', 'High'] },
  exercise: {
    type: { type: String, default: 'None', enum: ['Walk', 'Gym', 'Yoga', 'None'] },
    duration: { type: Number, default: 0 } // minutes
  },
  vitals: {
    heartRate: { type: Number },
    oxygen: { type: Number },
    stressLevel: { type: String },
    photo: { type: String } // Base64 string
  },
  emergencyAlert: { type: Boolean, default: false },
  pointsEarned: { type: Number, default: 0 }
}, { timestamps: true });

// Ensure unique record per user per day
healthActivitySchema.index({ userId: 1, date: 1 }, { unique: true });

export default mongoose.model('HealthActivity', healthActivitySchema);
