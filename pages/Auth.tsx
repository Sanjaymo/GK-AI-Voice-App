
import React, { useState } from 'react';
import { AuthMode, User, Theme } from '../types';

interface AuthProps {
  mode: AuthMode;
  setMode: (mode: AuthMode) => void;
  onLoginSuccess: (user: User) => void;
  theme: Theme;
}

const Auth: React.FC<AuthProps> = ({ mode, setMode, onLoginSuccess, theme }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);

  const isDark = theme === 'dark';

  const handleGoogleSignIn = () => {
    setIsLoading(true);
    setTimeout(() => {
      onLoginSuccess({
        id: 'google-sanjay',
        email: 'sanjaychoudhari288@gmail.com',
        name: 'Sanjay Choudhari',
        isPremium: true,
        gender: 'male'
      });
      setIsLoading(false);
    }, 1500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      if (mode === AuthMode.LOGIN) {
        onLoginSuccess({
          id: 'sanjay-1',
          email: email || 'sanjaychoudhari288@gmail.com',
          name: email === 'sanjaychoudhari288@gmail.com' ? 'Sanjay Choudhari' : email.split('@')[0],
          isPremium: false,
          gender: email === 'sanjaychoudhari288@gmail.com' ? 'male' : 'other'
        });
      } else if (mode === AuthMode.REGISTER) {
        setMode(AuthMode.OTP);
      } else if (mode === AuthMode.OTP) {
        onLoginSuccess({
          id: 'sanjay-1',
          email: email || 'sanjaychoudhari288@gmail.com',
          name: name || 'Sanjay Choudhari',
          isPremium: false,
          gender: 'male'
        });
      } else if (mode === AuthMode.FORGOT) {
        alert('Password reset link sent to ' + email);
        setMode(AuthMode.LOGIN);
      }
    }, 1200);
  };

  const renderOTPInput = () => (
    <div className="flex gap-2 justify-center mb-6">
      {otp.map((digit, idx) => (
        <input
          key={idx}
          type="text"
          maxLength={1}
          value={digit}
          onChange={(e) => {
            const val = e.target.value;
            if (/^\d*$/.test(val)) {
              const newOtp = [...otp];
              newOtp[idx] = val;
              setOtp(newOtp);
              if (val && e.target.nextElementSibling) {
                (e.target.nextElementSibling as HTMLInputElement).focus();
              }
            }
          }}
          className={`w-12 h-14 border rounded-xl text-center text-xl font-bold focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all ${
            isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
          }`}
        />
      ))}
    </div>
  );

  return (
    <div className="w-full max-w-md animate-fade-in-up">
      <div className="text-center mb-10">
        <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 rotate-3 shadow-xl shadow-blue-500/20 group hover:rotate-6 transition-transform cursor-pointer">
          <i className="fas fa-robot text-white text-2xl group-hover:scale-110 transition-transform"></i>
        </div>
        <h2 className={`text-3xl font-bold tracking-tight mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
          {mode === AuthMode.LOGIN && "Welcome Back"}
          {mode === AuthMode.REGISTER && "Create Account"}
          {mode === AuthMode.OTP && "Verify Email"}
          {mode === AuthMode.FORGOT && "Reset Password"}
        </h2>
        <p className={isDark ? 'text-white/40' : 'text-slate-500'}>
          {mode === AuthMode.LOGIN && "Sign in to access GK AI voice assistant"}
          {mode === AuthMode.REGISTER && "Join the future of conversational AI"}
          {mode === AuthMode.OTP && "We've sent a code to your email"}
          {mode === AuthMode.FORGOT && "Enter your email to receive a reset link"}
        </p>
      </div>

      <div className={`p-8 rounded-3xl shadow-2xl border transition-colors ${
        isDark ? 'glass border-white/5' : 'bg-white border-slate-200'
      }`}>
        <form onSubmit={handleSubmit} className="space-y-5">
          {mode === AuthMode.REGISTER && (
            <div className="space-y-2">
              <label className={`text-sm font-medium ml-1 ${isDark ? 'text-white/60' : 'text-slate-600'}`}>Full Name</label>
              <div className="relative">
                <i className={`fas fa-user absolute left-4 top-1/2 -translate-y-1/2 text-sm ${isDark ? 'text-white/30' : 'text-slate-400'}`}></i>
                <input
                  required
                  type="text"
                  placeholder="e.g. Sanjay Choudhari"
                  className={`w-full border rounded-xl py-3.5 pl-11 pr-4 focus:border-blue-500 focus:outline-none transition-all ${
                    isDark ? 'bg-white/5 border-white/10 text-white placeholder:text-white/20' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
                  }`}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>
          )}

          {(mode === AuthMode.LOGIN || mode === AuthMode.REGISTER || mode === AuthMode.FORGOT) && (
            <div className="space-y-2">
              <label className={`text-sm font-medium ml-1 ${isDark ? 'text-white/60' : 'text-slate-600'}`}>Email Address</label>
              <div className="relative">
                <i className={`fas fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-sm ${isDark ? 'text-white/30' : 'text-slate-400'}`}></i>
                <input
                  required
                  type="email"
                  placeholder="sanjaychoudhari288@gmail.com"
                  className={`w-full border rounded-xl py-3.5 pl-11 pr-4 focus:border-blue-500 focus:outline-none transition-all ${
                    isDark ? 'bg-white/5 border-white/10 text-white placeholder:text-white/20' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
                  }`}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
          )}

          {(mode === AuthMode.LOGIN || mode === AuthMode.REGISTER) && (
            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <label className={`text-sm font-medium ${isDark ? 'text-white/60' : 'text-slate-600'}`}>Password</label>
                {mode === AuthMode.LOGIN && (
                  <button 
                    type="button" 
                    onClick={() => setMode(AuthMode.FORGOT)}
                    className="text-xs text-blue-500 hover:text-blue-400 transition-colors font-semibold"
                  >
                    Forgot?
                  </button>
                )}
              </div>
              <div className="relative">
                <i className={`fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-sm ${isDark ? 'text-white/30' : 'text-slate-400'}`}></i>
                <input
                  required
                  type="password"
                  placeholder="••••••••"
                  className={`w-full border rounded-xl py-3.5 pl-11 pr-4 focus:border-blue-500 focus:outline-none transition-all ${
                    isDark ? 'bg-white/5 border-white/10 text-white placeholder:text-white/20' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
                  }`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
          )}

          {mode === AuthMode.OTP && renderOTPInput()}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-4 rounded-xl shadow-lg shadow-blue-600/20 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <i className="fas fa-circle-notch animate-spin"></i>
            ) : (
              <>
                {mode === AuthMode.LOGIN && "Sign In"}
                {mode === AuthMode.REGISTER && "Create Account"}
                {mode === AuthMode.OTP && "Verify & Continue"}
                {mode === AuthMode.FORGOT && "Send Reset Link"}
              </>
            )}
          </button>
        </form>

        {(mode === AuthMode.LOGIN || mode === AuthMode.REGISTER) && (
          <>
            <div className="flex items-center my-6 gap-4">
              <div className={`h-px flex-1 ${isDark ? 'bg-white/5' : 'bg-slate-200'}`}></div>
              <span className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-white/20' : 'text-slate-400'}`}>OR</span>
              <div className={`h-px flex-1 ${isDark ? 'bg-white/5' : 'bg-slate-200'}`}></div>
            </div>

            <button
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className={`w-full font-medium py-4 rounded-xl border transition-all active:scale-95 flex items-center justify-center gap-3 ${
                isDark ? 'bg-white/5 border-white/10 text-white/80 hover:bg-white/10' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:shadow-sm'
              }`}
            >
              <i className={`fab fa-google ${isDark ? 'text-white/60' : 'text-slate-400'}`}></i>
              Continue with Google
            </button>
          </>
        )}

        <div className="mt-8 text-center">
          <p className={`text-sm ${isDark ? 'text-white/40' : 'text-slate-500'}`}>
            {mode === AuthMode.LOGIN && (
              <>
                Don't have an account?{" "}
                <button onClick={() => setMode(AuthMode.REGISTER)} className="text-blue-500 font-bold hover:underline transition-all">
                  Sign up
                </button>
              </>
            )}
            {(mode === AuthMode.REGISTER || mode === AuthMode.FORGOT || mode === AuthMode.OTP) && (
              <>
                Already have an account?{" "}
                <button onClick={() => setMode(AuthMode.LOGIN)} className="text-blue-500 font-bold hover:underline transition-all">
                  Sign in
                </button>
              </>
            )}
          </p>
        </div>
      </div>
      
      <div className={`mt-8 flex items-center justify-center gap-6 text-[10px] font-bold uppercase tracking-[0.2em] ${isDark ? 'text-white/20' : 'text-slate-400'}`}>
        <span className="cursor-pointer hover:text-blue-500 transition-colors">Privacy</span>
        <div className={`w-1 h-1 rounded-full ${isDark ? 'bg-white/10' : 'bg-slate-200'}`}></div>
        <span className="cursor-pointer hover:text-blue-500 transition-colors">Security</span>
        <div className={`w-1 h-1 rounded-full ${isDark ? 'bg-white/10' : 'bg-slate-200'}`}></div>
        <span className="cursor-pointer hover:text-blue-500 transition-colors">Terms</span>
      </div>
    </div>
  );
};

export default Auth;
