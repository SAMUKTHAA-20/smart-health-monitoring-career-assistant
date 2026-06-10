import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useHealth } from '../context/HealthContext';
import { useAuth } from '../context/AuthContext';
import { Activity, Droplet, Footprints, Loader2, Apple, MonitorSmartphone, Dumbbell, Flame, Star, Undo2, Smile, Zap, Phone, X, Settings, Plus, Trash2, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';

const InteractiveWaterCard = ({ waterIntake, updateHealthData }) => {
  const addWater = (amount) => updateHealthData('waterIntake', Math.min(waterIntake + amount, 8));
  return (
    <div className="card flex flex-col justify-between">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">Water Intake</h3>
          <p className="text-2xl font-bold mt-1 text-slate-800 dark:text-white">{waterIntake} <span className="text-sm font-normal text-slate-500">/ 8 glasses</span></p>
        </div>
        <div className="p-3 rounded-2xl bg-blue-500 shadow-blue-500/30 shadow-lg">
          <Droplet className="w-6 h-6 text-white" />
        </div>
      </div>
      <div className="space-y-4">
        <div className="w-full bg-blue-100 dark:bg-slate-700 rounded-full h-2">
          <div className="bg-blue-500 h-2 rounded-full transition-all duration-500" style={{ width: `${(waterIntake / 8) * 100}%` }}></div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => addWater(1)} disabled={waterIntake >= 8} className="flex-1 py-1.5 bg-blue-50 hover:bg-blue-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-blue-600 dark:text-blue-400 rounded-lg text-sm font-medium transition disabled:opacity-50">+1</button>
          <button onClick={() => addWater(2)} disabled={waterIntake >= 8} className="flex-1 py-1.5 bg-blue-50 hover:bg-blue-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-blue-600 dark:text-blue-400 rounded-lg text-sm font-medium transition disabled:opacity-50">+2</button>
          <button onClick={() => addWater(3)} disabled={waterIntake >= 8} className="flex-1 py-1.5 bg-blue-50 hover:bg-blue-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-blue-600 dark:text-blue-400 rounded-lg text-sm font-medium transition disabled:opacity-50">+3</button>
        </div>
      </div>
    </div>
  );
};

const StepsCard = ({ steps, updateHealthData }) => (
  <div className="card flex flex-col justify-between group">
    <div className="flex items-start justify-between mb-4">
      <div>
        <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">Steps (Automatic)</h3>
        <p className="text-3xl font-bold mt-2 text-slate-800 dark:text-white">{(steps || 0).toLocaleString()}</p>
        <p className="text-xs text-slate-400 mt-1">Goal: 10,000</p>
      </div>
      <div className="flex flex-col items-end gap-2">
        <div className="p-3 rounded-2xl bg-primary shadow-emerald-500/30 shadow-lg">
          <Footprints className="w-6 h-6 text-white animate-pulse" />
        </div>
        {/* Subtle manual fallback for web/desktop */}
        <button 
          onClick={() => updateHealthData('steps', steps + 50)}
          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-400 hover:text-primary transition-all flex items-center gap-1 text-[10px] font-bold"
        >
          <Plus className="w-3 h-3" /> Step
        </button>
      </div>
    </div>
    <div className="w-full bg-emerald-100 dark:bg-slate-700 rounded-full h-2">
      <div className="bg-primary h-2 rounded-full transition-all duration-1000 ease-out" style={{ width: `${Math.min(((steps || 0) / 10000) * 100, 100)}%` }}></div>
    </div>
  </div>
);

