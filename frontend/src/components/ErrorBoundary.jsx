import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Dashboard Crash Captured:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center bg-red-50 dark:bg-red-900/10 rounded-[2rem] border border-red-200 dark:border-red-500/20 shadow-xl">
          <div className="w-20 h-20 bg-red-500 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-red-500/30">
            <AlertTriangle className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-2">Something went wrong</h2>
          <p className="text-slate-500 dark:text-slate-400 max-w-sm mb-8">
            We encountered an unexpected error while loading your health dashboard. Your data is safe.
          </p>
          <button 
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 bg-slate-800 dark:bg-white text-white dark:text-slate-900 px-8 py-3 rounded-2xl font-bold transition hover:scale-105 active:scale-95"
          >
            <RefreshCw className="w-5 h-5" /> Reload Dashboard
          </button>
        </div>
      );
    }

    return this.props.children; 
  }
}

export default ErrorBoundary;
