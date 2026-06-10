import React, { useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Loader2, RotateCcw, HeartPulse, Stethoscope, ChevronRight, ShieldAlert } from 'lucide-react';
import axios from 'axios';

const SYMPTOMS = [
  { id: 'headache', label: '🤕 Headache', category: 'Head' },
  { id: 'fever', label: '🌡️ Fever', category: 'General' },
  { id: 'fatigue', label: '😴 Fatigue', category: 'General' },
  { id: 'cough', label: '😮‍💨 Cough', category: 'Respiratory' },
  { id: 'shortness_of_breath', label: '🫁 Shortness of Breath', category: 'Respiratory' },
  { id: 'chest_pain', label: '💔 Chest Pain', category: 'Cardiac' },
  { id: 'nausea', label: '🤢 Nausea', category: 'Digestive' },
  { id: 'vomiting', label: '🤮 Vomiting', category: 'Digestive' },
  { id: 'stomach_pain', label: '🫃 Stomach Pain', category: 'Digestive' },
  { id: 'diarrhea', label: '🚽 Diarrhea', category: 'Digestive' },
  { id: 'sore_throat', label: '😮 Sore Throat', category: 'Respiratory' },
  { id: 'runny_nose', label: '🤧 Runny Nose', category: 'Respiratory' },
  { id: 'body_ache', label: '💪 Body Ache', category: 'General' },
  { id: 'dizziness', label: '💫 Dizziness', category: 'Neurological' },
  { id: 'rash', label: '🔴 Skin Rash', category: 'Skin' },
  { id: 'joint_pain', label: '🦴 Joint Pain', category: 'Musculoskeletal' },
  { id: 'back_pain', label: '🪑 Back Pain', category: 'Musculoskeletal' },
  { id: 'eye_pain', label: '👁️ Eye Pain/Redness', category: 'Eyes' },
  { id: 'loss_of_appetite', label: '🍽️ Loss of Appetite', category: 'Digestive' },
  { id: 'swollen_lymph', label: '🔍 Swollen Lymph Nodes', category: 'General' },
];

const SEVERITIES = [
  { value: 'Mild', label: 'Mild', desc: 'Uncomfortable but manageable', color: 'bg-green-500' },
  { value: 'Moderate', label: 'Moderate', desc: 'Affecting daily activities', color: 'bg-yellow-500' },
  { value: 'Severe', label: 'Severe', desc: 'Significantly incapacitating', color: 'bg-red-500' },
];

const URGENCY_STYLES = {
  Low:       { bg: 'from-green-500/20 to-emerald-500/10',  border: 'border-green-500/30',  badge: 'bg-green-500',  text: 'text-green-400',  icon: '✅' },
  Medium:    { bg: 'from-yellow-500/20 to-amber-500/10',   border: 'border-yellow-500/30', badge: 'bg-yellow-500', text: 'text-yellow-400', icon: '⚠️' },
  High:      { bg: 'from-orange-500/20 to-red-500/10',     border: 'border-orange-500/30', badge: 'bg-orange-500', text: 'text-orange-400', icon: '🔶' },
  Emergency: { bg: 'from-red-600/30 to-red-900/20',        border: 'border-red-500/50',    badge: 'bg-red-600',    text: 'text-red-400',   icon: '🚨' },
};

const PROB_COLORS = {
  Low:    'bg-green-500/20 text-green-400 border-green-500/30',
  Medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  High:   'bg-red-500/20 text-red-400 border-red-500/30',
};

