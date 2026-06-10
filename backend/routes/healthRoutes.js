import express from 'express';
import HealthActivity from '../models/HealthActivity.js';
import UserStats from '../models/UserStats.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply auth protection to all health routes
router.use(protect);

// Helper to update streaks and stats atomically
const updateStats = async (userId, io) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let stats = await UserStats.findOneAndUpdate(
    { userId: userId },
    { $setOnInsert: { lastActive: today, currentStreak: 0, longestStreak: 0, points: 0, badges: [] } },
    { upsert: true, new: true }
  );

  const lastActiveDate = new Date(stats.lastActive);
  lastActiveDate.setHours(0, 0, 0, 0);

  const diffDays = Math.floor(Math.abs(today - lastActiveDate) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    stats.currentStreak += 1;
    if (stats.currentStreak > stats.longestStreak) stats.longestStreak = stats.currentStreak;
  } else if (diffDays > 1) {
    stats.currentStreak = 1; // Start new streak instead of 0
  } else if (stats.currentStreak === 0) {
    stats.currentStreak = 1; // Initialize first streak
  }

  stats.lastActive = today;
  await stats.save();
  
  if (io) io.to(userId.toString()).emit('statsUpdate', stats);
  return stats;
};

// Admin route to get all user data
router.get('/all-users', async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: "Access denied. Admins only." });
  }
  try {
    const activities = await HealthActivity.find().populate('userId', 'name email').sort({ date: -1 });
    res.json(activities);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update specific user meta (e.g., emergency contacts)
router.put('/contacts', async (req, res) => {
  try {
    const { contacts } = req.body;
    req.user.emergencyContacts = contacts;
    await req.user.save();
    res.json({ success: true, contacts: req.user.emergencyContacts });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get today's activity
router.get('/today', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const userId = req.user._id;
    
    let activity = await HealthActivity.findOneAndUpdate(
      { userId, date: today },
      { $setOnInsert: { waterIntake: 0, steps: 0, diet: { breakfast: 'None', lunch: 'None', dinner: 'None' }, screenTime: 0, exercise: { type: 'None', duration: 0 }, mood: 'Medium', pointsEarned: 0 } },
      { upsert: true, new: true }
    );
    
    const stats = await updateStats(userId, req.io);
    res.json({ ...activity.toObject(), stats });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get last 7 days of activity
router.get('/history', async (req, res) => {
  try {
    const userId = req.user._id;
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const history = await HealthActivity.find({
      userId,
      date: { $gte: sevenDaysAgo }
    }).sort({ date: 1 });

    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update activity with real-time sync
router.put('/update', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const userId = req.user._id;
    const { waterIntake, steps, diet, screenTime, exercise, mood } = req.body;
    
    const currentActivity = await HealthActivity.findOne({ userId, date: today });
    const oldPoints = currentActivity?.pointsEarned || 0;

    let points = (waterIntake || 0) * 5;
    if (exercise && exercise.type !== 'None') points += 20;
    if (diet) {
      if (diet.breakfast === 'Healthy') points += 10;
      if (diet.lunch === 'Healthy') points += 10;
      if (diet.dinner === 'Healthy') points += 10;
    }

    const activity = await HealthActivity.findOneAndUpdate(
      { userId, date: today },
      { 
        $set: { waterIntake, steps, diet, screenTime, exercise, mood, pointsEarned: points } 
      },
      { upsert: true, new: true }
    );

    const stats = await updateStats(userId, null);
    // Correctly apply delta points
    stats.points += (points - oldPoints); 
    await stats.save();

    // Broadcast update only to the specific user's room
    req.io.to(userId.toString()).emit('healthUpdate', { ...activity.toObject(), stats });

    res.json({ ...activity.toObject(), stats });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Save vitals from Face Scan and trigger SOS if critical
router.post('/vitals', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const userId = req.user._id;
    const { heartRate, oxygen, stressLevel, photo } = req.body;

    // Emergency Detection
    let emergencyAlert = false;
    let emergencyMsg = "";
    if (heartRate > 120 || heartRate < 45) {
      emergencyAlert = true;
      emergencyMsg = `Critical Heart Rate Detected: ${heartRate} BPM.`;
    }
    if (oxygen < 91) {
      emergencyAlert = true;
      emergencyMsg += ` Critical Oxygen Level: ${oxygen}%.`;
    }

    const activity = await HealthActivity.findOneAndUpdate(
      { userId, date: today },
      { 
        $set: { 
          vitals: { heartRate, oxygen, stressLevel, photo },
          emergencyAlert 
        },
        $setOnInsert: { 
          waterIntake: 0, 
          steps: 0, 
          diet: { breakfast: 'None', lunch: 'None', dinner: 'None' }, 
          screenTime: 0, 
          exercise: { type: 'None', duration: 0 }, 
          mood: 'Medium', 
          pointsEarned: 0 
        }
      },
      { upsert: true, new: true }
    );

    if (emergencyAlert) {
      // Broadcast High-Priority Emergency SOS via Socket.io
      req.io.to(userId.toString()).emit('emergencySOS', {
        message: `🚨 EMERGENCY ALERT: ${emergencyMsg}`,
        vitals: { heartRate, oxygen },
        time: new Date()
      });
    }

    res.json({ success: true, activity });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Emergency SOS Trigger
router.post('/emergency', async (req, res) => {
  try {
    const { healthData, location } = req.body;
    const userId = req.user._id;

    // Log the emergency event
    const activity = await HealthActivity.findOneAndUpdate(
      { userId, date: new Date().setHours(0,0,0,0) },
      { $set: { emergencyAlert: true } },
      { upsert: true, new: true }
    );

    // Broadcast SOS via Socket.io
    req.io.to(userId.toString()).emit('emergencySOS', {
      message: `🚨 MANUAL SOS ALERT TRIGGERED!`,
      healthData,
      location,
      time: new Date()
    });

    res.json({ success: true, message: "Emergency alert processed successfully." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
