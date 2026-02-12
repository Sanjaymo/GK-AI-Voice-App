
import React, { useState } from 'react';
import { User, Theme, VoiceSettings } from '../types';
import { storage } from '../services/storage';

interface VoiceProfileProps {
  user: User;
  onUpdate: (user: User) => void;
  theme: Theme;
}

const VoiceProfile: React.FC<VoiceProfileProps> = ({ user, onUpdate, theme }) => {
  const isDark = theme === 'dark';
  
  const defaultVoice = user.gender === 'female' ? 'Kore' : 'Charon';
  const [settings, setSettings] = useState<VoiceSettings>(user.voiceSettings || {
    voiceName: defaultVoice,
    speed: 1.0,
    pitch: 1.0
  });

  const availableVoices = [
    { name: 'Charon', gender: 'male', desc: 'Calm & Intellectual' },
    { name: 'Puck', gender: 'male', desc: 'Warm & Friendly' },
    { name: 'Kore', gender: 'female', desc: 'Bright & Cheerful' },
    { name: 'Fenrir', gender: 'male', desc: 'Strong & Authoritative' },
    { name: 'Zephyr', gender: 'neutral', desc: 'Energetic & Youthful' }
  ];

  const handleSave = () => {
    onUpdate({ ...user, voiceSettings: settings });
    storage.addActivity(user.id, 'PROFILE_UPDATE', `Updated GK Voice to ${settings.voiceName}`);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 md:p-10 animate-fade-in-up">
      <header className="mb-10">
        <h1 className="text-3xl font-bold mb-2">Voice & Personality</h1>
        <p className={`${isDark ? 'text-white/40' : 'text-slate-500'}`}>Customize how GK AI sounds and interacts with you.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className={`p-8 rounded-3xl border transition-all ${isDark ? 'glass border-white/5' : 'bg-white border-slate-200 shadow-sm'}`}>
            <h2 className="text-xl font-bold mb-6">Select GK's Voice</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {availableVoices.map((voice) => (
                <button
                  key={voice.name}
                  onClick={() => setSettings({ ...settings, voiceName: voice.name })}
                  className={`p-6 rounded-2xl border text-left transition-all relative group ${
                    settings.voiceName === voice.name 
                      ? 'bg-blue-600/10 border-blue-500 ring-1 ring-blue-500' 
                      : `${isDark ? 'bg-white/5 border-white/10 hover:border-white/20' : 'bg-slate-50 border-slate-200 hover:border-slate-300'}`
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-lg">{voice.name}</span>
                    <i className={`fas ${voice.gender === 'female' ? 'fa-venus text-pink-400' : voice.gender === 'male' ? 'fa-mars text-blue-400' : 'fa-genderless text-purple-400'}`}></i>
                  </div>
                  <p className={`text-sm ${isDark ? 'text-white/40' : 'text-slate-500'}`}>{voice.desc}</p>
                  
                  {settings.voiceName === voice.name && (
                    <div className="absolute top-4 right-4 text-blue-500">
                      <i className="fas fa-check-circle"></i>
                    </div>
                  )}
                </button>
              ))}
            </div>

            <div className="mt-10 space-y-8 pt-8 border-t border-white/5">
               <h3 className="font-bold flex items-center gap-2">
                 <i className="fas fa-sliders text-blue-500"></i>
                 Speech Modulation
               </h3>
               
               <div className="space-y-6">
                 <div className="space-y-4">
                   <div className="flex justify-between text-sm">
                     <span className="font-medium opacity-60">Speaking Speed</span>
                     <span className="font-bold text-blue-500">{settings.speed}x</span>
                   </div>
                   <input 
                     type="range" min="0.5" max="2.0" step="0.1"
                     className="w-full h-1.5 bg-blue-600/20 rounded-lg appearance-none cursor-pointer accent-blue-600"
                     value={settings.speed}
                     onChange={e => setSettings({ ...settings, speed: parseFloat(e.target.value) })}
                   />
                 </div>

                 <div className="space-y-4">
                   <div className="flex justify-between text-sm">
                     <span className="font-medium opacity-60">Voice Pitch</span>
                     <span className="font-bold text-blue-500">{settings.pitch}x</span>
                   </div>
                   <input 
                     type="range" min="0.5" max="1.5" step="0.1"
                     className="w-full h-1.5 bg-blue-600/20 rounded-lg appearance-none cursor-pointer accent-blue-600"
                     value={settings.pitch}
                     onChange={e => setSettings({ ...settings, pitch: parseFloat(e.target.value) })}
                   />
                 </div>
               </div>
            </div>

            <button 
              onClick={handleSave}
              className="mt-10 w-full bg-blue-600 hover:bg-blue-500 py-4 rounded-xl font-bold shadow-lg shadow-blue-500/20 active:scale-95 transition-all"
            >
              Apply Voice Changes
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <div className={`p-8 rounded-3xl border transition-all ${isDark ? 'glass border-white/5' : 'bg-white border-slate-200 shadow-sm'}`}>
            <h2 className="text-lg font-bold mb-4">Voice Logic</h2>
            <div className="space-y-4 text-sm opacity-70 leading-relaxed">
              <p>GK AI automatically maps its voice based on your gender profile to provide a more natural conversational experience.</p>
              <ul className="space-y-2">
                <li className="flex gap-2">
                  <i className="fas fa-circle-info text-blue-500 mt-1"></i>
                  <span>Male users default to <b>Charon</b>.</span>
                </li>
                <li className="flex gap-2">
                  <i className="fas fa-circle-info text-blue-500 mt-1"></i>
                  <span>Female users default to <b>Kore</b>.</span>
                </li>
              </ul>
              <p className="mt-4 pt-4 border-t border-white/5">You can manually override these defaults anytime using the voice selector.</p>
            </div>
          </div>
          
          <div className={`p-8 rounded-3xl border border-dashed ${isDark ? 'border-white/10' : 'border-slate-200'} flex flex-col items-center justify-center text-center`}>
             <div className="w-16 h-16 bg-blue-600/10 rounded-full flex items-center justify-center text-blue-500 mb-4">
               <i className="fas fa-play"></i>
             </div>
             <p className="text-sm font-bold">Voice Preview</p>
             <p className="text-xs opacity-50 mt-1">Listen to {settings.voiceName}</p>
             <p className="text-[10px] mt-4 text-blue-500 italic">"Hello Sanjay, I am GK. How can I help you today?"</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceProfile;
