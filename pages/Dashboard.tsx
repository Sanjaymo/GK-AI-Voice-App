
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { User, VoiceState, Conversation, ChatMessage, Page } from '../types';
import Navbar from '../components/Navbar';
import VoiceSphere from '../components/VoiceSphere';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';
import { storage } from '../services/storage';

function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

interface DashboardProps {
  user: User;
  onLogout: () => void;
  theme: 'light' | 'dark';
  onNavigate: (page: Page) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, onLogout, theme, onNavigate }) => {
  const [voiceState, setVoiceState] = useState<VoiceState>(VoiceState.IDLE);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [recentTalks, setRecentTalks] = useState<Conversation[]>([]);
  
  const [liveUserTranscript, setLiveUserTranscript] = useState<string>('');
  const [liveAITranscript, setLiveAITranscript] = useState<string>('');
  
  const currentConversationRef = useRef<Conversation | null>(null);
  const currentInputTranscription = useRef<string>('');
  const currentOutputTranscription = useRef<string>('');

  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const isDark = theme === 'dark';

  useEffect(() => {
    const talks = storage.getConversations(user.id).slice(0, 5);
    setRecentTalks(talks);
  }, [user.id, voiceState]);

  const stopSession = useCallback(() => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsSessionActive(false);
    setVoiceState(VoiceState.IDLE);
    setErrorMsg(null);
    currentConversationRef.current = null;
    setLiveUserTranscript('');
    setLiveAITranscript('');
  }, []);

  const startVoiceSession = async () => {
    setErrorMsg(null);
    setLiveUserTranscript('');
    setLiveAITranscript('');
    try {
      setVoiceState(VoiceState.CONNECTING);
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      }
      if (!outputAudioContextRef.current) {
        outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      let preferredVoice = user.voiceSettings?.voiceName || (user.gender === 'female' ? 'Kore' : 'Charon');
      
      currentConversationRef.current = {
        id: Math.random().toString(36).substr(2, 9),
        userId: user.id,
        startTime: new Date().toISOString(),
        messages: []
      };

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: preferredVoice } } },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: `You are GK, an advanced AI. talking to ${user.name}. Keep responses concise.`,
        },
        callbacks: {
          onopen: () => {
            setVoiceState(VoiceState.LISTENING);
            setIsSessionActive(true);
            const source = audioContextRef.current!.createMediaStreamSource(stream);
            const scriptProcessor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
              const pcmBlob = { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' };
              sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(audioContextRef.current!.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.inputTranscription) {
              const text = message.serverContent.inputTranscription.text;
              currentInputTranscription.current += text;
              setLiveUserTranscript(currentInputTranscription.current);
              setLiveAITranscript(''); 
            }
            if (message.serverContent?.outputTranscription) {
              const text = message.serverContent.outputTranscription.text;
              currentOutputTranscription.current += text;
              setLiveAITranscript(currentOutputTranscription.current);
            }
            
            if (message.serverContent?.turnComplete) {
              const input = currentInputTranscription.current;
              const output = currentOutputTranscription.current;
              if (currentConversationRef.current && (input || output)) {
                currentConversationRef.current.messages.push(
                  { id: Math.random().toString(36).substr(2, 9), role: 'user', text: input || '...', timestamp: new Date().toISOString() },
                  { id: Math.random().toString(36).substr(2, 9), role: 'model', text: output || '...', timestamp: new Date().toISOString() }
                );
                storage.saveConversation(currentConversationRef.current);
                currentInputTranscription.current = '';
                currentOutputTranscription.current = '';
              }
            }

            const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData) {
              setVoiceState(VoiceState.SPEAKING);
              const outCtx = outputAudioContextRef.current!;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outCtx.currentTime);
              const buffer = await decodeAudioData(decode(audioData), outCtx, 24000, 1);
              const source = outCtx.createBufferSource();
              source.buffer = buffer;
              source.connect(outCtx.destination);
              source.onended = () => {
                sourcesRef.current.delete(source);
                if (sourcesRef.current.size === 0) setVoiceState(VoiceState.LISTENING);
              };
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
            }
          },
          onerror: (e: any) => { setVoiceState(VoiceState.ERROR); setErrorMsg(e.message); },
          onclose: () => { setIsSessionActive(false); setVoiceState(VoiceState.IDLE); }
        }
      });
      sessionRef.current = await sessionPromise;
    } catch (err: any) {
      setVoiceState(VoiceState.ERROR);
      setErrorMsg(err.message);
    }
  };

  return (
    <div className={`flex flex-col h-screen relative overflow-hidden transition-colors duration-500 ${isDark ? 'bg-slate-950 text-white' : 'bg-white text-slate-900'}`}>
      <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] pointer-events-none opacity-40 blur-[100px] transition-all duration-1000 ${isDark ? 'voice-gradient' : 'bg-blue-100/40'}`}></div>
      
      <Navbar user={user} onLogout={onLogout} theme={theme} />
      
      <main className="flex-1 overflow-hidden relative flex flex-col lg:flex-row items-center justify-between max-w-7xl mx-auto w-full px-6 py-8 gap-8">
        
        <div className="flex-1 flex flex-col items-center justify-center space-y-8 w-full max-w-2xl">
          <header className="space-y-4 animate-fade-in-up text-center">
            <h1 className={`text-5xl md:text-6xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Hi, {user.name.split(' ')[0]}
            </h1>
            <p className={`text-xl font-light ${isDark ? 'text-white/40' : 'text-slate-500'}`}>
              {isSessionActive ? "GK is actively listening..." : "Ready for your next AI session?"}
            </p>
          </header>

          <div className="w-full flex flex-col items-center">
            <div onClick={isSessionActive ? stopSession : startVoiceSession} className="cursor-pointer group animate-fade-in-up">
              <VoiceSphere state={voiceState} theme={theme} />
            </div>

            <div className={`mt-8 w-full max-w-lg transition-all duration-500 ${isSessionActive || liveAITranscript || liveUserTranscript ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
              <div className="space-y-4">
                {liveUserTranscript && (
                  <div className="flex justify-end animate-fade-in-up">
                    <div className="bg-blue-600 text-white px-6 py-4 rounded-3xl rounded-tr-none text-sm shadow-xl max-w-[85%] border border-blue-500/20">
                      <p className="font-black text-[9px] uppercase tracking-widest opacity-60 mb-1">YOU SPEAKING</p>
                      {liveUserTranscript}
                    </div>
                  </div>
                )}
                {liveAITranscript && ( liveUserTranscript && <div className="h-2"></div> )}
                {liveAITranscript && (
                  <div className="flex justify-start animate-fade-in-up">
                    <div className={`px-6 py-4 rounded-3xl rounded-tl-none text-sm shadow-2xl max-w-[85%] border ${
                      isDark ? 'bg-slate-800 text-slate-100 border-white/5' : 'bg-slate-50 text-slate-900 border-slate-200 shadow-blue-900/5'
                    }`}>
                      <p className={`font-black text-[9px] uppercase tracking-widest mb-1 ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>GK AI RESPONSE</p>
                      {liveAITranscript}
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            <div className="mt-8 flex justify-center animate-fade-in-up">
              {isSessionActive ? (
                <button onClick={stopSession} className={`px-10 py-5 rounded-3xl font-bold transition-all shadow-2xl flex items-center gap-4 ${isDark ? 'bg-red-500/10 border border-red-500/20 text-red-400' : 'bg-red-50 border border-red-200 text-red-600'}`}>
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                  Stop Chat
                </button>
              ) : (
                <button onClick={startVoiceSession} className={`px-12 py-5 rounded-3xl font-bold shadow-2xl transition-all duration-500 flex items-center gap-5 group relative overflow-hidden ${voiceState === VoiceState.ERROR ? 'bg-slate-800 text-white' : 'bg-blue-600 text-white hover:bg-blue-500 hover:shadow-blue-500/40'}`}>
                   <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                  <i className={`fas ${voiceState === VoiceState.ERROR ? 'fa-redo' : 'fa-bolt'}`}></i> 
                  <span>{voiceState === VoiceState.ERROR ? 'Restart GK' : 'Wake GK AI'}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="w-full lg:w-80 h-full lg:h-auto animate-fade-in-up delay-200">
           <div className={`rounded-3xl p-6 border shadow-2xl h-full flex flex-col ${isDark ? 'glass border-white/10' : 'bg-white border-slate-200'}`}>
              <div className={`flex items-center justify-between mb-6 border-b pb-3 ${isDark ? 'border-white/10' : 'border-slate-100'}`}>
                 <h2 className={`text-sm font-bold uppercase tracking-widest ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>Recent Talks</h2>
                 <button onClick={() => onNavigate('activity')} className="text-[10px] font-bold text-blue-500 hover:underline">View All</button>
              </div>

              <div className="space-y-4 flex-1 overflow-y-auto max-h-[400px] scrollbar-hide">
                 {recentTalks.length === 0 ? (
                    <div className={`py-10 text-center italic text-sm ${isDark ? 'opacity-30' : 'text-slate-400 opacity-60'}`}>No recent talks.</div>
                 ) : (
                    recentTalks.map(conv => (
                       <div key={conv.id} className={`p-4 rounded-2xl border transition-all hover:translate-x-1 cursor-pointer ${isDark ? 'bg-white/5 border-white/5 hover:bg-white/10' : 'bg-slate-50 border-slate-100 hover:bg-slate-100'}`} onClick={() => onNavigate('activity')}>
                          <div className="flex justify-between items-center mb-2">
                             <span className={`text-[10px] font-bold ${isDark ? 'opacity-40' : 'text-slate-400'}`}>{new Date(conv.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                             <i className="fas fa-chevron-right text-[8px] opacity-20"></i>
                          </div>
                          <p className={`text-xs font-medium truncate ${isDark ? 'text-white/80' : 'text-slate-700'}`}>
                             {conv.messages.find(m => m.role === 'user')?.text || "Voice Session"}
                          </p>
                       </div>
                    ))
                 )}
              </div>

              <div className={`mt-6 pt-4 border-t ${isDark ? 'border-white/5' : 'border-slate-100'}`}>
                 <div className={`flex items-center gap-3 p-3 rounded-2xl ${isDark ? 'bg-blue-500/10' : 'bg-blue-50'}`}>
                    <i className="fas fa-brain text-blue-500 text-sm"></i>
                    <div className={`text-[10px] leading-tight ${isDark ? 'opacity-70' : 'text-slate-600 font-medium'}`}>GK memory is synced across devices.</div>
                 </div>
              </div>
           </div>
        </div>

      </main>
    </div>
  );
};

export default Dashboard;
