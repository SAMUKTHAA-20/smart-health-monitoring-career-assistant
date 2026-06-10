import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { ShieldUser, Calendar, User, Heart, Droplet, Footprints, Image as ImageIcon, Search, Filter } from 'lucide-react';
import { format } from 'date-fns';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMood, setFilterMood] = useState('All');

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        const res = await axios.get('http://127.0.0.1:5001/api/health/all-users', config);
        setData(res.data);
        setFilteredData(res.data);
      } catch (err) {
        console.error("Admin fetch failed:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAllData();
  }, [user]);

  useEffect(() => {
    let result = data.filter(d => 
      d.userId?.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      d.userId?.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
    if (filterMood !== 'All') {
      result = result.filter(d => d.mood === filterMood);
    }
    setFilteredData(result);
  }, [searchTerm, filterMood, data]);

  if (user?.role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
        <ShieldUser className="w-20 h-20 text-red-500 mb-4 opacity-20" />
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Access Denied</h2>
        <p className="text-slate-500">Only health administrators can view this terminal.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-20 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-800 p-6 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-700/50">
        <div>
          <h2 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-3">
            <ShieldUser className="w-8 h-8 text-primary" /> Admin Terminal
          </h2>
          <p className="text-slate-500 text-sm mt-1">Monitoring health activities across the ecosystem.</p>
        </div>
        <div className="flex gap-3">
           <div className="relative">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
             <input 
               placeholder="Search user..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border-none rounded-xl text-sm outline-none w-64"
             />
           </div>
           <select 
             value={filterMood}
             onChange={(e) => setFilterMood(e.target.value)}
             className="bg-slate-50 dark:bg-slate-900 border-none rounded-xl text-sm outline-none px-4 py-2"
           >
             <option value="All">All Moods</option>
             <option value="High">High</option>
             <option value="Medium">Medium</option>
             <option value="Low">Low</option>
           </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-20"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {filteredData.map((item, idx) => (
            <div key={idx} className="bg-white dark:bg-slate-800 p-6 rounded-[2.5rem] border border-slate-100 dark:border-slate-700/50 hover:shadow-xl transition-all group overflow-hidden relative">
              {item.emergencyAlert && <div className="absolute top-0 left-0 w-full h-1 bg-red-500 animate-pulse"></div>}
              
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
                    <User className="w-6 h-6 text-slate-500" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-white capitalize flex items-center gap-2">
                       {item.userId?.name}
                       {item.emergencyAlert && <span className="px-2 py-0.5 bg-red-100 text-red-600 text-[10px] font-black rounded-full animate-bounce">SOS</span>}
                    </h4>
                    <p className="text-xs text-slate-500 font-medium">{item.userId?.email}</p>
                  </div>
                </div>
                <div className="text-right">
                   <div className="flex items-center gap-2 text-slate-400 text-xs font-bold bg-slate-50 dark:bg-slate-900 px-3 py-1.5 rounded-xl">
                      <Calendar className="w-3.5 h-3.5" />
                      {format(new Date(item.date), 'MMM dd, yyyy')}
                   </div>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-3 mb-6">
                 <div className="p-3 bg-blue-50 dark:bg-blue-500/10 rounded-2xl text-center">
                    <Droplet className="w-4 h-4 text-blue-500 mx-auto mb-1" />
                    <span className="block text-sm font-black text-slate-800 dark:text-white">{item.waterIntake}/8</span>
                 </div>
                 <div className="p-3 bg-emerald-50 dark:bg-emerald-500/10 rounded-2xl text-center">
                    <Footprints className="w-4 h-4 text-emerald-500 mx-auto mb-1" />
                    <span className="block text-sm font-black text-slate-800 dark:text-white">{item.steps}</span>
                 </div>
                 <div className="p-3 bg-purple-50 dark:bg-purple-500/10 rounded-2xl text-center">
                    <Heart className="w-4 h-4 text-purple-500 mx-auto mb-1" />
                    <span className="block text-sm font-black text-slate-800 dark:text-white">{item.mood}</span>
                 </div>
                 <div className="p-3 bg-orange-50 dark:bg-orange-500/10 rounded-2xl text-center">
                    <span className="block text-[10px] font-black text-orange-500 uppercase">Score</span>
                    <span className="block text-sm font-black text-slate-800 dark:text-white">{item.pointsEarned}</span>
                 </div>
              </div>

              {item.vitals?.photo && (
                <div className="mt-4">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-2 flex items-center gap-1.5"><ImageIcon className="w-3 h-3" /> Identity Capture (Base64)</p>
                  <div className="aspect-video bg-slate-900 rounded-[2rem] overflow-hidden border border-slate-700/50 group-hover:scale-[1.02] transition-transform duration-500">
                    <img src={item.vitals.photo} alt="Identity Scan" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div className="mt-3 flex gap-4">
                    <div className="text-center bg-slate-900/50 p-2 rounded-xl flex-1 backdrop-blur-sm">
                      <span className="text-[10px] text-slate-500 uppercase font-bold block">Heart Rate</span>
                      <span className="text-sm font-black text-red-400">{item.vitals.heartRate} BPM</span>
                    </div>
                    <div className="text-center bg-slate-900/50 p-2 rounded-xl flex-1 backdrop-blur-sm">
                      <span className="text-[10px] text-slate-500 uppercase font-bold block">Oxygen</span>
                      <span className="text-sm font-black text-blue-400">{item.vitals.oxygen}%</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
