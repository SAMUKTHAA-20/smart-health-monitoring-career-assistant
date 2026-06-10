import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const HealthContext = createContext();

export const useHealth = () => useContext(HealthContext);

export const HealthProvider = ({ children }) => {
  const { user } = useAuth();
  const socketRef = useRef(null);
  const [healthData, setHealthData] = useState({ 
    waterIntake: 0, 
    steps: 0,
    diet: { breakfast: 'None', lunch: 'None', dinner: 'None' },
    screenTime: 0,
    exercise: { type: 'None', duration: 0 },
    mood: 'Medium'
  });
  const [stats, setStats] = useState({ points: 0, currentStreak: 0, longestStreak: 0, badges: [] });
  const [alerts, setAlerts] = useState([]);
  const [history, setHistory] = useState([]); // Support multiple undos
  const [emergencyContacts, setEmergencyContacts] = useState(user?.emergencyContacts || []);
  const [showSOS, setShowSOS] = useState(false);
  const [emergencyPhone, setEmergencyPhone] = useState(() => {
    // Check localStorage for saved emergency number
    return localStorage.getItem('emergencyPhone') || '';
  });

  useEffect(() => {
    if (user) {
      // Lazily create socket only when user is logged in
      if (!socketRef.current) {
        socketRef.current = io('http://localhost:5001', { autoConnect: true });
      }
      const socket = socketRef.current;

      fetchHealthData();
      setEmergencyContacts(user.emergencyContacts || []);
      
      // Join a private room for real-time updates
      socket.emit('joinPersonalRoom', user._id);

      // Listeners
      socket.on('healthUpdate', (data) => {
        setHealthData({
          waterIntake: data.waterIntake,
          steps: data.steps,
          diet: data.diet,
          screenTime: data.screenTime,
          exercise: data.exercise,
          mood: data.mood
        });
        if (data.stats) setStats(data.stats);
        checkAlerts(data);
      });

      socket.on('statsUpdate', (newStats) => setStats(newStats));

      // Real-Time Emergency SOS Alerting
      socket.on('emergencySOS', (data) => {
        console.error('🚨 SOS ALERT:', data);
        addAlert({ type: 'danger', message: data.message });
      });

      return () => {
        socket.off('healthUpdate');
        socket.off('statsUpdate');
        socket.off('emergencySOS');
      };
    } else {
      // Disconnect socket when user logs out
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    }
  }, [user]);

  const config = user ? {
    headers: { Authorization: `Bearer ${user.token}` }
  } : {};

  const fetchHealthData = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:5001/api/health/today', config);
      if (res.data) {
        setHealthData({
          waterIntake: res.data.waterIntake || 0,
          steps: res.data.steps || 0,
          diet: res.data.diet || { breakfast: 'None', lunch: 'None', dinner: 'None' },
          screenTime: res.data.screenTime || 0,
          exercise: res.data.exercise || { type: 'None', duration: 0 },
          mood: res.data.mood || 'Medium'
        });
        if (res.data.stats) setStats(res.data.stats);
        checkAlerts(res.data);
      }
    } catch (err) {
      const local = localStorage.getItem(`offline_health_${user?._id}`);
      if (local) setHealthData(JSON.parse(local));
    }
  };

  const updateHealthData = async (type, value) => {
    setHistory(prev => [healthData, ...prev.slice(0, 4)]); // Keep last 5 states
    setHealthData(prev => {
      const newData = { ...prev, [type]: value };
      localStorage.setItem(`offline_health_${user?._id}`, JSON.stringify(newData));
      
      // Sync to backend
      axios.put('http://127.0.0.1:5001/api/health/update', newData, config).catch(err => {
        console.warn("Sync failed, saved locally.");
      });
      
      checkAlerts(newData);
      return newData;
    });
  };

  const undoUpdate = () => {
    if (history.length > 0) {
      const prev = history[0];
      setHealthData(prev);
      setHistory(old => old.slice(1));
      axios.put('http://127.0.0.1:5001/api/health/update', prev, config).catch(() => null);
      localStorage.setItem(`offline_health_${user?._id}`, JSON.stringify(prev));
    }
  };

  const updateContacts = async (contacts) => {
    try {
      await axios.put('http://127.0.0.1:5001/api/health/contacts', { contacts }, config);
      setEmergencyContacts(contacts);
      return true;
    } catch (err) {
      console.error("Failed to update contacts:", err);
      return false;
    }
  };

  const triggerSOS = async (sosData) => {
    try {
      // Get user's live location
      let location = { lat: null, lng: null, error: null };
      if (navigator.geolocation) {
        try {
          location = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(
              (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
              (err) => resolve({ error: err.message })
            );
          });
        } catch (e) {
          location.error = e.message;
        }
      }

      // Prepare SOS payload with critical data
      const sosFull = {
        ...sosData,
        location,
        emergencyPhone: emergencyPhone || '112',
        healthData,
        timestamp: new Date().toISOString(),
        message: `🚨 Emergency SOS Alert! User location: ${location.lat ? `${location.lat}, ${location.lng}` : 'Unable to retrieve'}`
      };

      // Send to backend which will forward SMS + alert
      const res = await axios.post('http://127.0.0.1:5001/api/health/emergency', sosFull, config);
      
      // Show success feedback
      addAlert({ 
        type: 'danger', 
        message: `🚨 SOS Sent! Emergency contacts will be notified at ${emergencyPhone || '112'} with your location.` 
      });
      
      return true;
    } catch (err) {
      console.error("SOS Trigger failed:", err);
      addAlert({ 
        type: 'danger', 
        message: `⚠️ SOS Failed: ${err.response?.data?.message || 'Could not send emergency alert'}` 
      });
      return false;
    }
  };

  const checkAlerts = (data) => {
    const newAlerts = [];
    
    // Water hydration risk
    if (data.waterIntake < 4) {
      newAlerts.push({ 
        type: 'danger', 
        message: `🚨 Critical Dehydration: Only ${data.waterIntake}/8 glasses logged. Drink water immediately!` 
      });
    } else if (data.waterIntake < 6) {
      newAlerts.push({ 
        type: 'warning', 
        message: `⚠️ Low Hydration: ${data.waterIntake}/8 glasses. Increase water intake.` 
      });
    }
    
    // Steps activity risk
    if (data.steps < 2000) {
      newAlerts.push({ 
        type: 'warning', 
        message: `📍 Low Activity: Only ${data.steps} steps. Target: 10,000 steps daily.` 
      });
    } else if (data.steps === 0) {
      newAlerts.push({ 
        type: 'danger', 
        message: `🚨 No Movement Detected: Zero steps today. Get moving!` 
      });
    }
    
    // Screen time risk
    if (data.screenTime > 360) {
      newAlerts.push({ 
        type: 'danger', 
        message: `🚨 Excessive Screen Time: ${data.screenTime} mins (>6 hours). Eye strain risk high!` 
      });
    } else if (data.screenTime > 240) {
      newAlerts.push({ 
        type: 'warning', 
        message: `⚠️ Screen Time Alert: ${data.screenTime} mins (>4 hours). Take frequent breaks.` 
      });
    }
    
    // Exercise risk
    if (data.exercise.type === 'None' || data.exercise.duration === 0) {
      newAlerts.push({ 
        type: 'warning', 
        message: `💪 No Exercise Logged: Complete 30-45 mins of activity today.` 
      });
    } else if (data.exercise.duration < 20) {
      newAlerts.push({ 
        type: 'warning', 
        message: `⚠️ Insufficient Exercise: ${data.exercise.duration} mins logged. Aim for 45+ mins.` 
      });
    }
    
    // Diet quality risk
    const healthyMeals = Object.values(data.diet).filter(d => d === 'Healthy').length;
    if (healthyMeals === 0) {
      newAlerts.push({ 
        type: 'danger', 
        message: `🍎 Poor Nutrition: No healthy meals logged. Plan better meals!` 
      });
    } else if (healthyMeals < 2) {
      newAlerts.push({ 
        type: 'warning', 
        message: `⚠️ Nutrition Alert: Only ${healthyMeals}/3 meals are healthy. Improve diet quality.` 
      });
    }
    
    // Mood/Mental health risk
    if (data.mood === 'Low') {
      newAlerts.push({ 
        type: 'danger', 
        message: `💭 Mental Health Alert: Low mood detected. Consider meditation or speak to someone.` 
      });
    }
    
    // Remove duplicate alerts
    const uniqueAlerts = [];
    const seen = new Set();
    newAlerts.forEach(alert => {
      if (!seen.has(alert.message)) {
        seen.add(alert.message);
        uniqueAlerts.push(alert);
      }
    });
    
    setAlerts(uniqueAlerts.slice(0, 5)); // Limit to 5 alerts to avoid clutter
  };

  const addAlert = (alert) => setAlerts(prev => [...prev, alert]);
  const clearAlert = (index) => setAlerts(prev => prev.filter((_, i) => i !== index));

  return (
    <HealthContext.Provider value={{ healthData, stats, updateHealthData, undoUpdate, canUndo: history.length > 0, alerts, addAlert, clearAlert, emergencyContacts, updateContacts, triggerSOS, showSOS, setShowSOS, emergencyPhone, setEmergencyPhone }}>
      {children}
    </HealthContext.Provider>
  );
};
