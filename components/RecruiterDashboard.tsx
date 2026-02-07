
import React, { useState, useEffect } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { generateRecruiterEmail, compareCandidates, scoutMarket, generateMarketHeatmap } from '../services/geminiService';
import { ComparisonResult, MarketNode } from '../types';

interface Candidate {
  id: string;
  name: string;
  match: number;
  role: string;
  status: string;
  lastActive: string;
  tags: string[];
  cv?: string; 
  aiInsight?: string;
  notes?: string;
  interviewLink?: string;
  sourceUrl?: string;
  predictions?: {
    retention: number;
    performance: number;
    flightRisk: number;
  };
}

const RecruiterDashboard: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isScouting, setIsScouting] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [editingNotes, setEditingNotes] = useState('');
  const [missionDescription, setMissionDescription] = useState('Senior Distributed Systems Engineer - Lead the development of core infrastructure.');
  const [hudMessage, setHudMessage] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isComparing, setIsComparing] = useState(false);
  const [comparisonResult, setComparisonResult] = useState<ComparisonResult | null>(null);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [heatmap, setHeatmap] = useState<MarketNode[]>([]);
  const [isLoadingHeatmap, setIsLoadingHeatmap] = useState(false);
  const [isGeneratingEmail, setIsGeneratingEmail] = useState(false);
  const [generatedEmail, setGeneratedEmail] = useState<string | null>(null);
  const [scoutProgress, setScoutProgress] = useState(0);

  const [candidates, setCandidates] = useState<Candidate[]>([
    { 
      id: 'C-001', 
      name: 'Dr. Aris Thorne', 
      match: 94, 
      role: 'Principal Distributed Systems Engineer', 
      status: 'In Review', 
      lastActive: '2m ago', 
      tags: ['Rust', 'Paxos', 'Raft'],
      aiInsight: "Exceptional mastery of consensus protocols.",
      cv: "Dr. Aris Thorne is a globally recognized expert in distributed systems and consensus protocols. With over 15 years of experience, he has led the architecture of mission-critical databases at major tech giants. He holds a PhD from MIT focusing on Paxos and Raft optimization in high-latency environments. Currently specializing in zero-trust infrastructure and low-level system performance tuning. Author of three major whitepapers on eventual consistency in edge computing.",
      notes: "Strong candidate for the core infra lead role. Need to verify salary expectations.",
      sourceUrl: "https://www.linkedin.com/in/aris-thorne",
      predictions: { retention: 92, performance: 95, flightRisk: 12 }
    },
    { 
      id: 'C-002', 
      name: 'Sarah Chen', 
      match: 89, 
      role: 'Senior Staff Engineer', 
      status: 'In Pool', 
      lastActive: '1h ago', 
      tags: ['Go', 'Kubernetes', 'GRPC'],
      aiInsight: "Expert in container orchestration and scalable APIs.",
      cv: "Sarah Chen is a systems architect with a deep focus on cloud-native technologies. Formerly a Staff Engineer at Google within the Borg/Kubernetes team, she has managed deployments of 100k+ nodes. Her expertise lies in building resilient microservices using Go and gRPC. She is a frequent contributor to open-source cloud projects and has spoken at KubeCon three times on the topic of multi-region service meshes.",
      notes: "Excellent culture fit for the Kubernetes-heavy team. High interest in the project.",
      sourceUrl: "https://github.com/schen-codes",
      predictions: { retention: 85, performance: 98, flightRisk: 25 }
    },
    { 
      id: 'C-003', 
      name: 'Marcus Vance', 
      match: 91, 
      role: 'Infrastructure Lead', 
      status: 'Interview', 
      lastActive: '15m ago', 
      tags: ['C++', 'Kernel Development', 'Linux'],
      aiInsight: "Deep understanding of low-latency networking stacks.",
      cv: "Marcus is a veteran infrastructure developer with 12 years of experience in high-frequency trading and low-latency environments. He has built custom Linux kernel patches to optimize packet processing speeds and has mastered C++ for high-performance computing. At his last role, he reduced network latency by 40% through custom driver development. He excels in environments where every microsecond counts.",
      notes: "Technical skills are off the charts. Slightly reserved in interviews, but output is top-tier.",
      sourceUrl: "https://www.linkedin.com/in/marcus-vance-infra",
      predictions: { retention: 78, performance: 99, flightRisk: 40 }
    },
    { 
      id: 'C-004', 
      name: 'Elena Rodriguez', 
      match: 87, 
      role: 'Cloud Native Architect', 
      status: 'Sourced', 
      lastActive: '4h ago', 
      tags: ['Python', 'AWS', 'Terraform'],
      aiInsight: "Strong focus on cost-efficient cloud scaling.",
      cv: "Elena brings a strategic approach to cloud architecture, focusing on the intersection of scalability and cost-efficiency. Over the last decade, she has led multi-million dollar migrations to AWS for Fortune 500 companies. She is an expert in Infrastructure as Code (IaC) using Terraform and has implemented robust CI/CD pipelines that reduced deployment times by 70%. She is passionate about mentoring junior architects.",
      notes: "Possible mentor candidate. Her architectural oversight is exactly what the new cloud team needs.",
      sourceUrl: "https://www.linkedin.com/in/elena-rod-cloud",
      predictions: { retention: 95, performance: 88, flightRisk: 5 }
    }
  ]);

  useEffect(() => { handleLoadHeatmap(); }, []);

  const handleLoadHeatmap = async () => {
    setIsLoadingHeatmap(true);
    try {
      const data = await generateMarketHeatmap(missionDescription);
      setHeatmap(Array.isArray(data) ? data : []);
    } catch (e) { 
      console.error(e); 
      setHeatmap([]);
    } finally { setIsLoadingHeatmap(false); }
  };

  const showHud = (msg: string) => {
    setHudMessage(msg);
    setTimeout(() => setHudMessage(null), 3000);
  };

  const handleScout = async () => {
    if (!searchTerm) {
      showHud("Enter a role or skill to search");
      return;
    }
    
    setIsScouting(true);
    setScoutProgress(10);
    showHud(`Starting candidate search for: ${searchTerm}`);

    const steps = [
      "Preparing search parameters...",
      "Collecting candidate profiles...",
      "Verifying source quality...",
      "Compiling candidate summaries..."
    ];

    let stepIdx = 0;
    const interval = setInterval(() => {
      if (stepIdx < steps.length) {
        showHud(steps[stepIdx]);
        setScoutProgress(prev => Math.min(prev + 20, 90));
        stepIdx++;
      }
    }, 1200);

    try {
      const results = await scoutMarket(missionDescription, searchTerm);
      clearInterval(interval);
      setScoutProgress(100);
      
      if (!Array.isArray(results) || results.length === 0) {
        showHud("No verified candidates found.");
      } else {
        const newCandidates: Candidate[] = results.map((r) => ({
          id: `S-${Math.random().toString(36).substring(7).toUpperCase()}`,
          ...r,
          status: 'Scouted',
          lastActive: 'Just now',
          notes: ''
        }));
        setCandidates(prev => [...newCandidates, ...prev]);
        showHud(`${newCandidates.length} verified candidates added`);
        // AUTO-CLEAR SEARCH so the user can actually see the new candidates in the unfiltered list
        setSearchTerm(''); 
      }
    } catch (err) {
      clearInterval(interval);
      showHud("Search interrupted. Please try again.");
    } finally {
      setTimeout(() => {
        setIsScouting(false);
        setScoutProgress(0);
      }, 800);
    }
  };

  const handleSelectCandidate = (c: Candidate) => {
    setSelectedCandidate(c);
    setEditingNotes(c.notes || '');
    setGeneratedEmail(null);
  };

  const handleSaveNotes = () => {
    if (!selectedCandidate) return;
    setCandidates(prev => prev.map(c => c.id === selectedCandidate.id ? { ...c, notes: editingNotes } : c));
    showHud("Notes saved");
  };

  const toggleCandidateSelection = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) { newSelected.delete(id); } else { newSelected.add(id); }
    setSelectedIds(newSelected);
  };

  const handleCompare = async () => {
    if (selectedIds.size < 2) return;
    setIsComparing(true);
    setShowCompareModal(true);
    try {
      const selected = candidates.filter(c => selectedIds.has(c.id));
      const result = await compareCandidates(selected, missionDescription);
      setComparisonResult(result);
    } catch (err) { console.error(err); } finally { setIsComparing(false); }
  };

  const handleGenerateEmail = async () => {
    if (!selectedCandidate) return;
    setIsGeneratingEmail(true);
    try {
      const email = await generateRecruiterEmail(selectedCandidate.name, selectedCandidate.cv || selectedCandidate.role, missionDescription);
      setGeneratedEmail(email);
    } catch (err) { console.error(err); } finally { setIsGeneratingEmail(false); }
  };

  const filteredCandidates = candidates.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="py-12 animate-in fade-in slide-in-from-bottom-5 duration-700 space-y-12 relative">
      {hudMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[3000] px-8 py-4 bg-emerald-600 border border-emerald-400 text-white font-black text-[10px] uppercase tracking-[0.4em] rounded-full shadow-[0_0_50px_rgba(16,185,129,0.4)]">
          {hudMessage}
        </div>
      )}

      {isScouting && (
        <div className="fixed top-0 left-0 w-full h-1 z-[4000] bg-emerald-950">
          <div className="h-full bg-emerald-500 transition-all duration-500 ease-out" style={{ width: `${scoutProgress}%` }}></div>
        </div>
      )}

      {/* Comparison Modal */}
      {showCompareModal && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md">
          <div className="bg-slate-900 border border-white/10 w-full max-w-4xl rounded-[3rem] p-10 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between mb-8">
              <h3 className="text-2xl font-black text-white italic uppercase">Candidate Comparison</h3>
              <button onClick={() => setShowCompareModal(false)} className="text-slate-500 hover:text-white focus:outline-none">CLOSE</button>
            </div>
            {isComparing ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-6">
                <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                <div className="text-indigo-400 font-black text-[10px] uppercase tracking-[0.5em] animate-pulse">Comparing candidates...</div>
              </div>
            ) : (
              comparisonResult && <div className="space-y-8 text-slate-300">
                <p className="italic bg-white/5 p-6 rounded-2xl border border-white/5">"{comparisonResult.summary}"</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Rankings</h4>
                    {comparisonResult.candidateRankings.map(r => (
                      <div key={r.name} className="p-4 bg-white/5 rounded-xl border border-white/5 flex justify-between items-center">
                        <span className="font-black text-sm">{r.name}</span>
                        <span className="text-[10px] font-black bg-indigo-500/20 px-2 py-1 rounded">RANK {r.rank}</span>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-4">
                     <h4 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Differentiators</h4>
                     {comparisonResult.technicalDifferentiators.map(d => (
                       <div key={d.skill} className="p-4 bg-white/5 rounded-xl border border-white/5">
                         <div className="text-[9px] font-black text-slate-500 uppercase mb-1">{d.skill}</div>
                         <div className="text-xs">{d.details}</div>
                       </div>
                     ))}
                  </div>
                </div>
                <div className="bg-indigo-500/10 border border-indigo-500/20 p-8 rounded-3xl">
                   <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-4">Recommendation</h4>
                   <p className="text-sm font-bold italic">"{comparisonResult.verdict}"</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Detailed View Modal (Dossier) */}
      {selectedCandidate && !showCompareModal && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md overflow-y-auto py-12">
          <div className="bg-slate-950 border border-white/10 w-full max-w-6xl rounded-[3rem] p-10 md:p-14 shadow-2xl relative my-auto">
            <button onClick={() => setSelectedCandidate(null)} className="absolute top-10 right-10 text-slate-500 hover:text-white focus:outline-none">
               <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            
            <div className="flex flex-col md:flex-row items-center md:items-start gap-10 mb-16">
              <div className="w-32 h-32 bg-emerald-500/10 rounded-[2.5rem] border border-emerald-500/20 flex items-center justify-center text-6xl font-black text-emerald-500 uppercase shadow-2xl shadow-emerald-500/5">{selectedCandidate.name[0]}</div>
              <div className="text-center md:text-left space-y-3">
                <h3 className="text-6xl font-black text-white italic tracking-tighter uppercase leading-none">{selectedCandidate.name}</h3>
                <div className="flex flex-wrap justify-center md:justify-start gap-4">
                  <span className="text-emerald-400 font-black text-[10px] uppercase tracking-widest border border-emerald-500/30 px-3 py-1 rounded-full">{selectedCandidate.role}</span>
                  <span className="text-slate-500 font-black text-[10px] uppercase tracking-widest border border-white/10 px-3 py-1 rounded-full">Status: {selectedCandidate.status}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              <div className="lg:col-span-7 space-y-12">
                <div className="bg-white/5 border border-white/5 p-10 rounded-[3rem] shadow-inner relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
                    <svg className="w-24 h-24 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>
                  </div>
                  <h4 className="text-[11px] font-black text-indigo-400 uppercase tracking-widest mb-6">Full Candidate Profile / CV Summary</h4>
                  <p className="text-lg text-slate-300 leading-relaxed font-medium italic relative z-10">"{selectedCandidate.cv || 'No full profile data available.'}"</p>
                </div>

                <div className="bg-black/40 border border-white/5 p-10 rounded-[3rem] shadow-inner">
                  <div className="flex items-center justify-between mb-6">
                    <h4 className="text-[11px] font-black text-emerald-400 uppercase tracking-widest">Recruiter Notes</h4>
                    <button onClick={handleSaveNotes} className="text-[10px] font-black text-white bg-emerald-600 px-4 py-2 rounded-xl hover:bg-emerald-500 transition-all uppercase tracking-widest shadow-lg shadow-emerald-600/20">Log Changes</button>
                  </div>
                  <textarea 
                    value={editingNotes}
                    onChange={(e) => setEditingNotes(e.target.value)}
                    className="w-full h-40 bg-black/60 border border-white/10 rounded-2xl p-6 text-sm text-slate-300 font-mono focus:ring-1 focus:ring-emerald-500 outline-none resize-none placeholder:text-slate-800"
                    placeholder="Enter observations, interview feedback, and key risks..."
                  />
                </div>
              </div>

              <div className="lg:col-span-5 space-y-10">
                <div className="bg-emerald-500/5 p-10 rounded-[3rem] border border-emerald-500/20 shadow-2xl shadow-emerald-500/5">
                  <h4 className="text-[11px] font-black text-emerald-400 uppercase tracking-widest mb-6">AI Fit Insight</h4>
                  <div className="bg-black/40 p-6 rounded-2xl border border-white/5 mb-8">
                    <p className="text-base text-slate-300 font-bold italic leading-snug">"{selectedCandidate.aiInsight}"</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedCandidate.tags.map(tag => (
                      <span key={tag} className="text-[9px] font-black bg-white/5 border border-white/10 text-slate-400 px-3 py-1.5 rounded-lg uppercase tracking-widest group-hover:text-white transition-colors">{tag}</span>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <button onClick={handleGenerateEmail} className="w-full py-6 bg-white text-black rounded-[2rem] font-black text-[11px] uppercase tracking-widest hover:bg-emerald-600 hover:text-white transition-all shadow-xl active:scale-95">
                    {isGeneratingEmail ? 'Generating email...' : 'Generate Outreach Email'}
                  </button>
                  {generatedEmail && (
                    <div className="p-8 bg-black/60 rounded-[2.5rem] text-[10px] text-slate-400 whitespace-pre-wrap border border-white/10 animate-in slide-in-from-top-4 font-mono shadow-inner">
                      <div className="border-b border-white/5 pb-3 mb-4 text-emerald-400 font-black">EMAIL_DRAFT_READY</div>
                      {generatedEmail}
                    </div>
                  )}
                </div>

                {selectedCandidate.sourceUrl && (
                  <a href={selectedCandidate.sourceUrl} target="_blank" className="flex items-center justify-center gap-3 w-full py-6 bg-indigo-600 text-white rounded-[2rem] font-black text-[11px] uppercase tracking-widest hover:scale-[1.02] transition-all shadow-xl shadow-indigo-600/20">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"/></svg>
                    Open Source Profile
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Command Center UI */}
      <div className="flex flex-col md:flex-row items-end justify-between gap-6 border-b border-white/5 pb-12">
        <div>
          <h2 className="text-5xl font-black uppercase italic tracking-tighter">Recruiter <span className="text-emerald-500">Dashboard</span></h2>
          <p className="text-slate-500 font-bold text-xs tracking-[0.3em] uppercase">Search, evaluate, and compare candidates</p>
        </div>
        <div className="flex gap-4">
           {selectedIds.size >= 2 && <button onClick={handleCompare} className="px-8 py-3 bg-indigo-600 text-white font-black text-[10px] uppercase tracking-widest rounded-xl hover:scale-105 transition-all shadow-[0_0_30px_rgba(99,102,241,0.3)]">Compare Selected ({selectedIds.size})</button>}
           <button onClick={handleScout} disabled={isScouting} className={`px-8 py-3 text-black font-black text-[10px] uppercase tracking-widest rounded-xl hover:scale-105 transition-all disabled:opacity-50 ${isScouting ? 'bg-emerald-950 text-emerald-500' : 'bg-white'}`}>
             {isScouting ? 'Searching...' : 'Run Candidate Search'}
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-10">
          <div className="bg-slate-900/40 border border-white/10 rounded-[3rem] p-10 min-h-[400px]">
            <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-8">Hiring Brief</h3>
            <textarea value={missionDescription} onChange={(e) => setMissionDescription(e.target.value)} className="w-full bg-black/40 border border-white/5 rounded-[2rem] p-6 text-[12px] text-slate-300 focus:ring-1 focus:ring-emerald-500 outline-none h-48 custom-scrollbar italic" />
          </div>
          <div className="bg-slate-900/40 border border-white/10 rounded-[3rem] p-10">
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-10">Market Scarcity</h3>
            {isLoadingHeatmap ? (
              <div className="h-64 flex items-center justify-center text-[10px] font-black text-slate-800 uppercase tracking-widest animate-pulse">Loading...</div>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={Array.isArray(heatmap) ? heatmap : []} layout="vertical">
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" tick={{ fill: '#64748b', fontSize: 9 }} width={100} />
                    <Bar dataKey="scarcity" radius={[0, 4, 4, 0]}>
                      {Array.isArray(heatmap) && heatmap.map((e, i) => <Cell key={i} fill={e.scarcity > 70 ? '#ef4444' : '#10b981'} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-8 bg-slate-900/40 border border-white/10 rounded-[3rem] p-10 min-h-[600px]">
          <div className="flex flex-col md:flex-row items-center justify-between mb-10 px-4 gap-6">
            <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Candidate Results ({filteredCandidates.length})</h3>
            <div className="relative flex items-center gap-4">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="Search and filter (e.g. React Lead)..." 
                  value={searchTerm} 
                  onChange={(e) => setSearchTerm(e.target.value)} 
                  onKeyDown={(e) => e.key === 'Enter' && handleScout()}
                  className="bg-black/40 border border-white/5 rounded-2xl px-6 py-3 text-[11px] font-black uppercase tracking-widest outline-none w-80 focus:ring-1 focus:ring-emerald-500 pr-12 transition-all" 
                />
                {searchTerm && (
                  <button onClick={() => setSearchTerm('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                )}
              </div>
              <div className="hidden md:block text-[8px] font-black text-slate-700 uppercase tracking-[0.2em]">Press Enter to search</div>
            </div>
          </div>
          <div className="space-y-4 max-h-[800px] overflow-y-auto custom-scrollbar pr-2">
            {filteredCandidates.map(c => (
              <div key={c.id} className={`group flex items-center justify-between p-6 rounded-[2rem] border transition-all ${selectedIds.has(c.id) ? 'border-indigo-500 bg-indigo-500/10' : 'border-white/5 bg-black/20 hover:border-emerald-500/30'}`}>
                <div className="flex items-center gap-6">
                  <button onClick={() => toggleCandidateSelection(c.id)} className={`w-6 h-6 rounded-lg border flex items-center justify-center ${selectedIds.has(c.id) ? 'bg-indigo-600 border-indigo-400' : 'bg-black/40 border-white/10'}`}>
                    {selectedIds.has(c.id) && <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M5 13l4 4L19 7" strokeWidth={3} /></svg>}
                  </button>
                  <div>
                    <div className="text-lg font-black text-white flex items-center gap-3">
                      {c.name}
                      {c.sourceUrl && <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_15px_rgba(16,185,129,0.8)]" title="Verified profile"></span>}
                    </div>
                    <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">{c.role}</div>
                  </div>
                </div>
                <div className="flex items-center gap-8">
                  <div className="hidden md:block text-right">
                    <div className="text-2xl font-black text-emerald-400 tracking-tighter leading-none">{c.match}%</div>
                    <div className="text-[7px] font-black text-slate-600 uppercase mt-1.5 tracking-widest">{c.status}</div>
                  </div>
                  <button onClick={() => handleSelectCandidate(c)} className="w-10 h-10 bg-white/5 rounded-xl border border-white/10 hover:bg-white hover:text-black transition-all flex items-center justify-center focus:outline-none">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M9 5l7 7-7 7" strokeWidth={3} /></svg>
                  </button>
                </div>
              </div>
            ))}
            {filteredCandidates.length === 0 && (
              <div className="flex flex-col items-center justify-center py-32 space-y-6">
                <div className="text-[10px] font-black text-slate-800 uppercase tracking-[0.5em]">No candidates match your search</div>
                {searchTerm && (
                   <button onClick={handleScout} className="px-10 py-4 bg-emerald-600/10 border border-emerald-500/30 text-emerald-500 font-black text-[10px] uppercase tracking-widest rounded-2xl hover:bg-emerald-600 hover:text-white transition-all">
                     Search globally for "{searchTerm}"
                   </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecruiterDashboard;

