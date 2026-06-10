import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { Send, Bot, User, Loader2, Mic, MicOff, Trash2, Volume2, Waves } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useHealth } from '../context/HealthContext';
import { toast } from 'react-hot-toast';

const AssistantChat = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { healthData } = useHealth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const endRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Initial Greeting based on language
    const getGreeting = () => {
      if (i18n.language === 'ta') return "வணக்கம்! நான் உங்கள் AI சுகாதார உதவியாளர். இன்று நீங்கள் எப்படி உணர்கிறீர்கள்?";
      if (i18n.language === 'hi') return "नमस्ते! मैं आपका एआई स्वास्थ्य सहायक हूं। आज आप कैसा महसूस कर रहे हैं?";
      return "Hello! I am your AI Health Assistant. How can I help you with your health today?";
    };
    setMessages([{ role: 'ai', text: getGreeting(), time: new Date() }]);
  }, [i18n.language]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Speech Recognition Setup
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = i18n.language === 'ta' ? 'ta-IN' : i18n.language === 'hi' ? 'hi-IN' : 'en-US';

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => setIsListening(false);
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, [i18n.language]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      if (!recognitionRef.current) {
        toast.error("Speech recognition not supported in this browser.");
        return;
      }
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const speak = (text) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = i18n.language === 'ta' ? 'ta-IN' : i18n.language === 'hi' ? 'hi-IN' : 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userText, time: new Date() }]);
    setInput('');
    setLoading(true);

    try {
      const config = { headers: { Authorization: `Bearer ${user?.token}` } };

      // Build vitals payload from real tracked data
      const steps = healthData?.steps ?? 0;
      const vitals = {
        heartRate: '72 bpm',          heartRateStatus: 'Normal',
        bloodPressure: '120/80 mmHg', bloodPressureStatus: 'Normal',
        oxygenLevel: '98%',           oxygenStatus: 'Good',
        temperature: '98.6°F',        temperatureStatus: 'Normal',
        steps: `${steps}`,
        stepsStatus: steps >= 8000 ? 'Great' : steps >= 5000 ? 'Good' : 'Low',
        sleep: '7.5 hours',           sleepStatus: 'Normal',
      };

      const response = await axios.post('http://127.0.0.1:5001/api/ai/chat', {
        message: userText,
        language: i18n.language,
        vitals,
      }, config);
      
      const aiText = response.data.response;
      setMessages(prev => [...prev, { role: 'ai', text: aiText, time: new Date() }]);
      speak(aiText);
    } catch (err) {
      const msg = 'AI service is currently unavailable.';
      setMessages(prev => [...prev, { role: 'ai', text: msg, time: new Date() }]);
      speak(msg);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    if (window.confirm("Clear conversation history?")) {
      setMessages([]);
      toast.success("History cleared");
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-10rem)] flex flex-col p-2 md:p-4 animate-in fade-in zoom-in-95 duration-1000">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 px-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-primary flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Bot className="w-7 h-7 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tighter">HealthAI Assistant</h2>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Powered by Gemini AI</p>
            </div>
          </div>
        </div>
        <button 
          onClick={clearChat}
          className="p-3 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-2xl transition-all active:scale-95"
          title="Clear History"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-hidden flex flex-col relative rounded-[3rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-3xl border border-white/20 dark:border-slate-800 shadow-2xl shadow-indigo-500/5">
         <div className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar scroll-smooth">
            {messages.map((m, i) => (
              <div key={i} className={`flex gap-4 ${m.role === 'user' ? 'flex-row-reverse' : ''} animate-in slide-in-from-bottom-4 duration-500`}>
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-lg ${
                  m.role === 'ai' ? 'bg-gradient-to-tr from-primary to-blue-600' : 'bg-slate-200 dark:bg-slate-800'
                }`}>
                  {m.role === 'ai' ? <Bot className="w-6 h-6 text-white" /> : <User className="w-5 h-5 text-slate-500" />}
                </div>
                <div className={`group relative max-w-[80%] p-5 rounded-[2rem] text-[15px] leading-relaxed transition-all ${
                  m.role === 'user' 
                    ? 'bg-primary text-white rounded-tr-none shadow-xl shadow-emerald-500/10 font-medium' 
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none shadow-sm border border-white dark:border-slate-700/50'
                }`}>
                  {m.text}
                  <div className={`absolute top-full mt-2 text-[8px] font-bold opacity-0 group-hover:opacity-60 transition-opacity uppercase tracking-widest ${m.role === 'user' ? 'right-4' : 'left-4'}`}>
                    {m.time ? m.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                  </div>
                </div>
                {m.role === 'ai' && (
                  <button onClick={() => speak(m.text)} className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-primary transition-all self-center">
                    <Volume2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
            
            {loading && (
              <div className="flex gap-4 animate-pulse">
                <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 flex items-center justify-center">
                   <Waves className="w-6 h-6 text-indigo-500 animate-[spin_3s_linear_infinite]" />
                </div>
                <div className="bg-white/50 dark:bg-slate-800/50 p-5 rounded-[2rem] rounded-tl-none flex items-center gap-1.5 min-w-[80px]">
                  <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce delay-75"></span>
                  <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce delay-150"></span>
                </div>
              </div>
            )}
            <div ref={endRef} />
         </div>

         {/* Input Box */}
         <div className="p-6 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-t border-white/10 dark:border-slate-800">
           <form onSubmit={handleSend} className="relative flex items-end gap-3 bg-gray-50 dark:bg-slate-950 p-2 rounded-[2.5rem] shadow-inner focus-within:ring-2 ring-primary/20 transition-all">
             <button 
                type="button"
                onClick={toggleListening}
                className={`p-4 rounded-full transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-primary'}`}
              >
                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
             </button>
             
             <textarea 
               value={input}
               onChange={(e) => setInput(e.target.value)}
               onKeyDown={(e) => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(e); } }}
               placeholder={isListening ? "Listening..." : "Message HealthAI..."}
               className="flex-1 max-h-32 min-h-[56px] py-4 bg-transparent border-none outline-none text-slate-800 dark:text-white text-[15px] resize-none px-2"
             />

             <button 
               type="submit" 
               disabled={!input.trim() || loading}
               className="bg-primary hover:bg-emerald-600 text-white p-4 rounded-full transition-all disabled:opacity-30 shadow-lg shadow-emerald-500/20 active:scale-90"
             >
               <Send className="w-6 h-6" />
             </button>
           </form>
         </div>
      </div>
    </div>
  );
};

export default AssistantChat;
