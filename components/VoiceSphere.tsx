
import React from 'react';
import { VoiceState, Theme } from '../types';

interface VoiceSphereProps {
  state: VoiceState;
  theme: Theme;
}

const VoiceSphere: React.FC<VoiceSphereProps> = ({ state, theme }) => {
  const isListening = state === VoiceState.LISTENING;
  const isSpeaking = state === VoiceState.SPEAKING;
  const isIdle = state === VoiceState.IDLE;
  const isError = state === VoiceState.ERROR;
  const isConnecting = state === VoiceState.CONNECTING;
  const isDark = theme === 'dark';

  return (
    <div className="relative flex items-center justify-center w-80 h-80 mx-auto group">
      {/* Outer Glow & Orbital rings */}
      <div className={`absolute inset-0 rounded-full border border-dashed transition-all duration-1000 ${
        isDark ? 'border-blue-500/10' : 'border-blue-600/20'
      } ${isListening || isSpeaking ? 'rotate-orbital-fast scale-110 opacity-60' : 'rotate-orbital-slow opacity-20'}`}></div>
      
      {/* Dynamic Background Glow */}
      <div className={`absolute inset-10 rounded-full transition-all duration-700 blur-[80px] ${
        isSpeaking ? (isDark ? 'bg-blue-500/20' : 'bg-blue-600/30') : 
        isListening ? (isDark ? 'bg-cyan-500/15' : 'bg-cyan-600/20') : 
        isError ? 'bg-red-500/10' : (isDark ? 'bg-blue-600/5' : 'bg-blue-500/10')
      } scale-125`}></div>

      {/* GK Character Head */}
      <div className={`relative w-48 h-52 transition-all duration-700 z-20 ${isSpeaking ? 'scale-110' : 'scale-100'} floating-anim`}>
        <svg viewBox="0 0 200 240" className="w-full h-full drop-shadow-[0_20px_35px_rgba(0,0,0,0.3)]">
          <defs>
            <linearGradient id="headGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isDark ? "#1e293b" : "#f1f5f9"} />
              <stop offset="100%" stopColor={isDark ? "#0f172a" : "#e2e8f0"} />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          {/* Main Head Shape */}
          <path 
            d="M40 80 Q40 40 100 40 Q160 40 160 80 L160 160 Q160 200 100 200 Q40 200 40 160 Z" 
            fill="url(#headGrad)" 
            stroke={isError ? "#ef4444" : isListening ? "#0891b2" : isSpeaking ? "#2563eb" : (isDark ? "#475569" : "#cbd5e1")}
            strokeWidth="4"
            className="transition-all duration-500 ease-in-out"
          />
          
          {/* Reactive Antennae */}
          <rect x="22" y="90" width="10" height="40" rx="5" fill="#3b82f6" className={`transition-all duration-500 ${isListening ? 'translate-x-[-8px] scale-y-125' : isSpeaking ? 'translate-x-[-4px]' : ''}`} />
          <rect x="168" y="90" width="10" height="40" rx="5" fill="#3b82f6" className={`transition-all duration-500 ${isListening ? 'translate-x-[8px] scale-y-125' : isSpeaking ? 'translate-x-[4px]' : ''}`} />

          {/* Eyes Section */}
          <g className="transition-transform duration-500 ease-out">
            {isError ? (
              <g filter="url(#glow)">
                <path d="M70 100 L90 120 M90 100 L70 120" stroke="#ef4444" strokeWidth="5" strokeLinecap="round" />
                <path d="M110 100 L130 120 M130 100 L110 120" stroke="#ef4444" strokeWidth="5" strokeLinecap="round" />
              </g>
            ) : isConnecting ? (
              <g className="animate-search-eyes">
                <circle cx="80" cy="110" r="10" fill="#3b82f6" filter="url(#glow)" />
                <circle cx="120" cy="110" r="10" fill="#3b82f6" filter="url(#glow)" />
              </g>
            ) : isSpeaking ? (
              <g className="transition-all duration-300">
                <path d="M70 115 Q80 102 90 115" fill="none" stroke="#2563eb" strokeWidth="7" strokeLinecap="round" filter="url(#glow)" />
                <path d="M110 115 Q120 102 130 115" fill="none" stroke="#2563eb" strokeWidth="7" strokeLinecap="round" filter="url(#glow)" />
              </g>
            ) : isListening ? (
              <g>
                <circle cx="80" cy="110" r="14" fill="#06b6d4" filter="url(#glow)" />
                <circle cx="120" cy="110" r="14" fill="#06b6d4" filter="url(#glow)" />
                <circle cx="84" cy="106" r="4" fill="white" />
                <circle cx="124" cy="106" r="4" fill="white" />
              </g>
            ) : (
              <g className="animate-blink">
                <circle cx="80" cy="110" r="9" fill={isDark ? "#475569" : "#94a3b8"} className="transition-all duration-300 group-hover:fill-blue-500" />
                <circle cx="120" cy="110" r="9" fill={isDark ? "#475569" : "#94a3b8"} className="transition-all duration-300 group-hover:fill-blue-500" />
              </g>
            )}
          </g>

          {/* Mouth Section */}
          <g className="transition-all duration-500">
            {isSpeaking ? (
              <rect x="80" y="145" width="40" height="15" rx="8" fill="#2563eb" className="animate-talk-mouth" filter="url(#glow)" />
            ) : isListening ? (
              <circle cx="100" cy="155" r="7" fill="none" stroke="#0891b2" strokeWidth="3" filter="url(#glow)" />
            ) : isError ? (
              <path d="M80 165 Q100 148 120 165" fill="none" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
            ) : (
              <path d="M85 155 Q100 168 115 155" fill="none" stroke={isDark ? "#475569" : "#94a3b8"} strokeWidth="3" strokeLinecap="round" className="transition-all duration-300 group-hover:stroke-blue-500 group-hover:translate-y-1" />
            )}
          </g>
        </svg>

        {/* Dynamic Waveform Visualizer */}
        {isSpeaking && (
          <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex gap-1.5 items-end h-10 px-4">
            {[...Array(7)].map((_, i) => (
              <div 
                key={i} 
                className="w-1.5 bg-gradient-to-t from-blue-600 to-cyan-500 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.3)]"
                style={{
                  height: `${30 + Math.random() * 70}%`,
                  animation: `bar-bounce 0.3s ease-in-out infinite alternate ${i * 0.05}s`
                }}
              ></div>
            ))}
          </div>
        )}
      </div>

      <div className="absolute bottom-4 flex flex-col items-center gap-2">
        <div className={`h-1.5 w-12 rounded-full transition-all duration-500 ${isSpeaking || isListening ? 'bg-blue-600 w-24 blur-[1px] opacity-100' : 'bg-slate-400/20 w-8 opacity-40'}`}></div>
        <span className={`text-[10px] uppercase tracking-[0.4em] font-bold px-4 py-1.5 rounded-full transition-all duration-500 ${
          isError ? 'text-red-500 bg-red-500/10' : 
          isSpeaking ? 'text-blue-600 bg-blue-600/10' : 
          'text-blue-500 bg-blue-500/5'
        }`}>
          {isConnecting ? 'Syncing...' : state === VoiceState.IDLE ? 'Offline' : state}
        </span>
      </div>

      <style>{`
        @keyframes rotate-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .rotate-orbital-slow { animation: rotate-slow 20s linear infinite; }
        .rotate-orbital-fast { animation: rotate-slow 4s linear infinite; }
        
        @keyframes blink {
          0%, 90%, 100% { transform: scaleY(1); }
          95% { transform: scaleY(0.05); }
        }
        .animate-blink { animation: blink 5s infinite; transform-origin: center 110px; }

        @keyframes search-eyes {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          75% { transform: translateX(8px); }
        }
        .animate-search-eyes { animation: search-eyes 1.5s ease-in-out infinite; }

        @keyframes talk-mouth {
          0%, 100% { height: 6px; transform: translateY(5px); opacity: 0.8; }
          50% { height: 20px; transform: translateY(0px); opacity: 1; }
        }
        .animate-talk-mouth { animation: talk-mouth 0.15s ease-in-out infinite; }

        @keyframes bar-bounce {
          0% { height: 20%; transform: scaleY(0.8); }
          100% { height: 100%; transform: scaleY(1.1); }
        }

        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          33% { transform: translateY(-12px) rotate(1deg); }
          66% { transform: translateY(-5px) rotate(-1deg); }
        }
        .floating-anim { animation: float 6s cubic-bezier(0.45, 0, 0.55, 1) infinite; }
      `}</style>
    </div>
  );
};

export default VoiceSphere;
