
import React from 'react';
import { User } from '../types';

interface NavbarProps {
  user: User;
  onLogout: () => void;
  theme: 'light' | 'dark';
}

const Navbar: React.FC<NavbarProps> = ({ user, onLogout, theme }) => {
  const isDark = theme === 'dark';

  return (
    <nav className={`sticky top-0 z-50 w-full backdrop-blur-md px-6 py-4 flex items-center justify-between border-b transition-colors duration-500 ${
      isDark ? 'bg-slate-950/50 border-white/5 text-white' : 'bg-white/80 border-slate-200 text-slate-900'
    }`}>
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
          <i className="fas fa-robot text-white text-sm"></i>
        </div>
        <span className={`text-xl font-bold tracking-tight ${
          isDark ? 'bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60' : 'text-slate-900'
        }`}>
          GK AI Voice
        </span>
      </div>
      
      <div className="flex items-center gap-6">
        <div className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full border ${
          isDark ? 'bg-white/5 border-white/10' : 'bg-slate-100 border-slate-200'
        }`}>
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <span className={`text-xs font-medium ${isDark ? 'text-white/70' : 'text-slate-600'}`}>GK Core Ready</span>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold leading-none">{user.name}</p>
            <p className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-500'}`}>{user.email}</p>
          </div>
          <button 
            onClick={onLogout}
            className={`p-2 rounded-lg transition-colors ${
              isDark ? 'hover:bg-red-500/10 text-white/60 hover:text-red-400' : 'hover:bg-red-50 text-slate-400 hover:text-red-600'
            }`}
            title="Logout"
          >
            <i className="fas fa-sign-out-alt"></i>
          </button>
        </div>
      </div>
    </nav>
  );
};

// Fix: Add the missing default export for the Navbar component
export default Navbar;
