import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Activity, Mail, Lock } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await login(email, password);
    if (res.success) {
      navigate('/');
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-darkBg p-4">
      <div className="card w-full max-w-md p-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center shadow-lg shadow-primary/30 mb-4">
            <Activity className="text-white w-7 h-7" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Welcome Back</h2>
          <p className="text-slate-500">Sign in to your Health Assistant</p>
        </div>

        {error && <div className="bg-red-500/10 text-red-500 p-3 rounded-xl text-sm mb-6 text-center border border-red-500/20">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="email" required placeholder="Email Address"
              className="w-full bg-gray-100 dark:bg-slate-800 border-none rounded-xl py-3 pl-10 pr-4 text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              value={email} onChange={e => setEmail(e.target.value)}
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="password" required placeholder="Password"
              className="w-full bg-gray-100 dark:bg-slate-800 border-none rounded-xl py-3 pl-10 pr-4 text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              value={password} onChange={e => setPassword(e.target.value)}
            />
          </div>
          
          <button type="submit" className="w-full bg-primary hover:bg-emerald-600 text-white font-bold py-3 rounded-xl transition shadow-lg shadow-emerald-500/30 mt-4">
            Login
          </button>
        </form>

        <p className="text-center mt-6 text-sm text-slate-500">
          Don't have an account? <Link to="/signup" className="text-primary hover:underline font-bold">Sign up</Link>
        </p>
      </div>
    </div>
  );
};
export default Login;
