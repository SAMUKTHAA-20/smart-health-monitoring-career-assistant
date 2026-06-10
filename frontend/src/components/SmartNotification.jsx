import React from 'react';
import { useHealth } from '../context/HealthContext';
import { AlertCircle, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SmartNotification = () => {
  const { alerts, clearAlert } = useHealth();

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 pointer-events-none">
      <AnimatePresence>
        {alerts.map((alert, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-2xl shadow-xl border backdrop-blur-md w-80 
              ${alert.type === 'danger' 
                ? 'bg-red-500/10 border-red-500/20 text-red-500' 
                : 'bg-orange-500/10 border-orange-500/20 text-orange-500'}`}
          >
            <AlertCircle className="w-6 h-6 shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold text-sm mb-1">Health Warning</h4>
              <p className="text-xs opacity-90 leading-snug">{alert.message}</p>
            </div>
            <button onClick={() => clearAlert(index)} className="shrink-0 hover:bg-white/10 rounded-full p-1 transition-colors">
              <XCircle className="w-5 h-5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default SmartNotification;
