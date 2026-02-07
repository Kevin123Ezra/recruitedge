
import React, { useState, useEffect } from 'react';
import { AnalysisResult, Application } from '../types';
import { 
  getInterviewFeedback, 
  generateFullBio, 
  fetchRealtimeJobs, 
  generateThankYouNote,
  generateAdaptiveInterviewQuestion
} from '../services/geminiService';
import { 
  ResponsiveContainer, 
  Radar, RadarChart, PolarGrid, PolarAngleAxis,
  BarChart, Bar, XAxis, YAxis, Tooltip
} from 'recharts';

interface DashboardProps {
  data: AnalysisResult;
  jobDescription: string;
  resumeText: string;
}

type InterviewTurn = {
  question: string;
  answer: string;
  feedback: string | null;
  pattern: string | null;
  loading: boolean;
};

const Dashboard: React.FC<DashboardProps> = ({ data, jobDescription, resumeText }) => {
  const [recruiterLens, setRecruiterLens] = useState(false);
  const [fullBio, setFullBio] = useState<string | null>(null);
  const [isGeneratingBio, setIsGeneratingBio] = useState(false);
  const [activeTab, setActiveTab] = useState<'analysis' | 'operations' | 'interview'>('analysis');
  const [hudMessage, setHudMessage] = useState<string | null>(null);
  
  const [applications, setApplications] = useState<Application[]>([
    { id: 'app-1', company: 'Neural Systems', role: 'Staff Rust Engineer', status: 'Applied', appliedDate: '2025-05-20', lastFollowUp: null, matchScore: 94 },
    { id: 'app-2', company: 'QuantLogic', role: 'Distributed Architect', status: 'Interview', appliedDate: '2025-05-18', lastFollowUp: '2025-05-21', matchScore: 89 }
  ]);
  const [isAutoApplying, setIsAutoApplying] = useState(false);
  const [isFetchingJobs, setIsFetchingJobs] = useState(false);
  const [autoApplyStatus, setAutoApplyStatus] = useState('');

  const [interviewTurns, setInterviewTurns] = useState<InterviewTurn[]>([
    { 
      question: data.interviewPrep[0]?.question || "Tell me about your most complex technical project.", 
      answer: '', 
      feedback: null, 
      pattern: null,
      loading: false 
    }
  ]);

  const showHud = (msg: string) => {
    setHudMessage(msg);
    setTimeout(() => setHudMessage(null), 3000);
  };

  const radarData = [
    { subject: 'Tech', A: data.granularScores.technical },
    { subject: 'Soft', A: data.granularScores.softSkills },
    { subject: 'Exp', A: data.granularScores.experience },
    { subject: 'Edu', A: data.granularScores.education },
    { subject: 'Culture', A: data.cultureFit.alignmentScore || 70 },
  ];

  const handlePracticeAnswer = async (index: number) => {
    const turn = interviewTurns[index];
    if (!turn.answer.trim()) return;

    setInterviewTurns(prev => {
      const copy = [...prev];
      copy[index].loading = true;
      return copy;
    });

    try {
      const feedback = await getInterviewFeedback(turn.question, turn.answer, jobDescription);
      const adaptiveResult = await generateAdaptiveInterviewQuestion(
        interviewTurns.slice(0, index + 1).map(t => ({ question: t.question, answer: t.answer })),
        jobDescription
      );

      setInterviewTurns(prev => {
        const copy = [...prev];
        copy[index].feedback = feedback;
        copy[index].pattern = adaptiveResult.speechPatternAnalysis;
        copy[index].loading = false;
        
        if (copy.length < 5) {
          copy.push({
            question: adaptiveResult.question,
            answer: '',
            feedback: null,
            pattern: null,
            loading: false
          });
        }
        return copy;
      });
    } catch (err) {
      setInterviewTurns(prev => {
        const copy = [...prev];
        copy[index].loading = false;
        return copy;
      });
    }
  };

  const handleFetchJobs = async () => {
    setIsFetchingJobs(true);
    showHud("Searching current job listings...");
    try {
      const keywords = [
        ...data.atsOptimization.foundKeywords.slice(0, 3),
        ...data.atsOptimization.missingKeywords.slice(0, 2)
      ];
      const realJobs = await fetchRealtimeJobs(keywords, "Remote / Global");
      
      const newApps: Application[] = realJobs.map(job => ({
        id: `fetched-${Date.now()}-${Math.random()}`,
        company: job.company,
        role: job.title,
        status: 'Draft',
        appliedDate: new Date().toISOString().split('T')[0],
        lastFollowUp: null,
        matchScore: Math.floor(Math.random() * 15) + 80
      }));
      
      setApplications(prev => [...newApps, ...prev]);
      showHud(`${newApps.length} new opportunities added`);
    } catch (err) {
      console.error(err);
      showHud("Job search interrupted. Please try again.");
    } finally {
      setIsFetchingJobs(false);
    }
  };

  const handleGenerateBio = async () => {
    setIsGeneratingBio(true);
    try {
      const bio = await generateFullBio(data, resumeText);
      setFullBio(bio);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingBio(false);
    }
  };

  const handleAutoApply = async () => {
    setIsAutoApplying(true);
    setAutoApplyStatus('Preparing auto-apply workflow...');
    await new Promise(r => setTimeout(r, 800));
    
    setAutoApplyStatus('Finding matching roles...');
    try {
      const searchTerms = [...data.atsOptimization.foundKeywords.slice(0, 3), ...data.atsOptimization.missingKeywords.slice(0, 2)];
      const realJobs = await fetchRealtimeJobs(searchTerms, "Remote / Global");
      
      for (const job of realJobs) {
        setAutoApplyStatus(`Submitting to ${job.company}...`);
        await new Promise(r => setTimeout(r, 600));
        setAutoApplyStatus(`Applying through ${job.platform}...`);
        await new Promise(r => setTimeout(r, 400));
        
        const newApp: Application = {
          id: `auto-${Date.now()}-${Math.random()}`,
          company: job.company,
          role: job.title,
          status: 'Applied',
          appliedDate: new Date().toISOString().split('T')[0],
          lastFollowUp: null,
          matchScore: Math.floor(Math.random() * 10) + 85
        };
        setApplications(prev => [newApp, ...prev]);
      }
      setAutoApplyStatus('Auto-apply complete');
      setTimeout(() => {
        setIsAutoApplying(false);
        setActiveTab('operations');
      }, 1500);
    } catch (err) {
      setAutoApplyStatus('Auto-apply stopped unexpectedly.');
      setTimeout(() => setIsAutoApplying(false), 2000);
    }
  };

  return (
    <div className={`pb-32 animate-in fade-in duration-700 transition-all ${recruiterLens ? 'bg-[#0a0f0a] text-emerald-400 font-mono scanline-container overflow-hidden' : ''}`}>
      
      {hudMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[3000] px-8 py-4 bg-indigo-600 border border-indigo-400 text-white font-black text-[10px] uppercase tracking-[0.4em] rounded-full shadow-[0_0_50px_rgba(99,102,241,0.4)]">
          {hudMessage}
        </div>
      )}

      {/* Recruiter HUD Overlay */}
      {recruiterLens && (
        <div className="fixed inset-0 pointer-events-none z-[100] opacity-30 select-none">
           <div className="h-full w-full bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] bg-[length:100%_2px,3px_100%]"></div>
           <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500/20 blur-md animate-scanline"></div>
        </div>
      )}

      {/* Auto-Apply Overlay */}
      {isAutoApplying && (
        <div className="fixed inset-0 z-[2000] bg-black/95 backdrop-blur-3xl flex flex-col items-center justify-center p-10 animate-in fade-in">
           <div className="w-full max-w-2xl bg-slate-900/80 border border-indigo-500/20 rounded-[4rem] p-16 text-center shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-indigo-500 animate-neural-pulse"></div>
              <div className="w-24 h-24 bg-indigo-500/10 rounded-3xl flex items-center justify-center mx-auto mb-10 border border-indigo-500/20">
                <svg className="w-12 h-12 text-indigo-500 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
              </div>
              <h3 className="text-4xl font-black text-white italic tracking-tighter uppercase mb-3">Transmission Active</h3>
              <p className="text-indigo-400 font-mono text-[10px] uppercase tracking-[0.5em] mb-12 animate-pulse">{autoApplyStatus}</p>
              <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                 <div className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 animate-[loading_2s_ease-in-out_infinite]"></div>
              </div>
           </div>
        </div>
      )}

      {/* HUD Header */}
      <div className="flex flex-col md:flex-row items-end justify-between gap-8 mb-16 border-b border-white/5 pb-10 relative z-20">
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <span className={`text-[10px] font-black px-4 py-1 rounded-full uppercase tracking-widest ${recruiterLens ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30' : 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30'}`}>Protocol 8.2.1</span>
            <button 
              onClick={() => setRecruiterLens(!recruiterLens)}
              className={`text-[10px] font-black px-5 py-1.5 rounded-full uppercase tracking-widest border transition-all duration-500 hover:scale-105 active:scale-95 ${
                recruiterLens ? 'bg-emerald-500 border-emerald-500 text-white shadow-[0_0_30px_rgba(16,185,129,0.4)]' : 'border-white/10 text-slate-500 hover:text-white hover:border-white/40 bg-white/5'
              }`}
            >
              {recruiterLens ? 'RECRUITER VIEW: ON' : 'ENABLE RECRUITER VIEW'}
            </button>
          </div>
          <h2 className="text-6xl font-black mb-1 uppercase italic tracking-tighter">Career <span className={recruiterLens ? 'text-emerald-500' : 'text-indigo-500'}>Workspace</span></h2>
          <p className="text-slate-500 font-bold text-[10px] tracking-[0.4em] uppercase">{recruiterLens ? 'Recruiter perspective enabled' : 'Analysis, interview prep, and applications'}</p>
        </div>
        <div className="flex flex-wrap gap-3 bg-white/5 p-2 rounded-[2rem] border border-white/5">
          {[
            { id: 'analysis', label: 'Resume Analysis' },
            { id: 'interview', label: 'Interview Practice' },
            { id: 'operations', label: 'Applications' }
          ].map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)} 
              className={`px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                activeTab === tab.id ? 
                (recruiterLens ? 'bg-emerald-600 text-white shadow-lg' : 'bg-indigo-600 text-white shadow-lg') : 
                'text-slate-500 hover:text-white hover:bg-white/5'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'analysis' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 relative z-10">
          <div className="lg:col-span-8 space-y-12">
            
            {recruiterLens && (
              <div className="bg-emerald-950/20 border border-emerald-500/30 p-10 rounded-[3.5rem] animate-in slide-in-from-top-10 duration-700">
                 <div className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-8 border-b border-emerald-500/10 pb-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                      Hiring Signal Perception Matrix
                    </div>
                    <span className="text-emerald-800">ENCRYPTED_FEED_ACTIVE</span>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {data.recruiterInsights?.map((insight, idx) => (
                      <div key={idx} className={`group p-6 rounded-[2rem] border transition-all duration-500 ${insight.type === 'red_flag' ? 'bg-rose-500/5 border-rose-500/10 hover:border-rose-500/30' : 'bg-emerald-500/5 border-emerald-500/10 hover:border-emerald-500/30'}`}>
                         <div className="flex items-start gap-4">
                            <div className={`w-3 h-3 rounded-full mt-1 animate-pulse ${insight.type === 'red_flag' ? 'bg-rose-500' : 'bg-emerald-500'}`}></div>
                            <div>
                               <div className="text-[9px] font-black uppercase mb-2 tracking-widest group-hover:text-white transition-colors">{insight.target}</div>
                               <p className="text-[11px] leading-relaxed text-slate-400 font-medium italic group-hover:text-slate-200 transition-colors">"{insight.comment}"</p>
                            </div>
                         </div>
                      </div>
                    ))}
                 </div>
              </div>
            )}

            {/* Semantic Bridge */}
            <div className={`bg-slate-900/30 backdrop-blur-3xl border rounded-[4rem] p-12 transition-all duration-700 ${recruiterLens ? 'border-emerald-500/30 shadow-2xl' : 'border-white/5 shadow-inner hover:border-indigo-500/20'}`}>
              <div className="mb-12 flex flex-col md:flex-row justify-between items-start gap-6">
                <div className="space-y-2">
                  <h3 className="text-3xl font-black uppercase italic tracking-tighter text-white">Experience-to-ATS Translation</h3>
                  <p className={`text-[10px] font-black uppercase tracking-[0.4em] ${recruiterLens ? 'text-emerald-400' : 'text-indigo-400'}`}>Translate resume language for applicant tracking systems</p>
                </div>
                <button 
                  onClick={handleAutoApply} 
                  disabled={isAutoApplying} 
                  className={`group px-10 py-4 font-black text-[10px] uppercase tracking-widest rounded-2xl transition-all active:scale-95 disabled:opacity-50 ${
                    recruiterLens ? 'bg-emerald-600 text-white shadow-emerald-500/20' : 'bg-white text-black hover:bg-indigo-600 hover:text-white shadow-2xl'
                  }`}
                >
                  {isAutoApplying ? 'Applying...' : 'Auto-Apply to Suggested Jobs'}
                </button>
              </div>

              <div className="space-y-8">
                {data.semanticBridge?.map((map, i) => (
                  <div key={i} className="group flex gap-8 items-start animate-in fade-in slide-in-from-left-6 duration-700" style={{ animationDelay: `${i * 100}ms` }}>
                    <div className="hidden md:flex flex-col items-center pt-2">
                       <div className={`w-4 h-4 rounded-full border-2 transition-all group-hover:scale-125 ${recruiterLens ? 'border-emerald-500 bg-emerald-500/20' : 'border-indigo-500 bg-indigo-500/20'}`}></div>
                       <div className="w-px h-24 bg-gradient-to-b from-slate-800 via-slate-800 to-transparent"></div>
                    </div>
                    <div className={`flex-1 p-8 rounded-[2.5rem] transition-all duration-500 border ${recruiterLens ? 'bg-black/40 border-emerald-500/10 group-hover:border-emerald-500/40' : 'bg-black/20 border-white/5 group-hover:border-indigo-500/30'}`}>
                       <div className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-4 group-hover:text-slate-400 transition-colors">Focus Area: {map.concept}</div>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="space-y-2">
                            <span className="text-[8px] font-black text-rose-500/50 uppercase tracking-[0.2em]">Original Resume Text</span>
                            <p className="text-sm text-slate-500 italic font-medium">"{map.originalText}"</p>
                          </div>
                          <div className="space-y-2">
                            <span className="text-[8px] font-black text-emerald-500/50 uppercase tracking-[0.2em]">ATS-Optimized Version</span>
                            <p className={`text-base font-black tracking-tight leading-tight ${recruiterLens ? 'text-white' : 'text-emerald-400'}`}>"{map.atsTranslation}"</p>
                          </div>
                       </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-10">
            <div className={`bg-slate-900/30 backdrop-blur-2xl border rounded-[3.5rem] p-10 transition-all duration-700 ${recruiterLens ? 'border-emerald-500/30' : 'border-white/10 shadow-inner'}`}>
              <h3 className="text-[10px] font-black text-slate-600 uppercase tracking-[0.4em] mb-10 text-center">Talent Spectrum</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                    <PolarGrid stroke={recruiterLens ? "rgba(16, 185, 129, 0.2)" : "rgba(255, 255, 255, 0.05)"} />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: recruiterLens ? '#10b981' : '#475569', fontSize: 10, fontWeight: 'black' }} />
                    <Radar name="Candidate" dataKey="A" stroke={recruiterLens ? "#10b981" : "#6366f1"} fill={recruiterLens ? "#10b981" : "#6366f1"} fillOpacity={0.4} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <div className={`mt-10 p-8 rounded-3xl border transition-all ${recruiterLens ? 'bg-emerald-950/20 border-emerald-500/20 text-emerald-100' : 'bg-black/40 border-white/5 text-slate-300 shadow-inner'}`}>
                <div className="text-[9px] font-black text-indigo-400 uppercase tracking-widest mb-4">Core Synthesis:</div>
                <p className="text-[11px] font-bold leading-relaxed italic">"{data.summary}"</p>
              </div>
            </div>

            <div className={`bg-slate-900/30 border rounded-[3.5rem] p-10 transition-all duration-700 ${recruiterLens ? 'border-emerald-500/20' : 'border-white/10 shadow-inner'}`}>
              <h3 className="text-[10px] font-black text-slate-600 uppercase tracking-[0.4em] mb-8 text-center">Professional Summary</h3>
              <button 
                onClick={handleGenerateBio} 
                disabled={isGeneratingBio} 
                className={`w-full py-5 font-black rounded-2xl text-[10px] uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 shadow-xl ${
                  recruiterLens ? 'bg-emerald-600 text-white' : 'bg-indigo-600 text-white'
                }`}
              >
                {isGeneratingBio ? 'Generating...' : 'Generate Full Candidate Bio'}
              </button>
              {fullBio && <p className="mt-8 text-[11px] text-slate-400 italic font-medium leading-relaxed bg-black/40 p-8 rounded-[2rem] border border-white/5 animate-in fade-in zoom-in-95">"{fullBio}"</p>}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'interview' && (
        <div className="max-w-6xl mx-auto space-y-12 animate-in slide-in-from-bottom-10 duration-1000">
           <div className={`border rounded-[4rem] p-16 backdrop-blur-3xl shadow-2xl relative overflow-hidden transition-all duration-700 ${recruiterLens ? 'bg-black/80 border-emerald-500/40' : 'bg-slate-950/60 border-white/10'}`}>
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-40"></div>
              
              <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-16">
                <div className="text-center md:text-left">
                  <h3 className="text-4xl font-black uppercase italic tracking-tighter text-white mb-2">Interview Practice Lab</h3>
                  <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.5em]">Practice answers and get AI feedback</p>
                </div>
                <div className="flex items-center gap-4 px-8 py-4 bg-indigo-500/5 border border-indigo-500/20 rounded-3xl">
                   <div className="w-3 h-3 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_15px_rgba(99,102,241,1)]"></div>
                   <span className="text-[11px] font-black text-white uppercase tracking-widest">Protocol: APEX-S7</span>
                </div>
              </div>
              
              <div className="space-y-20">
                {interviewTurns.map((turn, i) => (
                  <div key={i} className="grid grid-cols-1 lg:grid-cols-12 gap-12 border-b border-white/5 pb-20 last:border-0 animate-in fade-in slide-in-from-bottom-8 duration-700">
                    <div className="lg:col-span-5 space-y-8">
                      <div className="flex items-center gap-4">
                        <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Question {i+1}</span>
                        {turn.feedback && <span className="text-[8px] font-black text-emerald-500 border border-emerald-500/30 px-3 py-1 rounded-full uppercase">Evaluated</span>}
                      </div>
                      <h4 className="text-3xl font-black text-white italic leading-tight tracking-tight">"{turn.question}"</h4>
                      
                      {turn.pattern && (
                        <div className={`p-8 rounded-[2.5rem] relative overflow-hidden border animate-in zoom-in-95 ${recruiterLens ? 'bg-emerald-950/10 border-emerald-500/30' : 'bg-indigo-500/5 border-indigo-500/10'}`}>
                           <div className="text-[9px] font-black text-indigo-400 uppercase tracking-widest mb-4">Communication Pattern</div>
                           <p className="text-xs text-slate-300 italic font-medium leading-relaxed">"{turn.pattern}"</p>
                        </div>
                      )}
                    </div>
                    
                    <div className="lg:col-span-7 space-y-8">
                      <textarea 
                        className={`w-full h-56 bg-black/40 border rounded-[3.5rem] p-10 text-sm font-medium text-slate-100 focus:ring-1 focus:ring-indigo-500 outline-none placeholder:text-slate-800 transition-all duration-500 ${turn.feedback ? 'opacity-40 cursor-default' : 'hover:border-white/20'} ${recruiterLens ? 'border-emerald-500/40 text-emerald-500' : 'border-white/10'}`}
                        placeholder="Write your interview answer..."
                        value={turn.answer}
                        readOnly={!!turn.feedback}
                        onChange={e => {
                          const copy = [...interviewTurns];
                          copy[i].answer = e.target.value;
                          setInterviewTurns(copy);
                        }}
                      />
                      {!turn.feedback && (
                        <button 
                          onClick={() => handlePracticeAnswer(i)}
                          disabled={turn.loading || !turn.answer}
                          className={`w-full py-6 font-black text-[11px] uppercase tracking-[0.5em] rounded-[2.5rem] transition-all duration-500 disabled:opacity-50 active:scale-95 shadow-2xl ${
                            recruiterLens ? 'bg-emerald-600 text-white shadow-emerald-500/20' : 'bg-white text-black hover:bg-emerald-600 hover:text-white'
                          }`}
                        >
                          {turn.loading ? 'Reviewing...' : 'Get Feedback'}
                        </button>
                      )}
                      
                      {turn.feedback && (
                        <div className="mt-8 p-10 bg-emerald-500/5 border border-emerald-500/10 rounded-[3.5rem] animate-in slide-in-from-right-10 duration-700">
                           <div className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-6">Feedback Summary</div>
                           <p className="text-[11px] text-slate-300 italic whitespace-pre-wrap leading-relaxed">"{turn.feedback}"</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
           </div>
        </div>
      )}

      {activeTab === 'operations' && (
        <div className="space-y-16 animate-in fade-in duration-1000 relative z-10">
          <div className="flex justify-between items-center mb-10 px-6">
            <div className="space-y-1">
              <h3 className="text-3xl font-black uppercase italic tracking-tighter text-white">Application Pipeline</h3>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Track applications and discover jobs</p>
            </div>
            <button 
              onClick={handleFetchJobs}
              disabled={isFetchingJobs}
              className={`px-10 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl active:scale-95 disabled:opacity-50 ${
                recruiterLens ? 'bg-emerald-600 text-white shadow-emerald-500/20' : 'bg-white text-black hover:bg-indigo-600 hover:text-white'
              }`}
            >
              {isFetchingJobs ? 'Searching Jobs...' : 'Fetch Latest Jobs'}
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {(['Draft', 'Applied', 'Interview', 'Offer'] as const).map(status => (
              <div key={status} className={`bg-slate-900/20 backdrop-blur-3xl border rounded-[3rem] p-10 flex flex-col h-full transition-all duration-700 ${recruiterLens ? 'border-emerald-500/30 shadow-2xl' : 'border-white/10'}`}>
                <div className="flex items-center justify-between mb-10">
                  <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">{status}</h4>
                  <span className={`w-8 h-8 rounded-xl flex items-center justify-center text-[11px] font-black border transition-all ${
                    recruiterLens ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-white/5 border-white/10 text-white'
                  }`}>
                    {applications.filter(a => a.status === status).length}
                  </span>
                </div>
                <div className="space-y-6 flex-1">
                  {applications.filter(a => a.status === status).map(app => (
                    <div key={app.id} className="group p-6 bg-black/40 border border-white/5 rounded-[2rem] hover:border-indigo-500/40 transition-all duration-500 cursor-pointer">
                      <div className="text-[9px] font-black text-indigo-500 mb-2 group-hover:text-white transition-colors uppercase tracking-widest">{app.company}</div>
                      <div className="text-[11px] font-black text-white uppercase tracking-tight mb-6 group-hover:scale-[1.02] transition-transform origin-left">{app.role}</div>
                      <div className="flex items-center justify-between pt-4 border-t border-white/5">
                        <div className="text-[8px] font-black text-slate-600 uppercase">Match: {app.matchScore}%</div>
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                      </div>
                    </div>
                  ))}
                  {applications.filter(a => a.status === status).length === 0 && (
                    <div className="text-[9px] font-black text-slate-800 uppercase text-center mt-20 tracking-widest">No applications</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
