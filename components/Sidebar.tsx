
import React from 'react';
import { Page, User, Theme } from '../types';

interface SidebarProps {
  currentPage: Page;
  setCurrentPage: (p: Page) => void;
  onLogout: () => void;
  theme: Theme;
  toggleTheme: () => void;
  user: User;
}

const Sidebar: React.FC<SidebarProps> = ({ currentPage, setCurrentPage, onLogout, theme, toggleTheme, user }) => {
  const navItems: { id: Page; icon: string; label: string }[] = [
    { id: 'dashboard', icon: 'fa-microphone-lines', label: 'Dashboard' },
    { id: 'activity', icon: 'fa-comment-dots', label: 'Recent Talks' },
    { id: 'voice-profile', icon: 'fa-sliders', label: 'Voice Profile' },
    { id: 'profile', icon: 'fa-user-circle', label: 'My Identity' },
    { id: 'support', icon: 'fa-circle-question', label: 'Help Desk' },
  ];

  const isDark = theme === 'dark';

  return (
    <aside className={`w-20 md:w-64 flex flex-col border-r transition-colors duration-500 ${
      isDark ? 'bg-slate-900 border-white/5' : 'bg-slate-50 border-slate-200 shadow-sm'
    }`}>
      <div className="p-8 flex items-center gap-4">
        <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/20 rotate-3">
          <i className="fas fa-robot text-white text-xl"></i>
        </div>
        <span className={`text-xl font-black tracking-tight hidden md:block ${isDark ? 'text-white' : 'text-slate-900'}`}>
          GK AI
        </span>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setCurrentPage(item.id)}
            className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all ${
              currentPage === item.id 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' 
                : `${isDark ? 'text-slate-400 hover:bg-white/5 hover:text-white' : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900'}`
            }`}
          >
            <i className={`fas ${item.icon} w-5 text-center text-lg`}></i>
            <span className="font-bold hidden md:block">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-6 space-y-4">
        <button 
          onClick={toggleTheme}
          className={`w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all border ${
            isDark 
              ? 'bg-white/5 border-white/5 text-slate-400 hover:text-white' 
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900 shadow-sm'
          }`}
        >
          <i className={`fas ${isDark ? 'fa-sun text-yellow-500' : 'fa-moon text-blue-600'} w-5 text-center`}></i>
          <span className="font-bold hidden md:block capitalize">{theme} Mode</span>
        </button>

        <div className={`pt-6 border-t ${isDark ? 'border-white/5' : 'border-slate-200'}`}>
          <div className="flex items-center gap-4 px-2 mb-6">
            <div className={`w-11 h-11 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-lg shadow-sm ${
              isDark ? 'bg-slate-800 text-blue-400' : 'bg-blue-600 text-white'
            }`}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="hidden md:block min-w-0">
              <p className={`text-sm font-bold truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>{user.name}</p>
              <p className={`text-[10px] font-black uppercase tracking-widest ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                {user.isPremium ? 'Premium' : 'Free Tier'}
              </p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-red-500 font-bold hover:bg-red-500/10 transition-all ${!isDark && 'hover:bg-red-50'}`}
          >
            <i className="fas fa-power-off w-5 text-center text-lg"></i>
            <span className="hidden md:block">Logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
