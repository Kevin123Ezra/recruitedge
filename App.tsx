
import React, { useState, useRef, useEffect } from 'react';
import { AppState, AnalysisResult, UserRole } from './types';
import { analyzeResume } from './services/geminiService';
import Dashboard from './components/Dashboard';
import RecruiterDashboard from './components/RecruiterDashboard';
import CareerCoach from './components/CareerCoach';
import AuthView from './components/AuthView';

type View = 'auth' | 'tool' | 'about' | 'recruiter_portal' | 'coach';

const App: React.FC = () => {
  const [role, setRole] = useState<UserRole | null>(null);
  const [view, setView] = useState<View>('auth');
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'signup'>('login');
  const [authInitialRole, setAuthInitialRole] = useState<UserRole | null>(null);
  const [state, setState] = useState<AppState>({
    resumeText: '',
    jobDescription: '',
    analysis: null,
    loading: false,
    error: null,
  });
  const [loadingStep, setLoadingStep] = useState(0);
  const [isExtractingPdf, setIsExtractingPdf] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadingSteps = [
    "Preparing analysis...",
    "Scanning resume...",
    "Parsing requirements...",
    "Comparing qualifications...",
    "Building recommendations...",
    "Finalizing insights...",
    "Loading dashboard..."
  ];

  useEffect(() => {
    let interval: any;
    if (state.loading) {
      interval = setInterval(() => {
        setLoadingStep(prev => (prev + 1) % loadingSteps.length);
      }, 500);
    } else {
      setLoadingStep(0);
    }
    return () => clearInterval(interval);
  }, [state.loading]);

  const handleLogin = (selectedRole: UserRole) => {
    setRole(selectedRole);
    setTimeout(() => {
      setView(selectedRole === 'seeker' ? 'tool' : 'recruiter_portal');
    }, 200);
  };

  const handleLogout = () => {
    setRole(null);
    setView('auth');
    setAuthInitialMode('login');
    setAuthInitialRole(null);
    setState(p => ({ ...p, analysis: null }));
  };

  const openAuth = (mode: 'login' | 'signup', selectedRole: UserRole | null = null) => {
    setAuthInitialMode(mode);
    setAuthInitialRole(selectedRole);
    setView('auth');
  };

  const handlePdfUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || file.type !== 'application/pdf') return;
    setIsExtractingPdf(true);
    setState(p => ({ ...p, error: null }));
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdfjsLib = (window as any).pdfjsLib;
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      let fullText = "";
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map((item: any) => item.str).join(" ");
        fullText += pageText + "\n";
      }
      setState(p => ({ ...p, resumeText: fullText.trim() }));
    } catch (err) {
      setState(p => ({ ...p, error: "Extraction failed." }));
    } finally {
      setIsExtractingPdf(false);
    }
  };

  const handleAnalyze = async () => {
    if (!state.resumeText || !state.jobDescription) return;
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const result = await analyzeResume(state.resumeText, state.jobDescription);
      setState(prev => ({ ...prev, analysis: result, loading: false }));
    } catch (err) {
      setState(prev => ({ ...prev, loading: false, error: 'Link Severed.' }));
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white transition-colors duration-1000">
      <div className="fixed inset-0 bg-grid-white/5 pointer-events-none"></div>
      
      {/* HUD Navigation */}
      <nav className="h-24 border-b border-white/5 backdrop-blur-3xl sticky top-0 z-[100] flex items-center px-12 justify-between">
        <div className="flex items-center gap-12">
          <div 
            onClick={() => role ? (role === 'seeker' ? setView('tool') : setView('recruiter_portal')) : openAuth('login')}
            className="flex items-center gap-4 cursor-pointer group"
          >
            <div className={`w-12 h-12 rounded-2xl shadow-2xl flex items-center justify-center font-black text-white italic transition-all duration-500 group-hover:rotate-12 ${
              role === 'recruiter' ? 'bg-emerald-600 shadow-emerald-600/30' : 'bg-indigo-600 shadow-indigo-600/30'
            }`}>RE</div>
            <span className="text-3xl font-black tracking-tighter uppercase text-white">Recruit<span className={role === 'recruiter' ? 'text-emerald-500' : 'text-indigo-500'}>Edge</span></span>
          </div>
          {role === 'seeker' && (
            <div className="hidden lg:flex gap-10">
              <button onClick={() => setView('tool')} className={`text-[10px] font-black uppercase tracking-[0.3em] transition-all hover:scale-105 ${view === 'tool' ? 'text-white border-b-2 border-indigo-500 pb-1' : 'text-slate-500 hover:text-slate-300'}`}>Resume Analyzer</button>
              <button onClick={() => setView('coach')} className={`text-[10px] font-black uppercase tracking-[0.3em] transition-all hover:scale-105 ${view === 'coach' ? 'text-indigo-400 border-b-2 border-indigo-500 pb-1' : 'text-slate-500 hover:text-slate-300'}`}>Career Coach</button>
            </div>
          )}
        </div>
        <div className="flex items-center gap-6">
          {role ? (
            <div className="flex items-center gap-6 animate-in slide-in-from-right-4">
              <div className="flex flex-col items-end">
                <span className={`text-[9px] font-black uppercase tracking-[0.2em] ${role === 'recruiter' ? 'text-emerald-500' : 'text-indigo-500'}`}>{role} dashboard</span>
                <span className="text-[8px] text-slate-500 font-bold uppercase">Session Active</span>
              </div>
              <button onClick={handleLogout} className="text-[9px] font-black px-6 py-3 bg-white/5 border border-white/10 rounded-2xl hover:bg-white hover:text-black transition-all uppercase tracking-widest active:scale-95">Sign Out</button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <button
                onClick={() => openAuth('login', 'seeker')}
                className={`text-[10px] font-black px-8 py-3 rounded-2xl transition-all uppercase tracking-widest active:scale-95 ${
                  authInitialRole === 'seeker'
                    ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-600/30'
                    : 'text-slate-500 border border-white/10 hover:border-indigo-500/40 hover:text-white hover:bg-indigo-500/10'
                }`}
              >
                Seeker
              </button>
              <button
                onClick={() => openAuth('login', 'recruiter')}
                className={`text-[10px] font-black px-8 py-3 rounded-2xl transition-all uppercase tracking-widest active:scale-95 ${
                  authInitialRole === 'recruiter'
                    ? 'bg-emerald-600 text-white shadow-2xl shadow-emerald-600/30'
                    : 'text-slate-500 border border-white/10 hover:border-emerald-500/40 hover:text-white hover:bg-emerald-500/10'
                }`}
              >
                Recruiter
              </button>
            </div>
          )}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-8 py-12">
        {state.loading && (
          <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-3xl z-[1000] flex flex-col items-center justify-center p-12 animate-in fade-in">
             <div className="relative w-40 h-40 mb-12">
               <div className="absolute inset-0 rounded-[3rem] border-4 border-indigo-500/10 scale-110"></div>
               <div className="absolute inset-0 rounded-[2.5rem] border-t-4 border-indigo-500 animate-spin"></div>
               <div className="absolute inset-0 flex items-center justify-center font-black text-3xl italic text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.4)]">RE</div>
             </div>
             <p className="text-[12px] font-black text-indigo-400 uppercase tracking-[0.6em] animate-pulse">
               {loadingSteps[loadingStep]}
             </p>
          </div>
        )}

        {view === 'auth' && <AuthView onLogin={handleLogin} initialMode={authInitialMode} initialRole={authInitialRole} />}
        
        {view === 'tool' && role === 'seeker' && (
          <div className="animate-in fade-in slide-in-from-bottom-5 duration-1000">
            {!state.analysis ? (
              <div className="max-w-5xl mx-auto py-12">
                <div className="text-center mb-20 space-y-4">
                  <h2 className="text-7xl font-black italic tracking-tighter uppercase text-white">Resume <span className="text-indigo-500">Analyzer</span></h2>
                  <p className="text-slate-500 font-bold uppercase tracking-[0.5em] text-xs">Upload your resume and target job description</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
                  <div className="group space-y-6">
                    <div className="flex items-center justify-between px-6">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest group-focus-within:text-white transition-colors">Resume</label>
                      <button onClick={() => fileInputRef.current?.click()} className="text-[9px] font-black text-indigo-400 hover:text-white transition-all uppercase tracking-widest bg-indigo-500/10 px-4 py-2 rounded-xl border border-indigo-500/20 active:scale-95">Import PDF</button>
                      <input type="file" ref={fileInputRef} className="hidden" accept=".pdf" onChange={handlePdfUpload} />
                    </div>
                    <textarea 
                      className="w-full h-[500px] bg-slate-900/40 backdrop-blur-3xl border border-white/5 rounded-[4rem] p-12 text-sm text-slate-300 focus:ring-1 focus:ring-indigo-500/50 outline-none transition-all custom-scrollbar placeholder:text-slate-800 shadow-2xl"
                      placeholder="Paste current resume content..."
                      value={state.resumeText}
                      onChange={e => setState(p => ({ ...p, resumeText: e.target.value }))}
                    />
                  </div>
                  <div className="group space-y-6">
                    <div className="px-6">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest group-focus-within:text-white transition-colors">Job Description</label>
                    </div>
                    <textarea 
                      className="w-full h-[500px] bg-slate-900/40 backdrop-blur-3xl border border-white/5 rounded-[4rem] p-12 text-sm text-slate-300 focus:ring-1 focus:ring-emerald-500/50 outline-none transition-all custom-scrollbar placeholder:text-slate-800 shadow-2xl"
                      placeholder="Paste the target job description..."
                      value={state.jobDescription}
                      onChange={e => setState(p => ({ ...p, jobDescription: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="flex justify-center">
                  <button 
                    onClick={handleAnalyze}
                    disabled={state.loading || !state.resumeText || !state.jobDescription}
                    className="group relative px-24 py-8 bg-indigo-600 text-white rounded-full font-black text-xl hover:scale-105 active:scale-95 transition-all shadow-[0_20px_60px_-15px_rgba(99,102,241,0.6)] disabled:opacity-50"
                  >
                    <span className="relative z-10 tracking-widest uppercase italic">Run Analysis</span>
                  </button>
                </div>
              </div>
            ) : (
              <Dashboard data={state.analysis} jobDescription={state.jobDescription} resumeText={state.resumeText} />
            )}
          </div>
        )}

        {view === 'coach' && role === 'seeker' && <CareerCoach />}
        {view === 'recruiter_portal' && role === 'recruiter' && <RecruiterDashboard />}
      </main>
    </div>
  );
};

export default App;
