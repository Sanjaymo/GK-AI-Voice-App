
import React, { useState } from 'react';
import { Theme } from '../types';

const Support: React.FC<{ theme: Theme }> = ({ theme }) => {
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMsg, setTicketMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const isDark = theme === 'dark';

  const faqs = [
    { q: "How does GK AI process voice data?", a: "GK AI uses the latest Gemini 2.5 Flash Native Audio models. Your voice is processed in real-time to generate contextually relevant spoken responses. We do not store raw audio data permanently." },
    { q: "What languages are supported?", a: "Currently, GK excels in English, Spanish, French, and German. More languages are being added monthly." },
    { q: "Can I cancel my premium subscription?", a: "Yes, you can cancel anytime from your Profile settings. Your benefits will continue until the end of the billing period." }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Construct mailto link to redirect to owner's email
    const email = "sanjaychoudhari288@gmail.com";
    const body = `Subject: ${ticketSubject}\n\nMessage:\n${ticketMsg}`;
    const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent("GK AI Support Request: " + ticketSubject)}&body=${encodeURIComponent(body)}`;
    
    window.location.href = mailtoUrl;
    
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 5000);
    setTicketSubject('');
    setTicketMsg('');
  };

  return (
    <div className={`max-w-4xl mx-auto p-6 md:p-10 animate-fade-in-up transition-colors duration-500 ${isDark ? 'text-white' : 'text-slate-900'}`}>
      <header className="mb-10">
        <h1 className="text-3xl font-bold mb-2">Help Center</h1>
        <p className={`${isDark ? 'text-white/40' : 'text-slate-500'}`}>Find answers to common questions or reach out to our team.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <i className="fas fa-lightbulb text-yellow-500"></i>
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div key={i} className={`p-6 rounded-2xl border ${isDark ? 'glass border-white/5' : 'bg-white border-slate-200 shadow-sm'}`}>
                <h3 className="font-bold text-blue-500 mb-2">Q: {faq.q}</h3>
                <p className={`text-sm ${isDark ? 'text-white/60' : 'text-slate-600'}`}>{faq.a}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <i className="fas fa-envelope-open-text text-blue-500"></i>
            Submit a Ticket
          </h2>
          <div className={`p-8 rounded-3xl border ${isDark ? 'glass border-white/5' : 'bg-white border-slate-200 shadow-sm'}`}>
            {submitted ? (
              <div className="text-center py-10">
                <div className="w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                   <i className="fas fa-check text-2xl"></i>
                </div>
                <h3 className="font-bold text-lg mb-2">Redirecting to Mail...</h3>
                <p className="text-sm opacity-60">Your mail client should open automatically. If not, please send an email to sanjaychoudhari288@gmail.com</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className={`text-xs font-bold uppercase tracking-widest opacity-40 ${!isDark && 'text-slate-900'}`}>Subject</label>
                  <input 
                    required
                    className={`w-full px-4 py-3 rounded-xl border transition-all ${isDark ? 'bg-white/5 border-white/10 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-900 focus:bg-white focus:border-blue-500'}`}
                    placeholder="Brief description of issue"
                    value={ticketSubject} onChange={e => setTicketSubject(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className={`text-xs font-bold uppercase tracking-widest opacity-40 ${!isDark && 'text-slate-900'}`}>Message</label>
                  <textarea 
                    required
                    rows={4}
                    className={`w-full px-4 py-3 rounded-xl border transition-all ${isDark ? 'bg-white/5 border-white/10 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-900 focus:bg-white focus:border-blue-500'}`}
                    placeholder="Describe your problem in detail..."
                    value={ticketMsg} onChange={e => setTicketMsg(e.target.value)}
                  />
                </div>
                <button className="w-full bg-blue-600 hover:bg-blue-500 py-4 rounded-xl text-white font-bold transition-all shadow-lg shadow-blue-500/20 active:scale-95">
                  Send Support Request
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Support;
