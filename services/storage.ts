
import { User, Activity, Conversation, ChatMessage } from '../types';

const USERS_KEY = 'gk_ai_users_db';
const ACTIVITIES_KEY = 'gk_ai_activities_db';
const CONVERSATIONS_KEY = 'gk_ai_conversations_db';

export const storage = {
  getUsers: (): User[] => JSON.parse(localStorage.getItem(USERS_KEY) || '[]'),
  
  saveUser: (user: User) => {
    const users = storage.getUsers();
    const index = users.findIndex(u => u.id === user.id);
    if (index > -1) users[index] = user;
    else users.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  },

  getActivities: (userId: string): Activity[] => {
    const all = JSON.parse(localStorage.getItem(ACTIVITIES_KEY) || '[]');
    return all.filter((a: any) => a.userId === userId).reverse();
  },

  addActivity: (userId: string, type: Activity['type'], details: string, metadata?: any) => {
    const all = JSON.parse(localStorage.getItem(ACTIVITIES_KEY) || '[]');
    const newActivity = {
      id: Math.random().toString(36).substr(2, 9),
      userId,
      type,
      details,
      timestamp: new Date().toISOString(),
      metadata
    };
    all.push(newActivity);
    localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(all));
  },

  getConversations: (userId: string): Conversation[] => {
    const all = JSON.parse(localStorage.getItem(CONVERSATIONS_KEY) || '[]');
    return all.filter((c: any) => c.userId === userId).reverse();
  },

  saveConversation: (conversation: Conversation) => {
    const all = JSON.parse(localStorage.getItem(CONVERSATIONS_KEY) || '[]');
    const index = all.findIndex((c: any) => c.id === conversation.id);
    if (index > -1) all[index] = conversation;
    else all.push(conversation);
    localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(all));
  },

  deleteConversation: (userId: string, conversationId: string) => {
    const all = JSON.parse(localStorage.getItem(CONVERSATIONS_KEY) || '[]');
    const filtered = all.filter((c: any) => !(c.userId === userId && c.id === conversationId));
    localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(filtered));
  },

  clearAllConversations: (userId: string) => {
    const all = JSON.parse(localStorage.getItem(CONVERSATIONS_KEY) || '[]');
    const filtered = all.filter((c: any) => c.userId !== userId);
    localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(filtered));
  },

  authenticate: (email: string): User | null => {
    const users = storage.getUsers();
    return users.find(u => u.email === email) || null;
  }
};
