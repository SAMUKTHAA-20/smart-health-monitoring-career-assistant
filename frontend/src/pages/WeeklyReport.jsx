import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Calendar, TrendingUp, Award, Loader2 } from 'lucide-react';
import { useHealth } from '../context/HealthContext';
import { useAuth } from '../context/AuthContext';
import { format, parseISO } from 'date-fns';
import axios from 'axios';

const WeeklyReport = () => {
  const { stats } = useHealth();
  const { user } = useAuth();
  const [history, setHistory] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchHistory = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        const res = await axios.get('http://127.0.0.1:5001/api/health/history', config);
        const mappedData = res.data.map(d => ({
          day: format(parseISO(d.date), 'EEE'),
          steps: d.steps || 0,
          water: d.waterIntake || 0,
          screen: d.screenTime || 0
        }));
        setHistory(mappedData);
      } catch (err) {
        console.error("Failed to fetch history:", err);
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchHistory();
  }, [user]);

  const chartData = history.length > 0 ? history : [
    { day: 'No Data', steps: 0, water: 0, screen: 0 }
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700/50">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            Weekly Health Report <Calendar className="w-5 h-5 text-indigo-500" />
          </h2>
          <p className="text-xs text-slate-500">Analyze your 7-day trailing physical progress.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="card bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-0 shadow-lg shadow-indigo-500/20">
            <h3 className="text-white/80 font-medium mb-1">Total Points Earned</h3>
            <p className="text-4xl font-bold flex items-center gap-2">{stats?.points || 0} <Award className="w-8 h-8 opacity-50"/></p>
         </div>
         <div className="card bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-0 shadow-lg shadow-emerald-500/20">
            <h3 className="text-white/80 font-medium mb-1">Current Consistency</h3>
            <p className="text-4xl font-bold flex items-center gap-2">{stats?.currentStreak || 0} Days <TrendingUp className="w-8 h-8 opacity-50"/></p>
         </div>
         <div className="card bg-gradient-to-br from-orange-500 to-red-600 text-white border-0 shadow-lg shadow-orange-500/20">
            <h3 className="text-white/80 font-medium mb-1">Best Streak</h3>
            <p className="text-4xl font-bold flex items-center gap-2">🔥 {stats?.longestStreak || 0} Days</p>
         </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center">
          <h3 className="font-bold text-slate-800 dark:text-white">Activity Overview</h3>
        </div>
        <div className="h-96 w-full p-4 relative">
          {loading && (
            <div className="absolute inset-0 bg-white/50 dark:bg-slate-800/50 flex items-center justify-center z-10 backdrop-blur-sm">
              <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
            </div>
          )}
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} dy={10} />
              <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} dx={-10} />
              <YAxis yAxisId="right" orientation="right" hide />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }} itemStyle={{ color: '#fff' }} border={0} />
              <Line yAxisId="left" type="monotone" name="Steps" dataKey="steps" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981', strokeWidth: 2 }} activeDot={{ r: 6 }} />
              <Line yAxisId="right" type="monotone" name="Water (Glasses)" dataKey="water" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2 }} />
              <Line yAxisId="right" type="monotone" name="Screen Time (Mins)" dataKey="screen" stroke="#f43f5e" strokeWidth={3} dot={{ r: 4, fill: '#f43f5e', strokeWidth: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default WeeklyReport;
