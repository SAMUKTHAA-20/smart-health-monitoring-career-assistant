import React, { useState } from 'react';
import { useHealth } from '../context/HealthContext';
import { Droplet, Smile, Footprints, Plus, Minus, Save } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const TrackerWidget = ({ icon: Icon, title, value, unit, onChange, min = 0, step = 1, color }) => (
  <div className="card text-center flex flex-col items-center">
    <div className={`p-4 rounded-full mb-4 ${color}`}>
      <Icon className="w-8 h-8 text-white" />
    </div>
    <h3 className="font-semibold text-lg text-slate-800 dark:text-white mb-1">{title}</h3>
    <p className="text-sm text-slate-500 mb-6">Log your daily target</p>
    
    <div className="flex items-center gap-4 bg-gray-50 dark:bg-slate-800 p-2 rounded-2xl w-full justify-between">
      <button 
        onClick={() => onChange(Math.max(min, value - step))}
        className="w-10 h-10 rounded-xl bg-white dark:bg-slate-700 shadow-sm flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-600 transition"
      >
        <Minus className="w-5 h-5" />
      </button>
      <div className="flex flex-col">
        <span className="text-2xl font-bold font-mono text-slate-800 dark:text-white">{value}</span>
        <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">{unit}</span>
      </div>
      <button 
        onClick={() => onChange(value + step)}
        className="w-10 h-10 rounded-xl bg-white dark:bg-slate-700 shadow-sm flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-600 transition"
      >
        <Plus className="w-5 h-5" />
      </button>
    </div>
  </div>
);

const MoodWidget = ({ value, onChange, title="Mood" }) => (
  <div className="card text-center flex flex-col items-center">
    <div className="p-4 rounded-full mb-4 bg-purple-500">
      <Smile className="w-8 h-8 text-white" />
    </div>
    <h3 className="font-semibold text-lg text-slate-800 dark:text-white mb-1">{title}</h3>
    <p className="text-sm text-slate-500 mb-6">How are you feeling?</p>
    
    <div className="flex items-center justify-around gap-2 bg-gray-50 dark:bg-slate-800 p-2 rounded-2xl w-full">
      <button 
        onClick={() => onChange('Sad')}
        className={`w-12 h-12 rounded-xl text-3xl flex items-center justify-center transition-all ${value === 'Sad' ? 'bg-white dark:bg-slate-700 shadow-md scale-110' : 'opacity-40 hover:opacity-100 hover:bg-gray-100 dark:hover:bg-slate-700'}`}
        title="Sad"
      >😔</button>
      <button 
        onClick={() => onChange('Normal')}
        className={`w-12 h-12 rounded-xl text-3xl flex items-center justify-center transition-all ${value === 'Normal' ? 'bg-white dark:bg-slate-700 shadow-md scale-110' : 'opacity-40 hover:opacity-100 hover:bg-gray-100 dark:hover:bg-slate-700'}`}
        title="Normal"
      >😐</button>
      <button 
        onClick={() => onChange('Happy')}
        className={`w-12 h-12 rounded-xl text-3xl flex items-center justify-center transition-all ${value === 'Happy' ? 'bg-white dark:bg-slate-700 shadow-md scale-110' : 'opacity-40 hover:opacity-100 hover:bg-gray-100 dark:hover:bg-slate-700'}`}
        title="Happy"
      >😊</button>
    </div>
  </div>
);

const Trackers = () => {
  const { healthData, updateHealthData } = useHealth();
  const { t } = useTranslation();
  const [saving, setSaving] = useState(false);

  // Local state for form before submit
  const [localData, setLocalData] = useState({ ...healthData });

  const handleSave = () => {
    setSaving(true);
    updateHealthData('waterIntake', localData.waterIntake);
    updateHealthData('mood', localData.mood);
    updateHealthData('steps', localData.steps);
    setTimeout(() => setSaving(false), 800);
  };

  return (
    <div className="max-w-4xl mx-auto pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">{t('Trackers')}</h2>
          <p className="text-slate-500">Log your numbers to keep the AI updated.</p>
        </div>
        <button 
          onClick={handleSave}
          className="flex items-center gap-2 bg-primary hover:bg-emerald-600 text-white px-6 py-2.5 rounded-xl transition shadow-lg shadow-emerald-500/20 font-medium"
        >
          {saving ? <span className="animate-pulse">Saving...</span> : <><Save className="w-5 h-5" /> Save Limits</>}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <TrackerWidget 
          title={t('Water')}
          value={localData.waterIntake}
          unit="Glasses"
          icon={Droplet}
          color="bg-blue-500"
          onChange={(v) => setLocalData({...localData, waterIntake: v})}
        />
        <MoodWidget 
          title={t('Mood')}
          value={localData.mood || 'Normal'}
          onChange={(v) => setLocalData({...localData, mood: v})}
        />
        <TrackerWidget 
          title={t('Steps')}
          value={localData.steps}
          unit="Steps"
          icon={Footprints}
          color="bg-primary"
          step={500}
          onChange={(v) => setLocalData({...localData, steps: v})}
        />
      </div>

      <div className="mt-8 card">
        <h3 className="font-bold text-slate-800 dark:text-white mb-2">Why tracking matters?</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          The Smart Assistant uses these inputs to determine if you are at risk of dehydration, fatigue, or low mood. 
          For example, if you set your mood to sad and water below 3 glasses, the AI will alert you about immediate fatigue risks.
        </p>
      </div>
    </div>
  );
};

export default Trackers;
