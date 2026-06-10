import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Activity, Mail, Lock, User } from 'lucide-react';

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await register(name, email, password);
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
          <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center shadow-lg shadow-blue-500/30 mb-4">
            <Activity className="text-white w-7 h-7" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Create Account</h2>
          <p className="text-slate-500">Start your smart health journey</p>
        </div>

        {error && <div className="bg-red-500/10 text-red-500 p-3 rounded-xl text-sm mb-6 text-center border border-red-500/20">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="text" required placeholder="Full Name"
              className="w-full bg-gray-100 dark:bg-slate-800 border-none rounded-xl py-3 pl-10 pr-4 text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
              value={name} onChange={e => setName(e.target.value)}
            />
          </div>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="email" required placeholder="Email Address"
              className="w-full bg-gray-100 dark:bg-slate-800 border-none rounded-xl py-3 pl-10 pr-4 text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
              value={email} onChange={e => setEmail(e.target.value)}
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="password" required placeholder="Password" minLength="6"
              className="w-full bg-gray-100 dark:bg-slate-800 border-none rounded-xl py-3 pl-10 pr-4 text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
              value={password} onChange={e => setPassword(e.target.value)}
            />
          </div>
          
          <button type="submit" className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 rounded-xl transition shadow-lg shadow-blue-500/30 mt-4">
            Sign Up
          </button>
        </form>

        <p className="text-center mt-6 text-sm text-slate-500">
          Already have an account? <Link to="/login" className="text-blue-500 hover:underline font-bold">Log in</Link>
        </p>
      </div>
    </div>
  );
};
export default Signup;
