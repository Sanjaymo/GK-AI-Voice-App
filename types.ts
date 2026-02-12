
export enum AuthMode {
  LOGIN = 'LOGIN',
  REGISTER = 'REGISTER',
  FORGOT = 'FORGOT',
  RESET = 'RESET',
  OTP = 'OTP'
}

export interface VoiceSettings {
  voiceName: string;
  speed: number;
  pitch: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

export interface Conversation {
  id: string;
  userId: string;
  startTime: string;
  messages: ChatMessage[];
}

export interface User {
  id: string;
  email: string;
  name: string;
  bio?: string;
  location?: string;
  isPremium: boolean;
  avatar?: string;
  gender?: 'male' | 'female' | 'other';
  voiceSettings?: VoiceSettings;
}

export enum VoiceState {
  IDLE = 'IDLE',
  CONNECTING = 'CONNECTING',
  LISTENING = 'LISTENING',
  SPEAKING = 'SPEAKING',
  ERROR = 'ERROR'
}

export interface Activity {
  id: string;
  type: 'LOGIN' | 'VOICE_SESSION' | 'PROFILE_UPDATE' | 'PREMIUM_UPGRADE' | 'CONVERSATION';
  timestamp: string;
  details: string;
  metadata?: any;
}

export type Theme = 'light' | 'dark';
export type Page = 'dashboard' | 'profile' | 'activity' | 'support' | 'voice-profile';