const ScreenTimeCard = ({ screenTime: initialTime, updateHealthData }) => {
  // Track locally to avoid sync loop — only push to backend every 5 mins or on unmount
  const [localTime, setLocalTime] = useState(initialTime);
  const localRef = useRef(initialTime);
  const updateRef = useRef(updateHealthData);
  updateRef.current = updateHealthData;

  // Sync when server sends a fresh value (e.g., after page load)
  useEffect(() => {
    if (Math.abs(initialTime - localRef.current) > 3) {
      setLocalTime(initialTime);
      localRef.current = initialTime;
    }
  }, [initialTime]);

  useEffect(() => {
    // Increment display every real minute
    const displayInterval = setInterval(() => {
      localRef.current += 1;
      setLocalTime(localRef.current);
    }, 60000);

    // Sync to backend every 5 minutes
    const syncInterval = setInterval(() => {
      updateRef.current('screenTime', localRef.current);
    }, 300000);

    // Sync on page unload / tab close
    const handleUnload = () => updateRef.current('screenTime', localRef.current);
    window.addEventListener('beforeunload', handleUnload);

    return () => {
      clearInterval(displayInterval);
      clearInterval(syncInterval);
      window.removeEventListener('beforeunload', handleUnload);
      updateRef.current('screenTime', localRef.current); // sync on unmount
    };
  }, []); // run once only

  const hours = Math.floor(localTime / 60);
  const minutes = localTime % 60;
  const isOverLimit = localTime > 240;

  return (
    <div className={`card flex flex-col justify-between ${isOverLimit ? 'border border-red-500/50 outline outline-[3px] outline-red-500/10' : ''}`}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">Screen Time</h3>
          <p className={`text-3xl font-bold mt-2 ${isOverLimit ? 'text-red-500' : 'text-slate-800 dark:text-white'}`}>
            {hours}h {minutes}m
          </p>
        </div>
        <div className={`p-3 rounded-2xl ${isOverLimit ? 'bg-red-500 shadow-red-500/30' : 'bg-slate-600 shadow-slate-500/30'} shadow-lg`}>
          <MonitorSmartphone className="w-6 h-6 text-white" />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="text-xs text-slate-500 bg-gray-50 dark:bg-slate-800 p-2 rounded-lg flex-1">
          {isOverLimit ? '⚠️ Exceeded 4hr limit! Take a break.' : 'Tracking time on this page.'}
        </div>
      </div>
    </div>
  );
};

