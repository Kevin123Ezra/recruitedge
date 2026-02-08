
import React, { useState, useEffect } from 'react';
import { UserRole } from '../types';

interface AuthViewProps {
  onLogin: (role: UserRole) => void;
  initialMode?: 'login' | 'signup';
  initialRole?: UserRole | null;
}

const VALID_CREDENTIALS = {
  seeker: {
    username: 'seeker_alpha',
    password: 'seeker_password_2025'
  },
  recruiter: {
    username: 'admin_sector',
    password: 'neural_gate_99'
  }
};

const AuthView: React.FC<AuthViewProps> = ({ onLogin, initialMode = 'login', initialRole = null }) => {
  const [activeRole, setActiveRole] = useState<UserRole | null>(null);
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [extraInfo, setExtraInfo] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isHoveringRole, setIsHoveringRole] = useState<UserRole | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    setError(null);
    setIsSubmitting(false);
    setUsername('');
    setPassword('');
    setExtraInfo('');
    setActiveRole(initialRole);
  }, [initialRole]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    setTimeout(() => {
      if (activeRole) {
        if (mode === 'login') {
          const valid = VALID_CREDENTIALS[activeRole];
          if (username === valid.username && password === valid.password) {
            onLogin(activeRole);
          } else {
            setError('NEURAL_SIGNATURE_MISMATCH: ACCESS_DENIED');
            setIsSubmitting(false);
          }
        } else {
          onLogin(activeRole);
        }
      }
    }, 1500);
  };

  const handleRoleSelect = (role: UserRole) => {
    setError(null);
    setActiveRole(role);
    setUsername('');
    setPassword('');
    setExtraInfo('');
  };

  return (
    <div className="min-h-[90vh] flex flex-col items-center justify-center p-6 relative">
      
      {/* Background Reactive Ambient Light */}
      <div className={`fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] blur-[160px] rounded-full transition-all duration-1000 pointer-events-none opacity-20 ${
        isHoveringRole === 'seeker' || activeRole === 'seeker' ? 'bg-indigo-600' : 
        isHoveringRole === 'recruiter' || activeRole === 'recruiter' ? 'bg-emerald-600' : 'bg-slate-800'
      }`}></div>

      {!activeRole ? (
        <div className="w-full max-w-6xl relative z-10 text-center space-y-12">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-white/5 border border-white/10 rounded-full backdrop-blur-md animate-in fade-in slide-in-from-top-4 duration-1000">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
              <span className="text-[10px] font-black tracking-[0.4em] text-slate-400 uppercase">System Status: Ready</span>
            </div>
            <h1 className="text-7xl md:text-9xl font-black italic tracking-tighter uppercase leading-none text-white drop-shadow-2xl">
              Recruit<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-emerald-500">Edge</span>
            </h1>
            <p className="text-slate-400 max-w-xl mx-auto text-sm font-medium tracking-wide leading-relaxed animate-in fade-in duration-1000 delay-200">
              AI-powered platform for resume analysis, interview prep, and hiring workflows.
              Choose your workspace to continue.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto pt-8">
            <button 
              onMouseEnter={() => setIsHoveringRole('seeker')}
              onMouseLeave={() => setIsHoveringRole(null)}
              onClick={() => handleRoleSelect('seeker')}
              className="group relative bg-slate-900/40 backdrop-blur-3xl border border-white/5 p-12 rounded-[3.5rem] hover:border-indigo-500/50 hover:bg-indigo-500/5 transition-all duration-500 text-left overflow-hidden hover:scale-[1.02] active:scale-95 shadow-2xl"
            >
              <div className="absolute top-0 right-0 p-10 opacity-[0.03] group-hover:opacity-10 group-hover:scale-110 transition-all duration-700">
                <svg className="w-32 h-32 text-indigo-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
              </div>
              <div className="relative z-10 space-y-4">
                <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest border border-indigo-500/20 px-3 py-1 rounded-lg">Candidate Portal</span>
                <h3 className="text-3xl font-black italic uppercase tracking-tighter text-white">Candidate Workspace</h3>
                <p className="text-slate-500 text-sm font-medium leading-relaxed">Improve your resume, practice interviews, and manage applications.</p>
                <div className="pt-4 flex items-center gap-3 text-[10px] font-black text-indigo-400 uppercase tracking-widest group-hover:translate-x-2 transition-transform">
                  Continue as Candidate
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg>
                </div>
              </div>
            </button>

            <button 
              onMouseEnter={() => setIsHoveringRole('recruiter')}
              onMouseLeave={() => setIsHoveringRole(null)}
              onClick={() => handleRoleSelect('recruiter')}
              className="group relative bg-slate-900/40 backdrop-blur-3xl border border-white/5 p-12 rounded-[3.5rem] hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-all duration-500 text-left overflow-hidden hover:scale-[1.02] active:scale-95 shadow-2xl"
            >
              <div className="absolute top-0 right-0 p-10 opacity-[0.03] group-hover:opacity-10 group-hover:scale-110 transition-all duration-700">
                <svg className="w-32 h-32 text-emerald-500" fill="currentColor" viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"/></svg>
              </div>
              <div className="relative z-10 space-y-4">
                <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest border border-emerald-500/20 px-3 py-1 rounded-lg">Recruiter Portal</span>
                <h3 className="text-3xl font-black italic uppercase tracking-tighter text-white">Recruiter Workspace</h3>
                <p className="text-slate-500 text-sm font-medium leading-relaxed">Search, compare, and evaluate candidates for open roles.</p>
                <div className="pt-4 flex items-center gap-3 text-[10px] font-black text-emerald-400 uppercase tracking-widest group-hover:translate-x-2 transition-transform">
                  Continue as Recruiter
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg>
                </div>
              </div>
            </button>
          </div>
        </div>
      ) : (
        <div className="w-full max-w-xl relative z-20 animate-in zoom-in-95 duration-500">
          <button 
            onClick={() => setActiveRole(null)}
            className="mb-8 group flex items-center gap-3 text-[10px] font-black text-slate-500 hover:text-white transition-all uppercase tracking-[0.3em]"
          >
            <div className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center group-hover:bg-white/5 transition-all">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7"/></svg>
            </div>
            Back to Role Selection
          </button>

          <form 
            onSubmit={handleSubmit} 
            className={`bg-slate-900/60 backdrop-blur-3xl border border-white/10 rounded-[3.5rem] p-12 space-y-10 shadow-2xl relative overflow-hidden transition-all duration-700 ${
              isSubmitting ? 'scale-95 opacity-80' : 'scale-100 opacity-100'
            }`}
          >
            {/* Top Indicator Line */}
            <div className={`absolute top-0 left-0 w-full h-1.5 transition-all duration-700 ${
              activeRole === 'seeker' ? 'bg-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.5)]' : 'bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.5)]'
            }`}></div>

            {/* Neural Scan Animation when submitting */}
            {isSubmitting && (
              <div className="absolute inset-0 z-50 bg-black/40 backdrop-blur-sm flex flex-col items-center justify-center animate-in fade-in">
                <div className={`w-16 h-16 border-4 rounded-full border-t-transparent animate-spin mb-4 ${activeRole === 'seeker' ? 'border-indigo-500' : 'border-emerald-500'}`}></div>
                <span className="text-[10px] font-black uppercase tracking-[0.5em] text-white animate-pulse">Verifying credentials...</span>
              </div>
            )}

            <div className="text-center space-y-2">
              <h2 className="text-4xl font-black italic tracking-tighter text-white uppercase">
                {mode === 'login' ? 'Sign In' : 'Create Account'} <span className={activeRole === 'seeker' ? 'text-indigo-400' : 'text-emerald-400'}>{activeRole}</span>
              </h2>
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.4em]">Secure access</p>
            </div>

            {error && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl animate-in shake">
                <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest text-center">{error}</p>
              </div>
            )}

            <div className="space-y-6">
              <div className="group space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4 group-focus-within:text-white transition-colors">Username</label>
                <input 
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-black/40 border border-white/5 rounded-2xl px-8 py-5 text-sm font-medium outline-none focus:ring-1 focus:ring-white/20 transition-all placeholder:text-slate-800"
                  placeholder={mode === 'login' ? (activeRole === 'seeker' ? 'seeker_alpha' : 'admin_sector') : 'Unique identifier...'}
                  required
                />
              </div>

              {mode === 'signup' && (
                <div className="group space-y-3">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4 group-focus-within:text-white transition-colors">Career Focus / Company</label>
                  <input 
                    type="text"
                    value={extraInfo}
                    onChange={(e) => setExtraInfo(e.target.value)}
                    className="w-full bg-black/40 border border-white/5 rounded-2xl px-8 py-5 text-sm font-medium outline-none focus:ring-1 focus:ring-white/20 transition-all placeholder:text-slate-800"
                    placeholder={activeRole === 'seeker' ? 'e.g. Distributed Architect' : 'e.g. Nexus Nodes Corp.'}
                    required
                  />
                </div>
              )}

              <div className="group space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4 group-focus-within:text-white transition-colors">Password</label>
                <input 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-black/40 border border-white/5 rounded-2xl px-8 py-5 text-sm font-medium outline-none focus:ring-1 focus:ring-white/20 transition-all placeholder:text-slate-800"
                  placeholder="************"
                  required
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-6 rounded-2xl text-[11px] font-black uppercase tracking-[0.5em] transition-all hover:scale-[1.02] active:scale-95 shadow-2xl disabled:opacity-50 ${
                activeRole === 'seeker' ? 'bg-indigo-600 shadow-indigo-600/30' : 'bg-emerald-600 shadow-emerald-600/30'
              }`}
            >
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>

            <div className="text-center pt-4">
               <button 
                  type="button"
                  onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
                  className="text-[10px] font-black text-slate-600 hover:text-white transition-all uppercase tracking-widest border-b border-transparent hover:border-slate-500 pb-1"
               >
                  {mode === 'login' ? "Need an account? Sign up" : "Already have an account? Sign in"}
               </button>
            </div>

            {mode === 'login' && (
              <div className="pt-6 text-center border-t border-white/5">
                <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-3 opacity-50">Demo Credentials</p>
                <div className="flex justify-center gap-6">
                  <div className="text-[8px] font-bold text-slate-700 uppercase tracking-tighter">Seeker: <span className="text-indigo-500/50">seeker_alpha / seeker_password_2025</span></div>
                  <div className="text-[8px] font-bold text-slate-700 uppercase tracking-tighter">Recruiter: <span className="text-emerald-500/50">admin_sector / neural_gate_99</span></div>
                </div>
              </div>
            )}
          </form>
        </div>
      )}

      {/* Ticker / Background Detail */}
      <div className="fixed bottom-12 left-12 opacity-10 hidden lg:block">
        <div className="space-y-1">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex gap-2">
              <div className="w-12 h-1 bg-white"></div>
              <div className="w-4 h-1 bg-white/20"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AuthView;
