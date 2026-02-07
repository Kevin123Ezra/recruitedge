
import React, { useState, useEffect } from 'react';
import { 
  getCoachResponse, 
  simulateCareerPath, 
  getNegotiationStrategy, 
  predictTrends 
} from '../services/geminiService';
import { CareerMilestone, TrendPrediction } from '../types';

type CoachView = 'mentor' | 'simulator' | 'negotiation' | 'trends';

const CareerCoach: React.FC = () => {
  const [activeView, setActiveView] = useState<CoachView>('mentor');
  const [loading, setLoading] = useState(false);

  // Mentor State
  const [chat, setChat] = useState<{ role: 'user' | 'ai', text: string }[]>([
    { role: 'ai', text: 'Welcome. I am your RecruitEdge Career Coach. What would you like help with today?' }
  ]);
  const [input, setInput] = useState('');

  // Simulator State
  const [currentRole, setCurrentRole] = useState('Software Engineer');
  const [targetRole, setTargetRole] = useState('Chief Technology Officer');
  const [simulation, setSimulation] = useState<CareerMilestone[] | null>(null);

  // Negotiation State
  const [offerInput, setOfferInput] = useState('');
  const [negotiationPlan, setNegotiationPlan] = useState<string | null>(null);

  // Trends State
  const [industry, setIndustry] = useState('Cloud Infrastructure');
  const [trends, setTrends] = useState<TrendPrediction[] | null>(null);

  const handleSendMessage = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setInput('');
    setChat(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);
    try {
      const aiResponse = await getCoachResponse(userMsg, chat);
      setChat(prev => [...prev, { role: 'ai', text: aiResponse }]);
    } catch (e) {
      setChat(prev => [...prev, { role: 'ai', text: 'Connection failed. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSimulate = async () => {
    setLoading(true);
    try {
      const result = await simulateCareerPath(currentRole, targetRole);
      setSimulation(result);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const handleNegotiate = async () => {
    setLoading(true);
    try {
      const plan = await getNegotiationStrategy(offerInput);
      setNegotiationPlan(plan);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const handleTrends = async () => {
    setLoading(true);
    try {
      const result = await predictTrends(industry);
      setTrends(result);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  return (
    <div className="py-12 animate-in fade-in duration-700">
      <div className="flex flex-col lg:flex-row gap-8 items-start mb-12 border-b border-white/5 pb-12">
        <div className="flex-1">
          <h2 className="text-5xl font-black mb-2 uppercase italic tracking-tighter">AI Career <span className="text-indigo-500">Coach</span></h2>
          <p className="text-slate-500 font-bold text-xs tracking-[0.3em] uppercase">Personalized guidance for growth, negotiations, and planning</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(['mentor', 'simulator', 'negotiation', 'trends'] as CoachView[]).map(v => (
            <button
              key={v}
              onClick={() => setActiveView(v)}
              className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeView === v ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' : 'bg-white/5 text-slate-500 hover:text-white border border-white/10'}`}
            >
              {{
                mentor: 'Career Q&A',
                simulator: 'Career Path',
                negotiation: 'Offer Negotiation',
                trends: 'Industry Trends'
              }[v]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 min-h-[600px]">
        {activeView === 'mentor' && (
          <div className="lg:col-span-12 flex flex-col h-[700px] bg-slate-900/40 backdrop-blur-2xl border border-white/10 rounded-[3rem] overflow-hidden">
            <div className="flex-1 p-10 overflow-y-auto custom-scrollbar space-y-6">
              {chat.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[70%] p-6 rounded-3xl text-sm leading-relaxed ${m.role === 'user' ? 'bg-indigo-600 text-white italic' : 'bg-black/40 border border-white/5 text-slate-300'}`}>
                    {m.text}
                  </div>
                </div>
              ))}
              {loading && <div className="text-[10px] font-black text-indigo-400 animate-pulse uppercase tracking-widest">Coach is thinking...</div>}
            </div>
            <div className="p-8 border-t border-white/5 bg-black/20">
              <div className="flex gap-4">
                <input 
                  type="text"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                  className="flex-1 bg-black/40 border border-white/10 rounded-2xl px-6 py-4 text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                  placeholder="Ask for guidance..."
                />
                <button onClick={handleSendMessage} className="px-8 bg-indigo-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest">Send</button>
              </div>
            </div>
          </div>
        )}

        {activeView === 'simulator' && (
          <div className="lg:col-span-12 space-y-8">
            <div className="bg-slate-900/40 p-10 rounded-[3rem] border border-white/10">
              <h3 className="text-2xl font-black uppercase italic tracking-tighter mb-8">Career Path Simulator</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Current Role</label>
                  <input value={currentRole} onChange={e => setCurrentRole(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-3 text-sm" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Target Role</label>
                  <input value={targetRole} onChange={e => setTargetRole(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-3 text-sm" />
                </div>
              </div>
              <button onClick={handleSimulate} disabled={loading} className="w-full py-5 bg-white text-black rounded-2xl font-black text-xs uppercase tracking-[0.4em] hover:scale-[1.01] transition-all disabled:opacity-50">
                {loading ? 'Generating...' : 'Generate 5-Year Plan'}
              </button>
            </div>

            {simulation && (
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {simulation.map((m, i) => (
                  <div key={i} className="bg-black/40 border border-white/5 p-6 rounded-3xl hover:border-indigo-500/30 transition-all group">
                    <div className="text-[9px] font-black text-indigo-400 mb-2">YEAR 0{m.year}</div>
                    <h4 className="text-sm font-black text-white uppercase mb-3 leading-tight group-hover:text-indigo-300">{m.role}</h4>
                    <p className="text-[10px] text-slate-500 italic mb-4">"{m.focus}"</p>
                    <div className="flex flex-wrap gap-1">
                      {m.requiredSkills.map(s => <span key={s} className="text-[8px] bg-white/5 px-2 py-0.5 rounded-full text-slate-400">{s}</span>)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeView === 'negotiation' && (
          <div className="lg:col-span-12 space-y-8">
            <div className="bg-slate-900/40 p-10 rounded-[3rem] border border-white/10">
              <h3 className="text-2xl font-black uppercase italic tracking-tighter mb-8">Salary Negotiation Planner</h3>
              <textarea 
                value={offerInput}
                onChange={e => setOfferInput(e.target.value)}
                className="w-full h-40 bg-black/40 border border-white/10 rounded-2xl p-6 text-sm mb-6 outline-none focus:ring-1 focus:ring-emerald-500"
                placeholder="Paste offer details here (Salary, Equity, Bonus, Benefits)..."
              />
              <button onClick={handleNegotiate} disabled={loading} className="w-full py-5 bg-emerald-600 text-white rounded-2xl font-black text-xs uppercase tracking-[0.4em] shadow-xl shadow-emerald-600/20 disabled:opacity-50">
                {loading ? 'Generating strategy...' : 'Generate Negotiation Script'}
              </button>
            </div>

            {negotiationPlan && (
              <div className="bg-black/60 border border-white/5 p-12 rounded-[3rem] font-mono text-xs text-slate-300 leading-relaxed whitespace-pre-wrap animate-in zoom-in-95">
                <div className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-8 border-b border-white/5 pb-4">Negotiation Strategy</div>
                {negotiationPlan}
              </div>
            )}
          </div>
        )}

        {activeView === 'trends' && (
          <div className="lg:col-span-12 space-y-8">
            <div className="bg-slate-900/40 p-10 rounded-[3rem] border border-white/10">
              <h3 className="text-2xl font-black uppercase italic tracking-tighter mb-8">Industry Trend Predictor</h3>
              <div className="flex gap-4">
                <input 
                  value={industry}
                  onChange={e => setIndustry(e.target.value)}
                  className="flex-1 bg-black/40 border border-white/10 rounded-2xl px-6 py-4 text-sm outline-none"
                  placeholder="Enter industry (e.g., Fintech, AI, Robotics)..."
                />
                <button onClick={handleTrends} disabled={loading} className="px-10 bg-white text-black font-black text-[10px] uppercase tracking-widest rounded-2xl disabled:opacity-50">
                  {loading ? 'Analyzing...' : 'Predict Trends'}
                </button>
              </div>
            </div>

            {trends && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {trends.map((t, i) => (
                  <div key={i} className="bg-black/40 border border-white/5 p-8 rounded-[2.5rem] relative overflow-hidden group hover:border-rose-500/30 transition-all">
                    <div className="absolute top-0 right-0 p-4">
                      <div className="text-2xl font-black text-white/5 group-hover:text-rose-500/10 transition-colors">0{i+1}</div>
                    </div>
                    <h4 className="text-lg font-black text-white mb-2 uppercase tracking-tight">{t.skill}</h4>
                    <div className="inline-block px-3 py-1 bg-rose-500/10 text-rose-500 text-[8px] font-black rounded-full uppercase mb-6">{t.growthProjection} Growth</div>
                    <p className="text-[11px] text-slate-400 leading-relaxed mb-6 italic">"{t.reasoning}"</p>
                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-rose-500" style={{ width: `${t.relevanceScore}%` }}></div>
                    </div>
                    <div className="mt-2 text-[8px] font-black text-slate-600 uppercase tracking-widest text-right">Relevance: {t.relevanceScore}%</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CareerCoach;