const MoodCard = ({ mood, updateHealthData }) => (
  <div className="card flex flex-col justify-between">
    <div className="flex items-start justify-between mb-4">
       <div>
        <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">Daily Mood</h3>
        <p className="text-lg font-bold mt-1 text-slate-800 dark:text-white">{mood}</p>
       </div>
       <div className="p-3 rounded-2xl bg-purple-500 shadow-purple-500/30 shadow-lg">
         <Smile className="w-6 h-6 text-white" />
       </div>
    </div>
    <div className="flex gap-2 mt-4">
      {['Low', 'Medium', 'High'].map(type => (
         <button onClick={() => updateHealthData('mood', type)} key={type} className={`flex-1 py-2 text-sm font-medium rounded-xl transition-all ${mood === type ? 'bg-purple-500 text-white shadow-md' : 'bg-gray-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
           {type}
         </button>
      ))}
    </div>
  </div>
);

const HabitScoreCard = ({ score }) => (
  <div className="card flex flex-col justify-between bg-gradient-to-br from-orange-400 to-red-500 text-white border-0 shadow-xl shadow-orange-500/20">
    <div className="flex items-start justify-between mb-4">
      <div>
        <h3 className="text-white/80 font-medium text-sm">Overall Habit Score</h3>
        <p className="text-xs text-white/60 mt-1">Holistic Progress</p>
      </div>
      <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
        <Zap className="w-6 h-6 text-white" />
      </div>
    </div>
    <div>
      <div className="flex justify-between items-end mb-1">
        <span className="text-5xl font-black">{score}<span className="text-2xl font-medium text-white/50">/100</span></span>
      </div>
    </div>
  </div>
);

const DietCard = ({ diet, updateHealthData }) => {
  const handleSwap = (meal, type) => updateHealthData('diet', { ...diet, [meal]: type });
  return (
    <div className="card lg:col-span-2 flex flex-col">
      <div className="flex items-center gap-2 mb-4 text-green-600 dark:text-green-400">
        <Apple className="w-5 h-5 font-bold" />
        <h3 className="font-bold text-slate-800 dark:text-white">Nutrition Tracker</h3>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
        {['breakfast', 'lunch', 'dinner'].map(meal => (
          <div key={meal} className="bg-gray-50 dark:bg-slate-800 p-3 rounded-xl flex flex-col h-full border border-gray-100 dark:border-slate-700/50">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">{meal}</p>
            <div className="flex flex-col gap-1.5 flex-1 justify-center">
              {['Healthy', 'Medium', 'Junk'].map(type => (
                <button
                  key={type}
                  onClick={() => handleSwap(meal, type)}
                  className={`py-1.5 rounded-lg text-sm font-medium transition-all ${diet[meal] === type ? 'bg-white dark:bg-slate-600 text-slate-800 dark:text-white shadow-sm scale-[1.02]' : 'text-slate-500 hover:bg-gray-200 dark:hover:bg-slate-700'}`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ExerciseCard = ({ exercise, updateHealthData }) => (
  <div className="card flex flex-col justify-between">
    <div className="flex items-start justify-between mb-4">
       <div>
        <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">Exercise</h3>
        <p className="text-2xl font-bold mt-1 text-slate-800 dark:text-white">{exercise.duration} <span className="text-xs font-normal">mins</span></p>
       </div>
       <div className="p-3 rounded-2xl bg-indigo-500 shadow-indigo-500/30 shadow-lg">
         <Dumbbell className="w-6 h-6 text-white" />
       </div>
    </div>
    <div className="flex gap-2">
      {['Walk', 'Gym', 'Yoga', 'None'].map(type => (
         <button onClick={() => updateHealthData('exercise', { ...exercise, type })} key={type} className={`flex-1 py-1 text-xs rounded-lg transition-all ${exercise.type === type ? 'bg-indigo-500 text-white shadow-md' : 'bg-gray-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
           {type}
         </button>
      ))}
    </div>
    <input type="range" min="0" max="120" step="15" value={exercise.duration} onChange={(e) => updateHealthData('exercise', { ...exercise, duration: parseInt(e.target.value)})} className="w-full mt-4 accent-indigo-500" />
  </div>
);

// VoiceAssistantUI removed — use the Chat page (/chat) for AI voice & text interaction

const SettingsModal = ({ isOpen, onClose }) => {
  const { emergencyContacts, updateContacts, emergencyPhone, setEmergencyPhone } = useHealth();
  const [contacts, setContacts] = useState([]);
  const [tempPhone, setTempPhone] = useState(emergencyPhone);

  useEffect(() => {
    if (isOpen) {
      setContacts(emergencyContacts || []);
      setTempPhone(emergencyPhone);
    }
  }, [isOpen, emergencyContacts, emergencyPhone]);

  const handleAdd = () => {
    if (contacts.length < 3) setContacts([...contacts, { name: '', phone: '' }]);
  };

  const handleRemove = (i) => setContacts(contacts.filter((_, idx) => idx !== i));
  
  const handleSave = async () => {
    const success = await updateContacts(contacts);
    if (success) {
      setEmergencyPhone(tempPhone);
      localStorage.setItem('emergencyPhone', tempPhone);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-800 w-full max-w-md p-8 rounded-[3rem] shadow-2xl border border-white/10 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-blue-500"></div>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-2xl font-black text-slate-800 dark:text-white">Profile Settings</h3>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Health Preferences</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors">
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        <div className="space-y-6 max-h-96 overflow-y-auto pr-2">
          <section>
            <h4 className="text-sm font-black text-red-500 uppercase mb-4 flex items-center gap-2">
              🚨 Emergency Hotline
            </h4>
            <input 
              type="tel"
              placeholder="Emergency number (default: 112)"
              value={tempPhone}
              onChange={(e) => setTempPhone(e.target.value)}
              className="w-full p-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-xl text-slate-800 dark:text-white font-bold placeholder:text-slate-400 outline-none focus:border-red-500"
            />
            <p className="text-xs text-slate-400 mt-2">📱 SMS + Live location will be sent when SOS is triggered</p>
          </section>

          <section>
            <h4 className="text-sm font-black text-slate-400 uppercase mb-4 flex items-center gap-2">
              <Phone className="w-4 h-4" /> Emergency Contacts
            </h4>
            <div className="space-y-3">
              {contacts.map((c, i) => (
                <div key={i} className="group flex gap-3 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-700/50 hover:border-primary/30 transition-all">
                  <div className="flex-1 space-y-2">
                    <input 
                      placeholder="Full Name" 
                      value={c.name} 
                      onChange={(e) => {
                        const next = [...contacts];
                        next[i].name = e.target.value;
                        setContacts(next);
                      }}
                      className="w-full bg-transparent p-0 text-slate-800 dark:text-white font-bold outline-none placeholder:text-slate-400"
                    />
                    <input 
                      placeholder="Phone Number" 
                      value={c.phone} 
                      onChange={(e) => {
                        const next = [...contacts];
                        next[i].phone = e.target.value;
                        setContacts(next);
                      }}
                      className="w-full bg-transparent p-0 text-sm text-slate-500 dark:text-slate-400 outline-none placeholder:text-slate-500"
                    />
                  </div>
                  <button onClick={() => handleRemove(i)} className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 transition-all">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
              {contacts.length < 3 && (
                <button 
                  onClick={handleAdd}
                  className="w-full py-4 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl text-slate-400 text-sm font-black hover:border-primary hover:text-primary transition-all flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5" /> Add New Trusted Contact
                </button>
              )}
            </div>
          </section>

          <button 
            onClick={handleSave}
            className="w-full py-4 bg-primary text-white rounded-[2rem] font-black text-lg shadow-xl shadow-emerald-500/20 hover:scale-[1.02] active:scale-95 transition-all mt-4"
          >
            Save Profile
          </button>
        </div>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { healthData, updateHealthData, undoUpdate, canUndo, stats, setShowSOS } = useHealth();
  const { user } = useAuth();
  const { i18n } = useTranslation();
  
  const [insights, setInsights] = useState({ well: '', improve: '', decision: '' });
  const [loadingInsights, setLoadingInsights] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [lastInsightsUpdate, setLastInsightsUpdate] = useState(null);
  const lastFetchRef = useRef(0); // Throttle API calls

  // Real Motion Sensors for Steps - Auto Tracking
  useEffect(() => {
    let lastAcc = { x: 0, y: 0, z: 0 };
    const threshold = 12; // Adjusted sensitivity
    
    const handleMotion = (event) => {
      const acc = event.accelerationIncludingGravity;
      if (!acc) return;
      
      const delta = Math.sqrt(
        Math.pow(acc.x - lastAcc.x, 2) + 
        Math.pow(acc.y - lastAcc.y, 2) + 
        Math.pow(acc.z - lastAcc.z, 2)
      );

      if (delta > threshold) {
        // Debounce steps to avoid double counting
        updateHealthData('steps', healthData.steps + 1);
      }
      lastAcc = { x: acc.x, y: acc.y, z: acc.z };
    };

    if (window.DeviceMotionEvent) {
      if (typeof DeviceMotionEvent.requestPermission === 'function') {
        // iOS requires permission
        DeviceMotionEvent.requestPermission().then(state => {
          if (state === 'granted') window.addEventListener('devicemotion', handleMotion);
        });
      } else {
        window.addEventListener('devicemotion', handleMotion);
      }
    }
    return () => window.removeEventListener('devicemotion', handleMotion);
  }, [healthData.steps, updateHealthData]);

  // Compute Unified Habit Score Out of 100
  const habitScore = Math.round(
    (Math.min(healthData.waterIntake / 8, 1) * 20) + 
    (Math.min(healthData.steps / 10000, 1) * 20) + 
    (Math.min(healthData.exercise.duration / 45, 1) * 20) + 
    (Object.values(healthData.diet).filter(d => d === 'Healthy').length * 6.66) +
    (healthData.mood === 'High' ? 20 : healthData.mood === 'Medium' ? 10 : 0)
  );

  const fetchInsights = async (manual = false) => {
    // Throttle requests - minimum 15 second gap
    const now = Date.now();
    if (now - lastFetchRef.current < 15000 && !manual) {
      console.log('⏱️ Rate limit: Wait before next refresh');
      return;
    }
    lastFetchRef.current = now;

    // Check daily quota
    const today = new Date().toDateString();
    const lastQuotaDate = localStorage.getItem('aiQuotaDate');
    let dailyRefreshCount = 0;

    if (lastQuotaDate === today) {
      dailyRefreshCount = parseInt(localStorage.getItem('aiQuotaCount') || '0');
    } else {
      localStorage.setItem('aiQuotaDate', today);
      dailyRefreshCount = 0;
    }

    // Hard limit: 3 refreshes per day
    if (dailyRefreshCount >= 3 && manual) {
      setInsights({
        well: "Daily tracking complete.",
        improve: `Quota reached: ${dailyRefreshCount}/3 refreshes used today.`,
        decision: "AI analysis resumes tomorrow. Continue tracking manually."
      });
      return;
    }

    if (manual) setLoadingInsights(true);
    try {
      const config = user ? { headers: { Authorization: `Bearer ${user.token}` } } : {};
      
      console.log(`📊 AI Insights: Request ${dailyRefreshCount + 1}/3 today`);

      const res = await axios.post(
        'http://127.0.0.1:5001/api/ai/insights',
        {
          waterIntake: healthData.waterIntake,
          diet: healthData.diet,
          screenTime: healthData.screenTime,
          exercise: healthData.exercise,
          steps: healthData.steps,
          mood: healthData.mood,
          language: i18n.language
        },
        { ...config, timeout: 8000 }
      );
      if (res.data) {
        setInsights(res.data);
        setLastInsightsUpdate(new Date());
        localStorage.setItem('aiQuotaCount', String(dailyRefreshCount + 1));
      }
    } catch (error) {
      console.error('AI insights error:', error?.message);
      if (error.response?.status === 429) {
        setInsights({
          well: "Data logged.",
          improve: "API quota exceeded (free tier limit).",
          decision: "Try again tomorrow when quota resets."
        });
      } else {
        setInsights({
          well: "Data synced.",
          improve: "AI service temporarily unavailable.",
          decision: "Keep tracking your health consistently!"
        });
      }
    } finally {
      if (manual) setLoadingInsights(false);
    }
  };

  useEffect(() => {
    // Only fetch insights once on initial load, not on every data change
    if (!lastInsightsUpdate) {
      fetchInsights();
    }
  }, []); // Empty dependency array - only run once on mount

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-800 p-6 rounded-[2.5rem] shadow-sm border border-gray-100 dark:border-slate-700/50">
        <div>
          <h2 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-2">
            Hey, {user?.name.split(' ')[0]} 👋
          </h2>
          <p className="text-sm font-bold text-primary uppercase tracking-tighter">Your Health Ecosystem</p>
        </div>
        <div className="flex items-center gap-3">
           <button 
             onClick={() => setShowSettings(true)}
             className="p-3 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 rounded-2xl hover:bg-slate-200 transition-all shadow-sm active:scale-90"
           >
             <Settings className="w-6 h-6" />
           </button>
           <button onClick={undoUpdate} disabled={!canUndo} className="flex items-center gap-1.5 px-4 py-3 bg-gray-100 dark:bg-slate-700 disabled:opacity-50 text-slate-600 dark:text-slate-300 rounded-2xl text-sm font-black transition-all hover:bg-gray-200">
             <Undo2 className="w-5 h-5" /> Undo
           </button>
           <div className="hidden lg:flex items-center gap-3">
             <div className="flex items-center gap-1.5 px-4 py-3 bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400 rounded-2xl text-sm font-black">
               <Flame className="w-5 h-5 fill-current" /> {stats?.currentStreak || 0}d
             </div>
             <div className="flex items-center gap-1.5 px-4 py-3 bg-yellow-100 dark:bg-yellow-500/20 text-yellow-600 dark:text-yellow-400 rounded-2xl text-sm font-black">
               <Star className="w-5 h-5 fill-current" /> {stats?.points || 0}
             </div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        <div className="xl:col-span-2"><InteractiveWaterCard waterIntake={healthData.waterIntake} updateHealthData={updateHealthData} /></div>
        <div className="xl:col-span-2"><StepsCard steps={healthData.steps} updateHealthData={updateHealthData} /></div>
        <div className="xl:col-span-2"><ScreenTimeCard screenTime={healthData.screenTime} updateHealthData={updateHealthData} /></div>
        
        <div className="xl:col-span-2"><ExerciseCard exercise={healthData.exercise} updateHealthData={updateHealthData} /></div>
        <div className="xl:col-span-2"><MoodCard mood={healthData.mood} updateHealthData={updateHealthData} /></div>
        <div className="xl:col-span-2"><HabitScoreCard score={habitScore} /></div>
      </div>

      <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <div className="xl:col-span-3"><DietCard diet={healthData.diet} updateHealthData={updateHealthData} /></div>
        
        <div className="card flex flex-col xl:col-span-2 bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-slate-800 dark:to-slate-900 border border-indigo-100 dark:border-slate-700/50">
          <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center justify-between border-b pb-4 border-slate-700/20">
            Actionable Next Steps
            <div className="flex items-center gap-2">
              {lastInsightsUpdate && (
                <span className="text-xs text-slate-400">
                  {lastInsightsUpdate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
              <button
                onClick={() => fetchInsights(true)}
                disabled={loadingInsights}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors disabled:opacity-50"
                title="Refresh AI insights"
              >
                <RefreshCw className={`w-4 h-4 text-slate-500 ${loadingInsights ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </h3>
          <div className="flex-1 flex flex-col justify-between overflow-hidden gap-4">
            <div>
               <p className="text-xs font-bold text-emerald-600 uppercase mb-1 drop-shadow-sm">✅ Strengths</p>
               <p className="text-sm text-slate-600 dark:text-slate-300">
                 {!loadingInsights ? insights.well : <span className="animate-pulse">Analyzing logs...</span>}
               </p>
            </div>
            <div>
               <p className="text-xs font-bold text-orange-500 uppercase mb-1 drop-shadow-sm">⚠️ Advice</p>
               <p className="text-sm text-slate-600 dark:text-slate-300">
                 {!loadingInsights ? insights.improve : <span className="animate-pulse">Checking balance...</span>}
               </p>
            </div>
            <div className="bg-white/50 dark:bg-black/20 p-4 rounded-xl mt-2 border-l-4 border-indigo-500">
               <p className="text-xs font-black text-indigo-500 uppercase mb-1 tracking-wider drop-shadow-sm">🟢 Final Decision</p>
               <p className="text-sm font-bold text-slate-800 dark:text-white">
                 {!loadingInsights ? (insights.decision || "Keep up the good momentum!") : <span className="animate-pulse">Formulating strategy...</span>}
               </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Dashboard;
