import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { Activity, MessageCircle, ScanFace, Droplet, Moon, Footprints, AlertTriangle, Menu, X, Sun, Moon as MoonIcon, Globe, LogOut, Phone, FileUp } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import Trackers from './pages/Trackers';
import AssistantChat from './pages/AssistantChat';
import FaceScanMock from './pages/FaceScanMock';
import AdminDashboard from './pages/AdminDashboard';
import WeeklyReport from './pages/WeeklyReport';
import ReportAnalyzer from './pages/ReportAnalyzer';
import Login from './pages/Login';
import Signup from './pages/Signup';
import SmartNotification from './components/SmartNotification';
import ErrorBoundary from './components/ErrorBoundary';
import { HealthProvider, useHealth } from './context/HealthContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useTranslation } from 'react-i18next';
import './i18n';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  return user ? children : <Navigate to="/login" />;
}

function SOSModal() {
  const { setShowSOS, emergencyContacts, healthData } = useHealth();
  const [countdown, setCountdown] = useState(5);
  const [location, setLocation] = useState(null);
  const [autoSmsSent, setAutoSmsSent] = useState(false);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => setLocation(`https://maps.google.com/?q=${pos.coords.latitude},${pos.coords.longitude}`),
      () => setLocation('Location unavailable')
    );
  }, []);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
      return () => clearTimeout(timer);
    } else if (!autoSmsSent) {
      const contact = emergencyContacts[0];
      if (contact && contact.phone) {
        const body = `🆘 EMERGENCY! I need help immediately. Location: ${location || 'unknown'}. Health: Water ${healthData.waterIntake}/8 glasses, Steps ${healthData.steps}.`;
        window.open(`sms:${contact.phone}?body=${encodeURIComponent(body)}`);
      }
      setAutoSmsSent(true);
    }
  }, [countdown]);

  const primaryContact = emergencyContacts[0];
  const smsBody = encodeURIComponent(`🆘 EMERGENCY! I need help. Location: ${location || 'Fetching...'} | Water: ${healthData.waterIntake}/8 | Steps: ${healthData.steps}`);

  return (
    <div className="fixed inset-0 bg-red-900/90 backdrop-blur-xl z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-red-500 rounded-[3rem] p-8 max-w-md w-full shadow-2xl text-center text-white border border-red-400 relative overflow-hidden">
        {/* Progress bar countdown */}
        <div className="absolute top-0 left-0 w-full h-2 bg-white/20">
          <div className="h-full bg-white transition-all duration-1000" style={{ width: `${(countdown / 5) * 100}%` }}></div>
        </div>

        <AlertTriangle className="w-20 h-20 mx-auto mb-4 animate-bounce" />
        <h2 className="text-4xl font-black mb-2 tracking-tighter">EMERGENCY SOS</h2>
        <p className="text-red-100 mb-6 font-medium text-sm">
          {countdown > 0 && primaryContact
            ? `📱 Auto-SMS sending to ${primaryContact.name} in ${countdown}s...`
            : primaryContact ? '✅ Emergency SMS triggered!' : '⚠️ Missing Emergency Contact!'}
        </p>

        <div className="space-y-3">
          {primaryContact ? (
            <>
              {/* Always show Call button for contact */}
              <a
                href={`tel:${primaryContact.phone}`}
                className="w-full flex items-center justify-center gap-3 bg-white text-red-600 font-black py-5 rounded-2xl transition shadow-xl hover:scale-[1.02] active:scale-95 text-lg"
              >
                <Phone className="w-6 h-6" />
                CALL {primaryContact.name.toUpperCase()}
              </a>

              {/* Always show SMS button for contact */}
              <a
                href={`sms:${primaryContact.phone}?body=${smsBody}`}
                className="w-full flex items-center justify-center gap-3 bg-red-600 border-2 border-white text-white font-black py-4 rounded-2xl transition hover:bg-red-700 active:scale-95"
              >
                <MessageCircle className="w-5 h-5" />
                SMS {primaryContact.name.toUpperCase()}
              </a>
            </>
          ) : (
            <div className="bg-red-600/50 border border-red-400 border-dashed rounded-xl p-4 text-sm font-medium">
              You haven't set up an emergency contact. Please go setup your contact profile in Dashboard settings to enable alerts.
            </div>
          )}

          <button
            onClick={() => setShowSOS(false)}
            className="w-full text-red-200 font-bold hover:text-white transition py-2 text-sm"
          >
            DISMISS ALERT
          </button>
        </div>
      </div>
    </div>
  );
}

