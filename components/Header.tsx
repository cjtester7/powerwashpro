
/**
 * @file Header.tsx
 * @version 3.0
 * @description Added fully integrated Chat export transcript action in header next to Reset button.
 */

import React from 'react';
import { Droplets, RotateCcw, Download } from 'lucide-react';

interface HeaderProps {
  onReset?: () => void;
  onExport?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onReset, onExport }) => {
  return (
    <header className="bg-slate-900/80 backdrop-blur-md shadow-lg p-4 flex items-center justify-between sticky top-0 z-30 border-b border-slate-800 px-6">
      <div className="flex items-center">
        <Droplets className="w-8 h-8 text-cyan-400 animate-pulse" />
        <h1 className="text-xl md:text-2xl font-bold text-white ml-3 tracking-tight select-none">
          PowerWash <span className="text-cyan-400">Pro</span> AI
        </h1>
      </div>
      
      <div className="flex items-center gap-2">
        {onExport && (
          <button
            onClick={onExport}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 hover:text-white transition-all cursor-pointer select-none border border-slate-700/50 shadow"
            title="Export chat transcript as Markdown"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Export Chat</span>
          </button>
        )}

        {onReset && (
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 hover:text-white transition-all cursor-pointer select-none border border-slate-700/50 shadow"
            title="Reset conversation and forms"
          >
            <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Reset Session</span>
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;
