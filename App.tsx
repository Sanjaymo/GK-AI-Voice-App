
import React, { useState, useEffect } from 'react';
import { AuthMode, User, Theme, Page } from './types';
import { storage } from './services/storage';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import ActivityPage from './pages/Activity';
import Support from './pages/Support';
import VoiceProfile from './pages/VoiceProfile';
import Sidebar from './components/Sidebar';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>(AuthMode.LOGIN);
  const [theme, setTheme] = useState<Theme>('dark');
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');

  useEffect(() => {
    const stored = localStorage.getItem('gemini_voice_current_session');
    if (stored) {
      const u = JSON.parse(stored);
      setUser(u);
      setIsAuthenticated(true);
    }
    const storedTheme = localStorage.getItem('gemini_voice_theme') as Theme;
    if (storedTheme) setTheme(storedTheme);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('gemini_voice_theme', newTheme);
  };

  const handleLogin = (userData: User) => {
    let existing = storage.authenticate(userData.email);
    if (!existing) {
      existing = { ...userData, isPremium: false };
      storage.saveUser(existing);
    }
    setUser(existing);
    setIsAuthenticated(true);
    localStorage.setItem('gemini_voice_current_session', JSON.stringify(existing));
    storage.addActivity(existing.id, 'LOGIN', 'Successfully logged into the platform');
  };

  const handleLogout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('gemini_voice_current_session');
  };

  const updateUser = (updated: User) => {
    setUser(updated);
    storage.saveUser(updated);
    localStorage.setItem('gemini_voice_current_session', JSON.stringify(updated));
  };

  if (!isAuthenticated) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 transition-colors duration-500 ${theme === 'dark' ? 'bg-slate-950' : 'bg-slate-50'}`}>
        <Auth 
          mode={authMode} 
          setMode={setAuthMode} 
          onLoginSuccess={handleLogin} 
          theme={theme}
        />
      </div>
    );
  }

  return (
    <div className={`flex min-h-screen transition-colors duration-500 ${theme === 'dark' ? 'bg-slate-950 text-white' : 'bg-white text-slate-900'}`}>
      <Sidebar 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage} 
        onLogout={handleLogout} 
        theme={theme}
        toggleTheme={toggleTheme}
        user={user!}
      />
      
      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 overflow-y-auto">
          {currentPage === 'dashboard' && (
            <Dashboard 
              user={user!} 
              onLogout={handleLogout} 
              theme={theme} 
              onNavigate={setCurrentPage} 
            />
          )}
          {currentPage === 'profile' && <Profile user={user!} onUpdate={updateUser} theme={theme} />}
          {currentPage === 'voice-profile' && <VoiceProfile user={user!} onUpdate={updateUser} theme={theme} />}
          {currentPage === 'activity' && <ActivityPage user={user!} theme={theme} />}
          {currentPage === 'support' && <Support theme={theme} />}
        </main>
      </div>
    </div>
  );
};

export default App;