const SymptomChecker = () => {
  const [selected, setSelected] = useState([]);
  const [severity, setSeverity] = useState('Moderate');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const toggle = (id) => {
    setSelected(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);
    setResult(null);
  };

  const analyze = async () => {
    if (selected.length === 0) {
      setError('Please select at least one symptom.');
      return;
    }
    setError('');
    setLoading(true);
    setResult(null);
    try {
      const symptomLabels = selected.map(id => SYMPTOMS.find(s => s.id === id)?.label.replace(/.*?\s/, '').trim());
      const res = await axios.post('http://127.0.0.1:5001/api/ai/symptom-check', {
        symptoms: symptomLabels,
        severity,
        age: age || undefined,
        gender: gender || undefined,
      });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to analyze. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => { setSelected([]); setResult(null); setError(''); };

  const urgencyStyle = result ? (URGENCY_STYLES[result.urgency] || URGENCY_STYLES.Medium) : null;

  return (
    <div className="max-w-3xl mx-auto pb-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-primary to-blue-500 shadow-xl shadow-emerald-500/20 mb-4">
          <Stethoscope className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-black text-slate-800 dark:text-white">AI Symptom Checker</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-2 max-w-sm mx-auto">
          Select your symptoms and our AI will analyze possible conditions and next steps.
        </p>
      </div>

      {!result ? (
        <div className="space-y-6">
          {/* Patient Info */}
          <div className="card">
            <h3 className="font-bold text-slate-700 dark:text-slate-200 text-sm mb-4 uppercase tracking-widest">Patient Info (Optional)</h3>
            <div className="flex gap-4">
              <input
                type="number"
                placeholder="Age"
                value={age}
                onChange={e => setAge(e.target.value)}
                className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-white outline-none focus:border-primary"
              />
              <select
                value={gender}
                onChange={e => setGender(e.target.value)}
                className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-white outline-none focus:border-primary"
              >
                <option value="">Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Symptom Grid */}
          <div className="card">
            <h3 className="font-bold text-slate-700 dark:text-slate-200 text-sm mb-4 uppercase tracking-widest flex items-center justify-between">
              Select Your Symptoms
              {selected.length > 0 && (
                <span className="bg-primary text-white text-xs px-3 py-1 rounded-full font-black">{selected.length} selected</span>
              )}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {SYMPTOMS.map(sym => {
                const isActive = selected.includes(sym.id);
                return (
                  <button
                    key={sym.id}
                    onClick={() => toggle(sym.id)}
                    className={`text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 border ${
                      isActive
                        ? 'bg-primary/10 border-primary text-primary scale-[1.02] shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-primary/40 hover:bg-primary/5'
                    }`}
                  >
                    {sym.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Severity */}
          <div className="card">
            <h3 className="font-bold text-slate-700 dark:text-slate-200 text-sm mb-4 uppercase tracking-widest">Severity Level</h3>
            <div className="grid grid-cols-3 gap-3">
              {SEVERITIES.map(s => (
                <button
                  key={s.value}
                  onClick={() => setSeverity(s.value)}
                  className={`p-4 rounded-2xl border-2 transition-all text-center ${
                    severity === s.value
                      ? 'border-primary bg-primary/10 scale-[1.02]'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-primary/40'
                  }`}
                >
                  <div className={`w-3 h-3 rounded-full ${s.color} mx-auto mb-2`}></div>
                  <p className="font-black text-sm text-slate-800 dark:text-white">{s.label}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{s.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-500 bg-red-50 dark:bg-red-500/10 px-4 py-3 rounded-xl text-sm font-medium">
              <AlertTriangle className="w-4 h-4" /> {error}
            </div>
          )}

          <button
            onClick={analyze}
            disabled={loading || selected.length === 0}
            className="w-full py-5 bg-gradient-to-r from-primary to-blue-500 text-white font-black text-lg rounded-[2rem] shadow-xl shadow-emerald-500/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
          >
            {loading ? (
              <><Loader2 className="w-6 h-6 animate-spin" /> Analyzing with AI...</>
            ) : (
              <><HeartPulse className="w-6 h-6" /> Analyze Symptoms</>
            )}
          </button>
        </div>
      ) : (
        /* Results Panel */
        <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Urgency Banner */}
          <div className={`card bg-gradient-to-br ${urgencyStyle.bg} border ${urgencyStyle.border}`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">{urgencyStyle.icon}</span>
              <span className={`${urgencyStyle.badge} text-white text-sm font-black px-4 py-1.5 rounded-full`}>
                {result.urgency} Urgency
              </span>
            </div>
            <p className="text-slate-700 dark:text-slate-200 text-sm leading-relaxed">{result.doctorAdvice}</p>
          </div>

          {/* Possible Conditions */}
          <div className="card">
            <h3 className="font-black text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" /> Possible Conditions
            </h3>
            <div className="space-y-3">
              {result.possibleConditions?.map((cond, i) => (
                <div key={i} className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-900 rounded-xl">
                  <ChevronRight className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-bold text-slate-800 dark:text-white text-sm">{cond.condition}</p>
                      <span className={`text-xs font-black px-2 py-0.5 rounded-full border ${PROB_COLORS[cond.probability] || PROB_COLORS.Medium}`}>
                        {cond.probability}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{cond.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Immediate Actions */}
          <div className="card">
            <h3 className="font-black text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" /> Immediate Actions
            </h3>
            <ul className="space-y-2">
              {result.immediateActions?.map((action, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
                  <span className="w-6 h-6 flex-shrink-0 rounded-full bg-primary/10 text-primary text-xs font-black flex items-center justify-center mt-0.5">{i + 1}</span>
                  {action}
                </li>
              ))}
            </ul>
          </div>

          {/* Disclaimer */}
          <div className="flex gap-3 p-4 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-2xl">
            <ShieldAlert className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700 dark:text-amber-300">{result.disclaimer}</p>
          </div>

          <button
            onClick={reset}
            className="w-full flex items-center justify-center gap-2 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-[2rem] hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
          >
            <RotateCcw className="w-4 h-4" /> Check Different Symptoms
          </button>
        </div>
      )}
    </div>
  );
};

export default SymptomChecker;