function Layout({ children }) {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { showSOS, setShowSOS } = useHealth();
  const [mobileMenu, setMobileMenu] = useState(false);
  const [darkMode, setDarkMode] = useState(true);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
  };

  React.useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  if (!user) return <>{children}</>;

  const navItems = [
    { path: '/', icon: Activity, label: t('Dashboard') },
    { path: '/report', icon: Droplet, label: t('Weekly Report') },
    { path: '/chat', icon: MessageCircle, label: t('Chat') },
    { path: '/scan', icon: ScanFace, label: t('Symptom Check') },
    { path: '/upload-report', icon: FileUp, label: 'Lab Report' },
  ];

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-darkBg transition-colors overflow-hidden">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-darkCard border-r border-gray-200 dark:border-slate-800 shadow-sm z-10">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
            <Activity className="text-white w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">HealthAI</h1>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map((item) => (
            <Link key={item.path} to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                location.pathname === item.path 
                ? 'bg-primary/10 text-primary font-medium' 
                : 'text-slate-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800'
              }`}>
              <item.icon className="w-5 h-5" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="p-4 space-y-2 border-t border-gray-200 dark:border-slate-800">
           <button onClick={logout} className="w-full flex items-center justify-center gap-2 text-slate-500 hover:text-slate-800 dark:hover:text-white py-2 transition text-sm">
             <LogOut className="w-4 h-4" /> Logout
           </button>
            <button onClick={() => setShowSOS(true)} className="w-full flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white py-3 rounded-xl transition shadow-lg shadow-red-500/20 font-black tracking-widest uppercase text-sm">
              <AlertTriangle className="w-5 h-5 animate-pulse" />
              SOS EMERGENCY
            </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Top Navbar */}
        <header className="h-20 bg-white/80 dark:bg-darkCard/80 backdrop-blur-md border-b border-gray-200 dark:border-slate-800 flex items-center justify-between px-6 z-10 transition-colors">
           <div className="flex items-center gap-4 md:hidden">
            <button onClick={() => setMobileMenu(true)} className="text-slate-600 dark:text-slate-300">
              <Menu />
            </button>
            <h1 className="text-lg font-bold text-slate-800 dark:text-white">HealthAI</h1>
           </div>
           
           <div className="flex items-center gap-4 ml-auto">
             <div className="flex items-center gap-2 bg-gray-100 dark:bg-slate-800 rounded-lg px-2 py-1">
               <Globe className="w-4 h-4 text-slate-500" />
               <select onChange={e => i18n.changeLanguage(e.target.value)} value={i18n.language} className="bg-transparent text-sm text-slate-700 dark:text-slate-300 outline-none border-none max-w-[100px]">
                 <option value="en">English</option>
                 <option value="ta">தமிழ்</option>
                 <option value="hi">हिंदी</option>
                 <option value="es">Español</option>
                 <option value="fr">Français</option>
                 <option value="de">Deutsch</option>
                 <option value="te">తెలుగు</option>
                 <option value="ml">മലയാളം</option>
               </select>
             </div>
             
             <button onClick={toggleDarkMode} className="p-2 rounded-full bg-gray-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700 transition">
               {darkMode ? <Sun className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
             </button>
             
             <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-blue-500 border-2 border-white dark:border-darkCard shadow-md flex items-center justify-center text-white font-bold text-sm">
                {user?.name?.charAt(0).toUpperCase()}
             </div>
           </div>
        </header>

        {mobileMenu && (
          <div className="fixed inset-0 bg-black/50 z-50 md:hidden flex">
            <aside className="w-64 bg-white dark:bg-darkCard h-full flex flex-col p-4">
               <div className="flex justify-between items-center mb-8">
                <span className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">HealthAI</span>
                <button onClick={() => setMobileMenu(false)} className="text-slate-600 dark:text-slate-300"><X/></button>
               </div>
               <nav className="flex-1 space-y-2">
                {navItems.map((item) => (
                  <Link key={item.path} to={item.path} onClick={() => setMobileMenu(false)}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-slate-600 dark:text-slate-400">
                    <item.icon className="w-5 h-5" />
                    {item.label}
                  </Link>
                ))}
              </nav>
            </aside>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 md:p-8 no-scrollbar scroll-smooth">
           {children}
        </div>
      </main>
      
      <SmartNotification />
      {showSOS && <SOSModal />}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <HealthProvider>
        <Router>
          <Layout>
            <ErrorBoundary>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/report" element={<ProtectedRoute><WeeklyReport /></ProtectedRoute>} />
                <Route path="/chat" element={<ProtectedRoute><AssistantChat /></ProtectedRoute>} />
                <Route path="/scan" element={<ProtectedRoute><FaceScanMock /></ProtectedRoute>} />
                <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
                <Route path="/upload-report" element={<ProtectedRoute><ReportAnalyzer /></ProtectedRoute>} />
              </Routes>
            </ErrorBoundary>
          </Layout>
        </Router>
      </HealthProvider>
    </AuthProvider>
  );
}

export default App;
