import React, { useState, useRef } from 'react';
import { FileUp, Upload, CheckCircle2, AlertTriangle, Loader2, RotateCcw, FileText, TrendingUp, TrendingDown, Minus, ShieldAlert, Sparkles } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const STATUS_STYLES = {
  Normal:   { bg: 'bg-green-500/10',   text: 'text-green-500',   border: 'border-green-500/30',   badge: 'bg-green-500',   icon: <Minus className="w-3 h-3" /> },
  Low:      { bg: 'bg-blue-500/10',    text: 'text-blue-400',    border: 'border-blue-500/30',    badge: 'bg-blue-500',    icon: <TrendingDown className="w-3 h-3" /> },
  High:     { bg: 'bg-orange-500/10',  text: 'text-orange-500',  border: 'border-orange-500/30',  badge: 'bg-orange-500',  icon: <TrendingUp className="w-3 h-3" /> },
  Critical: { bg: 'bg-red-500/10',     text: 'text-red-500',     border: 'border-red-500/30',     badge: 'bg-red-600',     icon: <AlertTriangle className="w-3 h-3" /> },
};

const RISK_STYLES = {
  Normal:   { bg: 'from-green-500/20 to-emerald-500/10',  border: 'border-green-500/30',  text: 'text-green-400',  icon: '✅' },
  Moderate: { bg: 'from-yellow-500/20 to-amber-500/10',   border: 'border-yellow-500/30', text: 'text-yellow-400', icon: '⚠️' },
  High:     { bg: 'from-orange-500/20 to-red-500/10',     border: 'border-orange-500/30', text: 'text-orange-400', icon: '🔶' },
  Critical: { bg: 'from-red-600/30 to-red-900/20',        border: 'border-red-500/50',    text: 'text-red-400',    icon: '🚨' },
};

