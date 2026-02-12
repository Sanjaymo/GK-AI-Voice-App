
import React, { useState } from 'react';
import { User, Theme } from '../types';
import { storage } from '../services/storage';

interface ProfileProps {
  user: User;
  onUpdate: (user: User) => void;
  theme: Theme;
}

const Profile: React.FC<ProfileProps> = ({ user, onUpdate, theme }) => {
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio || '');
  const [location, setLocation] = useState(user.location || '');
  const [gender, setGender] = useState(user.gender || 'male');
  const [isEditing, setIsEditing] = useState(false);
  const [isUpgrading, setIsUpgrading] = useState(false);

  const isDark = theme === 'dark';

  const handleSave = () => {
    const updatedUser = { ...user, name, bio, location, gender };
    
    // Automatically adjust voice if user hasn't set a custom one yet
    if (!updatedUser.voiceSettings) {
      updatedUser.voiceSettings = {
        voiceName: gender === 'female' ? 'Kore' : 'Charon',
        speed: 1.0,
        pitch: 1.0
      };
    } else if (gender === 'female' && ['Charon', 'Puck', 'Fenrir'].includes(updatedUser.voiceSettings.voiceName)) {
        updatedUser.voiceSettings.voiceName = 'Kore';
    } else if (gender === 'male' && updatedUser.voiceSettings.voiceName === 'Kore') {
        updatedUser.voiceSettings.voiceName = 'Charon';
    }

    onUpdate(updatedUser);
    setIsEditing(false);
    storage.addActivity(user.id, 'PROFILE_UPDATE', 'Updated GK AI profile details and gender');
  };

  const handleUpgrade = () => {
    setIsUpgrading(true);
    setTimeout(() => {
      const updatedUser = { ...user, isPremium: true };
      onUpdate(updatedUser);
      setIsUpgrading(false);
      storage.addActivity(user.id, 'PREMIUM_UPGRADE', 'Upgraded to GK AI Premium Plan');
    }, 2000);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 md:p-10 animate-fade-in-up">
      <header className="mb-10">
        <h1 className="text-3xl font-bold mb-2">GK Account</h1>
        <p className={`${isDark ? 'text-white/40' : 'text-slate-500'}`}>Manage your persona and GK AI experience levels.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className={`p-8 rounded-3xl border transition-all ${isDark ? 'glass border-white/5' : 'bg-white border-slate-200 shadow-sm'}`}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">GK Persona</h2>
              {!isEditing ? (
                <button onClick={() => setIsEditing(true)} className="text-blue-500 hover:text-blue-400 font-medium">Edit</button>
              ) : (
                <div className="flex gap-4">
                   <button onClick={() => setIsEditing(false)} className={`${isDark ? 'text-white/40' : 'text-slate-400'}`}>Cancel</button>
                   <button onClick={handleSave} className="text-green-500 font-bold">Save</button>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-6 pb-6 border-b border-white/5">
                <div className={`w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold ${isDark ? 'bg-slate-800 text-blue-400' : 'bg-slate-100 text-blue-600'}`}>
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-lg">{user.name}</h3>
                  <p className={`${isDark ? 'text-white/40' : 'text-slate-500'} text-sm`}>{user.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                <div className="space-y-2">
                  <label className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-white/30' : 'text-slate-400'}`}>Full Name</label>
                  {isEditing ? (
                    <input 
                      className={`w-full px-4 py-2 rounded-xl border ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'}`}
                      value={name} onChange={e => setName(e.target.value)}
                    />
                  ) : (
                    <p className="font-medium">{user.name}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-white/30' : 'text-slate-400'}`}>Gender</label>
                  {isEditing ? (
                    <div className="flex gap-4">
                      {['male', 'female', 'other'].map((g) => (
                        <button
                          key={g}
                          onClick={() => setGender(g as any)}
                          className={`px-4 py-2 rounded-xl border text-sm capitalize transition-all ${gender === g ? 'bg-blue-600 border-blue-600 text-white' : `${isDark ? 'bg-white/5 border-white/10 text-white/40' : 'bg-slate-50 border-slate-200 text-slate-500'}`}`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="font-medium capitalize">{user.gender || 'Not specified'}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-white/30' : 'text-slate-400'}`}>Location</label>
                  {isEditing ? (
                    <input 
                      placeholder="e.g. San Francisco, CA"
                      className={`w-full px-4 py-2 rounded-xl border ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'}`}
                      value={location} onChange={e => setLocation(e.target.value)}
                    />
                  ) : (
                    <p className="font-medium">{user.location || 'Earth'}</p>
                  )}
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-white/30' : 'text-slate-400'}`}>Bio</label>
                  {isEditing ? (
                    <textarea 
                      rows={3}
                      placeholder="Tell us about yourself..."
                      className={`w-full px-4 py-2 rounded-xl border ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'}`}
                      value={bio} onChange={e => setBio(e.target.value)}
                    />
                  ) : (
                    <p className={`${isDark ? 'text-white/60' : 'text-slate-600'}`}>{user.bio || 'Sharing moments with GK AI.'}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className={`p-8 rounded-3xl border relative overflow-hidden transition-all ${user.isPremium ? (isDark ? 'bg-blue-600/10 border-blue-500/50' : 'bg-blue-50 border-blue-200') : (isDark ? 'glass border-white/5' : 'bg-white border-slate-200 shadow-sm')}`}>
            {!user.isPremium && (
               <div className="absolute top-0 right-0 p-3 bg-blue-600 text-white text-[10px] font-bold uppercase rounded-bl-xl tracking-tighter">
                Most Popular
               </div>
            )}
            
            <h2 className="text-xl font-bold mb-4">GK AI Premium</h2>
            <ul className="space-y-3 mb-8">
              <li className="flex items-start gap-3 text-sm">
                <i className="fas fa-check-circle text-blue-500 mt-1"></i>
                <span>Deep Emotional Intelligence</span>
              </li>
              <li className="flex items-start gap-3 text-sm">
                <i className="fas fa-check-circle text-blue-500 mt-1"></i>
                <span>Custom Character Skins</span>
              </li>
              <li className="flex items-start gap-3 text-sm">
                <i className="fas fa-check-circle text-blue-500 mt-1"></i>
                <span>24/7 Priority GK Sync</span>
              </li>
            </ul>

            {user.isPremium ? (
              <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-green-500 text-center font-bold">
                Elite GK Access
              </div>
            ) : (
              <button 
                onClick={handleUpgrade}
                disabled={isUpgrading}
                className="w-full bg-blue-600 hover:bg-blue-500 py-4 rounded-xl font-bold shadow-xl shadow-blue-500/20 active:scale-95 transition-all flex items-center justify-center gap-3"
              >
                {isUpgrading ? (
                   <i className="fas fa-spinner animate-spin"></i>
                ) : (
                  <>Go Elite — $19/mo</>
                )}
              </button>
            )}
          </div>

          <div className={`p-6 rounded-3xl border ${isDark ? 'glass border-white/5' : 'bg-white border-slate-200'}`}>
            <h3 className="font-bold mb-4">GK AI Health</h3>
            <div className="flex items-center gap-4">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              <span className="text-sm">Human Support: <b>Online</b></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
