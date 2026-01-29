import React, { useState, useEffect, useRef } from 'react';
import { FirebaseNode, TimeCapsuleEntry } from '../types';

interface LabViewProps {
  activeAssets: FirebaseNode[];
  timeCapsule: TimeCapsuleEntry[];
  runtimeType: string;
  onRuntimeChange: (type: any) => void;
  isSimulation: boolean;
}

const LabView: React.FC<LabViewProps> = ({ activeAssets, timeCapsule, runtimeType, onRuntimeChange, isSimulation }) => {
  const [device, setDevice] = useState<'iphone' | 'ipad' | 'browser'>('iphone');
  const [testStatus, setTestStatus] = useState<'idle' | 'running' | 'success'>('idle');
  const [activeTab, setActiveTab] = useState<'sandbox' | 'capsule'>('sandbox');
  
  // Simulated Simulation Params
  const [simNetwork, setSimNetwork] = useState<'fast' | 'slow' | 'fail'>('fast');
  const [simAuth, setSimAuth] = useState<'authorized' | 'unauthorized'>('authorized');
  const [simLogs, setSimLogs] = useState<{ t: string, m: string, type: 'info' | 'error' }[]>([]);
  const logScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logScrollRef.current) logScrollRef.current.scrollTop = logScrollRef.current.scrollHeight;
  }, [simLogs]);

  const addSimLog = (m: string, type: 'info' | 'error' = 'info') => {
    setSimLogs(prev => [...prev, { t: new Date().toLocaleTimeString(), m, type }]);
  };

  const runTest = () => {
    setTestStatus('running');
    setSimLogs([]);
    addSimLog(`Initializing ${runtimeType} runtime sandbox...`);
    
    setTimeout(() => {
        if (simNetwork === 'fail') {
            addSimLog("Network bridge severed. Egress failed.", 'error');
            setTestStatus('idle');
            return;
        }
        if (simAuth === 'unauthorized') {
            addSimLog("IAM Validation failed: User not in Authorized Bridge group.", 'error');
            setTestStatus('idle');
            return;
        }
        
        addSimLog("Authentication handshake verified.");
        addSimLog(`Mounting ${activeAssets.length} bridged assets...`);
        setTestStatus('success');
    }, 1500);
  };

  return (
    <div className="h-full flex bg-[#020617] overflow-hidden">
      {/* Left Sidebar: Lab Controls */}
      <div className="w-96 border-r border-slate-800 p-8 flex flex-col gap-6 bg-slate-900/10 overflow-y-auto scrollbar-hide">
        <div>
          <h2 className="text-xl font-black text-white mb-2 uppercase tracking-tight">Architect Lab</h2>
          <p className="text-slate-500 text-[9px] leading-relaxed uppercase tracking-[0.2em]">Verify Sandbox Runtime Handshakes.</p>
        </div>

        <div className="bg-slate-950 p-1 rounded-xl flex ring-1 ring-white/5">
          <button 
            onClick={() => setActiveTab('sandbox')}
            className={`flex-1 py-1.5 text-[9px] font-black uppercase rounded-lg transition-all ${activeTab === 'sandbox' ? 'bg-slate-800 text-white' : 'text-slate-600'}`}
          >
            Sandbox
          </button>
          <button 
            onClick={() => setActiveTab('capsule')}
            className={`flex-1 py-1.5 text-[9px] font-black uppercase rounded-lg transition-all ${activeTab === 'capsule' ? 'bg-slate-800 text-white' : 'text-slate-600'}`}
          >
            Time Capsule
          </button>
        </div>

        {activeTab === 'sandbox' ? (
          <>
            <div className="space-y-4">
              <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-widest px-1">Runtime Profile</h4>
              <div className="grid grid-cols-2 gap-2">
                 {(['Web', 'Node', 'Functions', 'Mobile'] as const).map(r => (
                   <button 
                    key={r}
                    onClick={() => onRuntimeChange(r)}
                    className={`p-2.5 rounded-xl border text-[9px] font-black uppercase transition-all ${runtimeType === r ? 'bg-orange-600 border-orange-500 text-white shadow-lg shadow-orange-950/20' : 'bg-slate-900 border-slate-800 text-slate-500'}`}
                   >
                    {r}
                   </button>
                 ))}
              </div>
            </div>

            <div className="space-y-4">
               <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-widest px-1">Simulation Directives</h4>
               <div className="space-y-3">
                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                    <div className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-3">Network Tunnel</div>
                    <div className="grid grid-cols-3 gap-1">
                       {['fast', 'slow', 'fail'].map(n => (
                         <button key={n} onClick={() => setSimNetwork(n as any)} className={`py-1 text-[8px] font-black uppercase rounded border transition-all ${simNetwork === n ? 'border-orange-500 text-orange-500 bg-orange-500/10' : 'border-slate-800 text-slate-600'}`}>{n}</button>
                       ))}
                    </div>
                  </div>
                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                    <div className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-3">Auth Identity</div>
                    <div className="grid grid-cols-2 gap-1">
                       {['authorized', 'unauthorized'].map(a => (
                         <button key={a} onClick={() => setSimAuth(a as any)} className={`py-1 text-[8px] font-black uppercase rounded border transition-all ${simAuth === a ? 'border-emerald-500 text-emerald-500 bg-emerald-500/10' : 'border-slate-800 text-slate-600'}`}>{a}</button>
                       ))}
                    </div>
                  </div>
               </div>
            </div>

            <div className="flex-1 flex flex-col min-h-0 bg-black/40 rounded-2xl border border-slate-800 overflow-hidden">
                <div className="px-4 py-2 bg-slate-900/50 border-b border-slate-800 flex justify-between items-center">
                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Simulated Logs</span>
                    <button onClick={() => setSimLogs([])} className="text-[8px] text-slate-600 hover:text-white uppercase font-black">Clear</button>
                </div>
                <div ref={logScrollRef} className="flex-1 p-4 font-mono text-[9px] overflow-y-auto space-y-1">
                    {simLogs.length === 0 && <div className="text-slate-800 italic">No output in bridge channel...</div>}
                    {simLogs.map((l, i) => (
                        <div key={i} className={`flex gap-2 ${l.type === 'error' ? 'text-rose-500' : 'text-slate-400'}`}>
                            <span className="opacity-30">[{l.t}]</span>
                            <span>{l.m}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="mt-auto pt-4 space-y-4">
              <button 
                onClick={runTest}
                disabled={activeAssets.length === 0 || testStatus === 'running'}
                className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-30 text-white py-4 rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-purple-900/40 transition-all active:scale-95 flex items-center justify-center gap-3"
              >
                {testStatus === 'running' ? <i className="fa-solid fa-circle-notch animate-spin"></i> : <i className="fa-solid fa-bolt"></i>}
                {testStatus === 'running' ? 'Calibrating...' : 'Run Simulation'}
              </button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col gap-4 overflow-y-auto scrollbar-hide">
             <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-widest px-1">Stable Components (Time Capsule)</h4>
             <div className="space-y-4">
                {timeCapsule.length === 0 ? (
                  <div className="text-center py-20 opacity-30">
                    <i className="fa-solid fa-box-open text-3xl mb-4"></i>
                    <p className="text-[9px] font-black uppercase tracking-widest">Capsule Empty</p>
                  </div>
                ) : (
                  timeCapsule.map(entry => (
                    <div key={entry.id} className="bg-slate-900/60 border border-slate-800 p-5 rounded-3xl group hover:border-emerald-500/30 transition-all cursor-pointer">
                       <div className="flex items-center justify-between mb-3">
                         <span className="text-[10px] font-black text-emerald-400 truncate uppercase">{entry.nodeName}</span>
                         <div className="flex gap-1">
                            {entry.tags.map(t => <span key={t} className="text-[7px] bg-emerald-500/10 px-1.5 py-0.5 rounded text-emerald-500 uppercase font-black">{t}</span>)}
                         </div>
                       </div>
                       <pre className="text-[9px] text-slate-500 font-mono truncate bg-black/50 p-3 rounded-xl border border-white/5">
                          {entry.snippet}
                       </pre>
                    </div>
                  ))
                )}
             </div>
          </div>
        )}
      </div>

      {/* Right Content: The Simulation Frame */}
      <div className="flex-1 flex flex-col items-center justify-center p-12 bg-slate-950 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.05]"></div>
        
        <div className={`
          relative transition-all duration-1000 cubic-bezier(0.19, 1, 0.22, 1)
          ${device === 'iphone' ? 'w-[300px] h-[600px] rounded-[3.5rem] border-[12px]' : 
            device === 'ipad' ? 'w-[520px] h-[680px] rounded-[3rem] border-[14px]' : 
            'w-[90%] h-[75%] rounded-2xl border-t-[38px] border-x-[4px] border-b-[4px]'}
          border-slate-800 bg-slate-950 shadow-[0_0_150px_rgba(0,0,0,1)] ring-1 ring-white/5 overflow-hidden flex flex-col
        `}>
          <div className="flex-1 bg-[#030303] p-8 flex flex-col font-mono relative">
            <div className="flex items-center justify-between mb-10 pt-4">
              <h1 className="text-[9px] font-black text-slate-700 uppercase tracking-[0.5em] animate-pulse">
                {isSimulation ? '[SIM]' : '[LIVE]'} ARCHITECT-OS
              </h1>
              <div className="flex gap-3">
                <i className={`fa-solid fa-wifi text-[9px] ${simNetwork === 'fail' ? 'text-rose-500' : 'text-emerald-500'}`}></i>
                <i className={`fa-solid fa-user-lock text-[9px] ${simAuth === 'unauthorized' ? 'text-rose-500' : 'text-blue-500'}`}></i>
              </div>
            </div>

            {testStatus === 'idle' ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center opacity-40">
                <div className="w-24 h-24 rounded-[2rem] border-2 border-dashed border-slate-800 flex items-center justify-center mb-6">
                  <i className="fa-solid fa-microchip text-4xl text-slate-700"></i>
                </div>
                <h3 className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Protocol Neutral</h3>
                <p className="text-[9px] text-slate-800 mt-3 font-bold uppercase tracking-tight max-w-[180px]">Run sandbox to mount {runtimeType} handshake.</p>
              </div>
            ) : testStatus === 'running' ? (
              <div className="flex-1 flex flex-col justify-center gap-8">
                <div className="space-y-4">
                    <div className="h-1 w-full bg-slate-900 rounded-full overflow-hidden">
                        <div className="h-full bg-purple-600 animate-[loading_1.5s_infinite]"></div>
                    </div>
                    <p className="text-[10px] text-purple-400 font-black text-center uppercase tracking-widest animate-pulse">Calibrating Runtime...</p>
                </div>
              </div>
            ) : (
              <div className="flex-1 space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000">
                <div className="p-6 bg-emerald-500/5 border border-emerald-500/20 rounded-[2rem] shadow-2xl">
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-950/50">
                      <i className="fa-solid fa-check text-xl"></i>
                    </div>
                    <div>
                      <span className="text-[11px] font-black text-emerald-400 uppercase tracking-widest block">{runtimeType} Runtime Verified</span>
                      <span className="text-[8px] font-mono text-slate-600 uppercase tracking-tighter">Status: Active & Linked</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                   <h4 className="text-[9px] font-black text-slate-500 uppercase tracking-widest px-1 flex justify-between items-center">
                    Bridged Protocol Nodes
                    <span className="text-emerald-500 font-mono">X{activeAssets.length}</span>
                   </h4>
                   <div className="space-y-3 max-h-72 overflow-y-auto scrollbar-hide pb-10">
                     {activeAssets.map((a, i) => (
                       <div key={i} className="bg-slate-900/40 p-5 rounded-2xl border border-slate-800 flex items-center justify-between group hover:border-emerald-500/30 transition-all cursor-pointer">
                         <div className="flex items-center gap-4">
                           <div className={`w-10 h-10 rounded-xl bg-slate-950 flex items-center justify-center ${a.isCopyrighted ? 'text-emerald-500' : 'text-slate-700'}`}>
                             <i className={`fa-solid ${a.type === 'FILE' ? 'fa-file-code' : 'fa-database'} text-sm`}></i>
                           </div>
                           <div>
                              <p className="text-[11px] font-black text-slate-300 uppercase tracking-tight truncate w-32">{a.name}</p>
                              <p className="text-[8px] text-slate-600 font-mono mt-0.5">{a.organizerWord || 'GLOBAL'}</p>
                           </div>
                         </div>
                         <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                       </div>
                     ))}
                   </div>
                </div>
              </div>
            )}
            
            {/* Mock Nav buttons for Device */}
            {device !== 'browser' && (
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-4 opacity-20">
                    <div className="w-10 h-1 bg-slate-800 rounded-full"></div>
                </div>
            )}
          </div>
        </div>

        {/* Status Indicators */}
        <div className="mt-12 flex gap-12">
          <div className="flex items-center gap-4">
            <div className={`w-3 h-3 rounded-full transition-all duration-1000 ${testStatus === 'success' ? 'bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.8)]' : 'bg-slate-800'}`}></div>
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Runtime Verified</span>
          </div>
          <div className="flex items-center gap-4">
            <div className={`w-3 h-3 rounded-full transition-all duration-1000 ${timeCapsule.length > 0 ? 'bg-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.8)]' : 'bg-slate-800'}`}></div>
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Capsule Active</span>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes loading {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};

export default LabView;