
import React, { useState, useMemo } from 'react';
import { AnalyticsSnapshot } from '../types';

interface AnalyticsViewProps {
  history: AnalyticsSnapshot[];
}

const AnalyticsView: React.FC<AnalyticsViewProps> = ({ history }) => {
  const [timeRange, setTimeRange] = useState<'1h' | '24h' | '7d'>('24h');
  const [activeTab, setActiveTab] = useState<'volumetric' | 'stochastic'>('volumetric');

  const stats = useMemo(() => {
    if (history.length === 0) return { avgLatency: 0, totalVolume: 0, successRate: 0, avgEntropy: 0.12 };
    const avgLatency = history.reduce((acc, s) => acc + s.latencyMs, 0) / history.length;
    const totalVolume = history.reduce((acc, s) => acc + s.egressVolume, 0);
    const successRate = history.reduce((acc, s) => acc + s.successRate, 0) / history.length;
    return { 
      avgLatency: avgLatency.toFixed(1), 
      totalVolume: (totalVolume / 1024).toFixed(2), 
      successRate: successRate.toFixed(1),
      avgEntropy: 0.12 
    };
  }, [history]);

  const chartPoints = history.slice(-20);

  return (
    <div className="h-full w-full bg-[#020617] p-10 overflow-y-auto scrollbar-hide">
      <div className="max-w-6xl mx-auto space-y-12">
        <header className="flex justify-between items-end border-b border-slate-800 pb-8">
          <div>
            <h2 className="text-3xl font-black text-white uppercase tracking-tight">Bridge Metrics</h2>
            <div className="flex gap-4 mt-6">
              <button onClick={() => setActiveTab('volumetric')} className={`text-[10px] font-black uppercase tracking-widest pb-1 border-b-2 transition-all ${activeTab === 'volumetric' ? 'text-orange-500 border-orange-500' : 'text-slate-600 border-transparent hover:text-slate-400'}`}>Volumetric Audit</button>
              <button onClick={() => setActiveTab('stochastic')} className={`text-[10px] font-black uppercase tracking-widest pb-1 border-b-2 transition-all ${activeTab === 'stochastic' ? 'text-purple-500 border-purple-500' : 'text-slate-600 border-transparent hover:text-slate-400'}`}>Stochastic Forecast</button>
            </div>
          </div>
          <div className="flex bg-slate-900/50 p-1 rounded-xl border border-slate-800">
             {(['1h', '24h', '7d'] as const).map(t => (
               <button 
                key={t} 
                onClick={() => setTimeRange(t)} 
                className={`px-4 py-1.5 text-[9px] font-black uppercase rounded-lg transition-all ${timeRange === t ? 'bg-orange-600 text-white shadow-lg' : 'text-slate-600 hover:text-slate-300'}`}
               >
                 {t}
               </button>
             ))}
          </div>
        </header>

        {activeTab === 'volumetric' ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
                <div className="absolute -top-4 -right-4 w-24 h-24 bg-orange-500/5 blur-3xl group-hover:bg-orange-500/10 transition-colors"></div>
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Total Egress Volume</div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-black text-white">{stats.totalVolume}</span>
                  <span className="text-xs font-bold text-slate-600 uppercase">GB</span>
                </div>
              </div>
              
              <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
                <div className="absolute -top-4 -right-4 w-24 h-24 bg-cyan-500/5 blur-3xl group-hover:bg-cyan-500/10 transition-colors"></div>
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Average Latency</div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-black text-white">{stats.avgLatency}</span>
                  <span className="text-xs font-bold text-slate-600 uppercase">ms</span>
                </div>
              </div>

              <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
                <div className="absolute -top-4 -right-4 w-24 h-24 bg-emerald-500/5 blur-3xl group-hover:bg-emerald-500/10 transition-colors"></div>
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Sync Success Rate</div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-black text-white">{stats.successRate}</span>
                  <span className="text-xs font-bold text-slate-600 uppercase">%</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div className="space-y-6">
                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] px-2">Egress Velocity</h3>
                <div className="bg-slate-900/40 border border-slate-800 rounded-[3rem] p-10 h-64 flex items-end gap-2 relative overflow-hidden">
                   {chartPoints.map((p, i) => (
                     <div key={i} className="flex-1 bg-orange-600/30 hover:bg-orange-500 transition-all rounded-t-lg group relative" style={{ height: `${(p.egressVolume / 5000) * 100}%` }}></div>
                   ))}
                   <div className="absolute bottom-10 left-10 right-10 h-px bg-white/5"></div>
                </div>
              </div>

              <div className="space-y-6">
                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] px-2">Top Namespaces</h3>
                <div className="space-y-4">
                   {['MEDIA_SYSTEM', 'CORE_INFRA', 'USER_CONTENT', 'IDENTITY_SYSTEM'].map((ns, i) => (
                     <div key={ns} className="bg-slate-900/40 border border-slate-800 p-6 rounded-[2rem] flex items-center justify-between group hover:border-orange-500/30 transition-all">
                        <div className="flex items-center gap-6">
                           <span className="text-[10px] font-black text-slate-700">0{i+1}</span>
                           <span className="text-xs font-black text-white uppercase tracking-widest">{ns}</span>
                        </div>
                        <div className="flex items-center gap-4">
                           <div className="w-32 h-1 bg-slate-800 rounded-full overflow-hidden">
                              <div className="h-full bg-orange-600" style={{ width: `${80 - (i * 15)}%` }}></div>
                           </div>
                           <span className="text-[10px] font-mono text-slate-500">{80 - (i * 15)}%</span>
                        </div>
                     </div>
                   ))}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="bg-slate-900/40 border border-purple-500/20 p-10 rounded-[3rem] shadow-2xl">
                  <h3 className="text-xs font-black text-purple-400 uppercase tracking-[0.4em] mb-8">P(x<sub>t+1</sub> | x<sub>t</sub>) Continuity</h3>
                  <div className="h-64 flex items-center justify-center relative">
                     <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(168,85,247,0.1)_0%,_transparent_70%)]"></div>
                     <div className="text-center space-y-4">
                        <div className="text-5xl font-black text-white tracking-tighter aberration">0.982</div>
                        <div className="text-[10px] font-black text-purple-500 uppercase tracking-widest">Stability Index</div>
                     </div>
                  </div>
               </div>
               <div className="bg-slate-900/40 border border-slate-800 p-10 rounded-[3rem] flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.4em] mb-4">Entropy Gradient</h3>
                    <p className="text-[11px] text-slate-500 leading-relaxed uppercase tracking-widest">Architectural state transitions are currently following a deterministic sequence. System risk is minimal.</p>
                  </div>
                  <div className="pt-10 border-t border-slate-800 mt-10">
                    <div className="flex justify-between items-center mb-2">
                       <span className="text-[10px] font-black text-slate-600 uppercase">Current State Variance</span>
                       <span className="text-[10px] font-mono text-emerald-500">±0.004</span>
                    </div>
                    <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                       <div className="h-full bg-purple-600 w-1/4 animate-pulse"></div>
                    </div>
                  </div>
               </div>
            </div>
            
            <div className="bg-slate-950/50 border border-slate-800 p-10 rounded-[3rem]">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-8">Next-State Probability Distribution</h3>
              <div className="space-y-6">
                 {['MEDIA_SYSTEM → LOCAL_DEV', 'AUTH_SYSTEM → SECURITY_AUDIT', 'CORE_INFRA → SIMULATION_MAP'].map(trans => (
                   <div key={trans} className="flex items-center justify-between group">
                      <span className="text-xs font-black text-slate-300 uppercase tracking-widest group-hover:text-purple-400 transition-colors">{trans}</span>
                      <div className="flex items-center gap-6">
                        <span className="text-[10px] font-mono text-purple-500 font-black">{(Math.random() * 100).toFixed(1)}%</span>
                        <div className="w-48 h-1 bg-slate-900 rounded-full overflow-hidden">
                          <div className="h-full bg-purple-600 transition-all duration-1000" style={{ width: `${Math.random() * 100}%` }}></div>
                        </div>
                      </div>
                   </div>
                 ))}
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-center pt-8">
           <button className="flex items-center gap-3 px-8 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] font-black uppercase tracking-widest text-slate-300 rounded-2xl transition-all shadow-xl">
             <i className="fa-solid fa-file-export text-orange-500"></i>
             Export Architectural Report (.PDF)
           </button>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsView;