const ReportAnalyzer = () => {
  const { user } = useAuth();
  const fileInputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

  const handleFile = (f) => {
    if (!f) return;
    if (!ACCEPTED.includes(f.type)) {
      setError('Please upload a JPG, PNG, WebP or PDF file.');
      return;
    }
    setError('');
    setFile(f);
    setResult(null);

    if (f.type !== 'application/pdf') {
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target.result);
      reader.readAsDataURL(f);
    } else {
      setPreview(null);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const analyzeReport = async () => {
    if (!file) return;
    setLoading(true);
    setError('');
    setResult(null);

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        // Strip the data URL prefix, send only the base64 payload
        const dataUrl = e.target.result;
        const base64 = dataUrl.split(',')[1];
        const mimeType = file.type;

        const config = user ? { headers: { Authorization: `Bearer ${user.token}` } } : {};
        const res = await axios.post('http://127.0.0.1:5001/api/ai/analyze-report', {
          fileData: base64,
          mimeType,
        }, config);

        if (res.data.error) throw new Error(res.data.error);
        setResult(res.data);
      } catch (err) {
        setError(err.response?.data?.error || err.message || 'Failed to analyze report. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const riskStyle = result ? (RISK_STYLES[result.riskLevel] || RISK_STYLES.Normal) : null;

  return (
    <div className="max-w-3xl mx-auto pb-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 shadow-xl shadow-violet-500/20 mb-4">
          <FileText className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-black text-slate-800 dark:text-white">Lab Report Analyzer</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-2 max-w-sm mx-auto">
          Upload your medical / blood test report. Our AI will explain every parameter in plain language.
        </p>
      </div>

      {!result ? (
        <div className="space-y-6">
          {/* Upload Zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => !file && fileInputRef.current?.click()}
            className={`relative card flex flex-col items-center justify-center min-h-[260px] cursor-pointer border-2 border-dashed transition-all duration-300 ${
              dragging
                ? 'border-violet-500 bg-violet-500/10 scale-[1.01]'
                : file
                ? 'border-emerald-500 bg-emerald-500/5'
                : 'border-slate-300 dark:border-slate-600 hover:border-violet-400 hover:bg-violet-500/5'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.pdf"
              className="hidden"
              onChange={(e) => handleFile(e.target.files[0])}
            />

            {preview ? (
              <div className="flex flex-col items-center gap-4">
                <img
                  src={preview}
                  alt="Report preview"
                  className="max-h-48 rounded-xl object-contain shadow-lg border border-slate-200 dark:border-slate-700"
                />
                <p className="text-sm font-bold text-emerald-500 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> {file.name}
                </p>
              </div>
            ) : file ? (
              <div className="flex flex-col items-center gap-3">
                <div className="w-16 h-16 rounded-2xl bg-violet-500/20 flex items-center justify-center">
                  <FileText className="w-8 h-8 text-violet-500" />
                </div>
                <p className="text-sm font-bold text-emerald-500 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> {file.name}
                </p>
                <p className="text-xs text-slate-400">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4 text-center p-8">
                <div className="w-20 h-20 rounded-3xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  <Upload className="w-9 h-9 text-slate-400" />
                </div>
                <div>
                  <p className="text-slate-700 dark:text-slate-200 font-bold text-lg">Drag & drop your report here</p>
                  <p className="text-slate-400 text-sm mt-1">or click to browse files</p>
                  <p className="text-xs text-slate-400 mt-3 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full inline-block">
                    JPG · PNG · WebP · PDF
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Tips */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: '🔬', title: 'Blood Tests', desc: 'CBC, lipid panel, metabolic panel' },
              { icon: '🏥', title: 'Lab Reports', desc: 'Any printed or digital report' },
              { icon: '📊', title: 'Health Checkup', desc: 'Annual or occasional reports' },
            ].map((tip, i) => (
              <div key={i} className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-3 text-center">
                <div className="text-2xl mb-1">{tip.icon}</div>
                <p className="text-xs font-black text-slate-700 dark:text-slate-200">{tip.title}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{tip.desc}</p>
              </div>
            ))}
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-500 bg-red-50 dark:bg-red-500/10 px-4 py-3 rounded-xl text-sm font-medium border border-red-200 dark:border-red-500/30">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" /> {error}
            </div>
          )}

          <div className="flex gap-3">
            {file && (
              <button
                onClick={reset}
                className="px-6 py-4 bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold rounded-[2rem] hover:bg-slate-200 transition"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={analyzeReport}
              disabled={!file || loading}
              className="flex-1 py-5 bg-gradient-to-r from-violet-500 to-indigo-500 text-white font-black text-lg rounded-[2rem] shadow-xl shadow-violet-500/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-3"
            >
              {loading ? (
                <><Loader2 className="w-6 h-6 animate-spin" /> AI is reading your report...</>
              ) : (
                <><Sparkles className="w-6 h-6" /> Analyze Report with AI</>
              )}
            </button>
          </div>
        </div>
      ) : (
        /* Results */
        <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Summary Card */}
          <div className={`card bg-gradient-to-br ${riskStyle.bg} border ${riskStyle.border}`}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{result.reportType}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Patient: {result.patientInfo}</p>
              </div>
              <span className={`text-2xl`}>{riskStyle.icon}</span>
            </div>
            <p className="text-slate-700 dark:text-slate-200 text-sm leading-relaxed">{result.summary}</p>
            <div className={`mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full text-white text-xs font-black`}
              style={{ background: riskStyle.border.replace('border-', '').replace('/30', '') }}>
              Overall Risk: {result.riskLevel}
            </div>
          </div>

          {/* Parameters Table */}
          <div className="card overflow-hidden p-0">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700">
              <h3 className="font-black text-slate-800 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-violet-500" /> Health Parameters
              </h3>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
              {result.parameters?.map((param, i) => {
                const style = STATUS_STYLES[param.status] || STATUS_STYLES.Normal;
                return (
                  <div key={i} className={`px-6 py-4 ${style.bg} flex flex-col sm:flex-row sm:items-center gap-3`}>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="font-bold text-slate-800 dark:text-white text-sm">{param.name}</p>
                        <span className={`inline-flex items-center gap-1 text-white text-[10px] font-black px-2 py-0.5 rounded-full ${style.badge}`}>
                          {style.icon} {param.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{param.interpretation}</p>
                    </div>
                    <div className="flex items-center gap-6 flex-shrink-0 text-right sm:text-left">
                      <div>
                        <p className={`text-lg font-black ${style.text}`}>{param.value}</p>
                        <p className="text-[10px] text-slate-400">Measured</p>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-500 dark:text-slate-400">{param.normalRange}</p>
                        <p className="text-[10px] text-slate-400">Normal Range</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recommendations */}
          {result.recommendations?.length > 0 && (
            <div className="card">
              <h3 className="font-black text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" /> Recommendations
              </h3>
              <ul className="space-y-2">
                {result.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
                    <span className="w-6 h-6 flex-shrink-0 rounded-full bg-violet-500/10 text-violet-500 text-xs font-black flex items-center justify-center mt-0.5">{i + 1}</span>
                    {rec}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Disclaimer */}
          <div className="flex gap-3 p-4 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-2xl">
            <ShieldAlert className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700 dark:text-amber-300">
              This AI analysis is for informational purposes only and does not replace professional medical advice.
              Please consult your doctor for clinical decisions.
            </p>
          </div>

          <button
            onClick={reset}
            className="w-full flex items-center justify-center gap-2 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-[2rem] hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
          >
            <RotateCcw className="w-4 h-4" /> Analyze Another Report
          </button>
        </div>
      )}
    </div>
  );
};

export default ReportAnalyzer;
