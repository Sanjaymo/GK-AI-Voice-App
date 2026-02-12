
import React, { useEffect, useState } from 'react';
import { User, Activity, Theme, Conversation } from '../types';
import { storage } from '../services/storage';

const ActivityPage: React.FC<{ user: User; theme: Theme }> = ({ user, theme }) => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const isDark = theme === 'dark';

  useEffect(() => {
    setConversations(storage.getConversations(user.id));
  }, [user.id]);

  const handleDelete = (id: string) => {
    if (confirm('Delete this conversation history?')) {
      storage.deleteConversation(user.id, id);
      setConversations(storage.getConversations(user.id));
      if (expandedId === id) setExpandedId(null);
    }
  };

  const handleClearAll = () => {
    if (confirm('Are you sure you want to clear ALL conversation history? This action cannot be undone.')) {
      storage.clearAllConversations(user.id);
      setConversations([]);
      setExpandedId(null);
      storage.addActivity(user.id, 'CONVERSATION', 'Cleared all conversation history');
    }
  };

  return (
    <div className={`max-w-4xl mx-auto p-6 md:p-10 animate-fade-in-up transition-colors duration-500 ${isDark ? 'text-white' : 'text-slate-900'}`}>
      <header className="mb-10 flex flex-col sm:flex-row justify-between sm:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-2">Recent Talks</h1>
          <p className={`${isDark ? 'text-white/40' : 'text-slate-500'}`}>Review your past voice sessions with GK AI.</p>
        </div>
        <div className="flex items-center gap-3">
          {conversations.length > 0 && (
            <button 
              onClick={handleClearAll}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all flex items-center gap-2 border ${
                isDark 
                  ? 'border-red-500/30 text-red-400 hover:bg-red-500/10' 
                  : 'border-red-200 text-red-600 hover:bg-red-50'
              }`}
            >
              <i className="fas fa-eraser"></i>
              Clear All
            </button>
          )}
          <div className={`text-xs font-bold uppercase tracking-widest px-3 py-2 rounded-xl ${isDark ? 'bg-white/5' : 'bg-slate-100'}`}>
            {conversations.length} Sessions
          </div>
        </div>
      </header>

      <div className="space-y-4">
        {conversations.length === 0 ? (
          <div className={`p-20 text-center rounded-3xl border border-dashed animate-pulse ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
             <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 ${isDark ? 'bg-white/5 text-white/20' : 'bg-slate-50 text-slate-300'}`}>
               <i className="fas fa-comment-slash text-3xl"></i>
             </div>
             <h3 className="text-xl font-bold mb-2 opacity-60">Memory Bank Empty</h3>
             <p className="opacity-40 max-w-xs mx-auto text-sm">No talks recorded yet. Your interactions with GK AI will appear here for you to revisit.</p>
          </div>
        ) : (
          conversations.map((conv) => (
            <div key={conv.id} className={`rounded-3xl border transition-all overflow-hidden group ${
              isDark ? 'bg-white/5 border-white/5 hover:border-white/20' : 'bg-white border-slate-200 shadow-sm hover:border-blue-200'
            }`}>
              <div 
                onClick={() => setExpandedId(expandedId === conv.id ? null : conv.id)}
                className="p-6 flex items-center gap-4 md:gap-6 cursor-pointer"
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110 ${
                  isDark ? 'bg-blue-500/10 text-blue-400' : 'bg-blue-50 text-blue-600'
                }`}>
                   <i className="fas fa-microphone"></i>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-lg truncate">Conversation Session</h3>
                  <p className={`text-sm ${isDark ? 'text-white/30' : 'text-slate-400'}`}>
                    {new Date(conv.startTime).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })} • {conv.messages.length} messages
                  </p>
                </div>
                <div className="flex items-center gap-2 md:gap-4">
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleDelete(conv.id); }}
                    className="p-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                    title="Delete session"
                  >
                    <i className="fas fa-trash-alt"></i>
                  </button>
                  <div className={`p-2 rounded-lg transition-transform ${expandedId === conv.id ? 'rotate-180 bg-blue-500/10 text-blue-500' : 'opacity-30'}`}>
                    <i className="fas fa-chevron-down"></i>
                  </div>
                </div>
              </div>
              
              {expandedId === conv.id && (
                <div className={`px-6 pb-6 pt-0 border-t animate-fade-in-up ${isDark ? 'border-white/5' : 'border-slate-50'}`}>
                  <div className="space-y-6 pt-6 max-h-[500px] overflow-y-auto pr-2 scrollbar-hide">
                    {conv.messages.map((msg) => (
                      <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                        <div className="flex items-center gap-2 mb-1 px-1">
                          <span className={`text-[9px] font-bold uppercase tracking-widest opacity-40`}>
                            {msg.role === 'user' ? user.name.split(' ')[0] : 'GK AI'}
                          </span>
                          <span className="text-[8px] opacity-20">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <div className={`max-w-[90%] md:max-w-[80%] px-5 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                          msg.role === 'user' 
                            ? 'bg-blue-600 text-white rounded-tr-none' 
                            : (isDark ? 'bg-slate-800 text-slate-100 rounded-tl-none border border-white/5' : 'bg-slate-100 text-slate-800 rounded-tl-none')
                        }`}>
                          {msg.text}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ActivityPage;
