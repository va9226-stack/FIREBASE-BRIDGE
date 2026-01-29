
import React, { useState, useMemo, useEffect } from 'react';
import { FirebaseNode, FirebaseNodeType } from '../types';
import { BridgeEngine } from '../services/bridgeEngine';

interface Realm {
  id: string;
  name: string;
  type: 'MERGE' | 'ORACLE';
  inputs: FirebaseNode[];
  intent: string;
}

const INITIAL_REALMS: Realm[] = [
  { id: 'MERGE_1', name: 'FORGE_ALPHA', type: 'MERGE', inputs: [], intent: 'Protocol Synthesis' },
  { id: 'MERGE_2', name: 'MERGE_BETA', type: 'MERGE', inputs: [], intent: 'Data Convergence' },
  { id: 'MERGE_3', name: 'SENTINEL_GAMMA', type: 'MERGE', inputs: [], intent: 'Security Validation' },
  { id: 'ORACLE', name: 'THE_ORACLE', type: 'ORACLE', inputs: [], intent: 'Verdict Generation' }
];

const PantheonView: React.FC<{ 
  onLog: (msg: string, level?: any) => void;
  storage: FirebaseNode[];
}> = ({ onLog, storage }) => {
  const bridgeEngine = BridgeEngine.getInstance();
  const [realms, setRealms] = useState<Realm[]>(INITIAL_REALMS);
  const [circuitArtifacts, setCircuitArtifacts] = useState<FirebaseNode[]>([]);
  const [activeRealm, setActiveRealm] = useState<string | null>(null);
  const [isForging, setIsForging] = useState(false);
  const [jaliActive, setJaliActive] = useState<string | null>(null);

  const handleForge = async (realmId: string) => {
    const realm = realms.find(r => r.id === realmId);
    if (!realm || realm.inputs.length === 0) return;

    setIsForging(true);
    onLog(`Initiating forge sequence for ${realm.name}...`, 'INFO');
    
    try {
      const artifact = await bridgeEngine.forgeOmega(realmId, realm.intent, realm.inputs);
      setRealms(prev => prev.map(r => r.id === realmId ? { ...r, inputs: [artifact] } : r));
      onLog(`Ω Artifact Forged: ${artifact.id}`, 'SUCCESS');
    } catch (err) {
      onLog(`Forge failure in ${realmId}`, 'CRITICAL');
    } finally {
      setIsForging(false);
    }
  };

  const handleCarry = async (realmId: string, targetId: string) => {
    const realm = realms.find(r => r.id === realmId);
    if (!realm || realm.inputs.length === 0) return;

    const artifact = realm.inputs[0];
    setJaliActive(realmId);
    onLog(`Jali Conjaline Active: Carrying ${artifact.id} to ${targetId}`, 'AETHER');

    setTimeout(() => {
      if (targetId === 'CIRCUIT') {
        setCircuitArtifacts(prev => [...prev, artifact]);
      } else {
        setRealms(prev => prev.map(r => r.id === targetId ? { ...r, inputs: [...r.inputs, artifact] } : r));
      }
      setRealms(prev => prev.map(r => r.id === realmId ? { ...r, inputs: r.inputs.slice(1) } : r));
      setJaliActive(null);
      onLog(`Ω Artifact Delivered to ${targetId}`, 'SUCCESS');
    }, 800);
  };

  const addInputToRealm = (realmId: string, node: FirebaseNode) => {
    setRealms(prev => prev.map(r => r.id === realmId ? { ...r, inputs: [...r.inputs, node] } : r));
  };

  return (
    <div className="h-full w-full bg-[#020617] overflow-hidden flex font-mono">
      {/* Left: Input Well (Library of Sources) */}
      <div className="w-80 border-r border-white/5 bg-black/40 p-6 flex flex-col gap-6 overflow-y-auto scrollbar-hide">
        <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Source Library</h3>
        <div className="space-y-3">
          {storage.map(node => (
            <div 
              key={node.id} 
              className="p-4 bg-slate-900/40 border border-white/5 rounded-2xl group hover:border-amber-500/30 transition-all cursor-pointer"
              onClick={() => activeRealm && addInputToRealm(activeRealm, node)}
            >
              <div className="flex items-center justify-between mb-2">
                <i className="fa-solid fa-file-code text-slate-600 text-[10px]"></i>
                <span className="text-[7px] font-black text-slate-700 uppercase">{node.organizerWord}</span>
              </div>
              <p className="text-[10px] font-black text-slate-300 truncate">{node.name}</p>
              <div className="mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="text-[8px] text-amber-500 font-black uppercase">Click to Inject →</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Middle: Pantheon Grid */}
      <div className="flex-1 relative flex flex-col p-12 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(245,158,11,0.03)_0%,_transparent_70%)]"></div>
        
        {/* The Circuit Hub (Top) */}
        <div className="flex justify-center mb-16 relative z-10">
          <div className="w-[500px] bg-slate-900/60 border border-white/10 rounded-[4rem] p-10 backdrop-blur-3xl shadow-[0_0_80px_rgba(0,0,0,0.8)] flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 rounded-[2rem] bg-amber-600/20 border border-amber-500/40 flex items-center justify-center text-amber-500 text-2xl shadow-inner animate-pulse">
                <i className="fa-solid fa-crown"></i>
              </div>
              <div>
                <h2 className="text-xl font-black text-white uppercase tracking-tighter">PANTHEON CIRCUIT</h2>
                <p className="text-[9px] text-amber-500/60 font-black uppercase tracking-[0.3em] mt-1">Registry of Bound Ω Artifacts</p>
              </div>
            </div>
            <div className="flex -space-x-4">
              {circuitArtifacts.slice(-4).map(a => (
                <div key={a.id} className="w-12 h-12 rounded-full bg-slate-950 border-2 border-amber-500/30 flex items-center justify-center text-amber-400 text-xs shadow-xl" title={a.name}>Ω</div>
              ))}
              {circuitArtifacts.length > 4 && <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-white/10 flex items-center justify-center text-[10px] text-slate-400">+{circuitArtifacts.length - 4}</div>}
            </div>
          </div>
        </div>

        {/* Realms Grid */}
        <div className="flex-1 grid grid-cols-2 gap-12 max-w-5xl mx-auto w-full relative z-10">
          {realms.map(realm => {
            const isActive = activeRealm === realm.id;
            const hasInputs = realm.inputs.length > 0;
            const isJali = jaliActive === realm.id;
            const isOracle = realm.type === 'ORACLE';

            return (
              <div 
                key={realm.id}
                onClick={() => setActiveRealm(realm.id)}
                className={`
                  relative p-10 rounded-[3.5rem] border-2 transition-all duration-500 cursor-pointer flex flex-col gap-6
                  ${isActive ? 'bg-slate-900/60 border-amber-500 shadow-[0_0_60px_rgba(245,158,11,0.2)]' : 'bg-slate-950/40 border-white/5 hover:border-white/20'}
                  ${isJali ? 'jali-pulse border-amber-400' : ''}
                `}
                style={{ clipPath: isOracle ? 'polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)' : 'none' }}
              >
                <div className="flex justify-between items-start">
                   <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl transition-all duration-500 ${isOracle ? 'bg-cyan-600/20 text-cyan-400' : 'bg-slate-800 text-slate-500'}`}>
                      <i className={`fa-solid ${isOracle ? 'fa-eye' : 'fa-microchip'}`}></i>
                   </div>
                   <div className="text-right">
                      <span className={`text-[8px] font-black uppercase tracking-widest ${isOracle ? 'text-cyan-500' : 'text-slate-600'}`}>{realm.type} REALM</span>
                      <h4 className="text-sm font-black text-white uppercase mt-1">{realm.name}</h4>
                   </div>
                </div>

                <div className="flex-1 min-h-[100px] bg-black/40 rounded-3xl border border-white/5 p-6 overflow-y-auto scrollbar-hide">
                  {realm.inputs.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center opacity-20">
                      <i className="fa-solid fa-cube text-xl mb-3"></i>
                      <p className="text-[8px] font-black uppercase">Input Bay Empty</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                       {realm.inputs.map(input => (
                         <div key={input.id} className={`flex items-center justify-between p-3 rounded-xl border ${input.type === FirebaseNodeType.OMEGA_ARTIFACT ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' : 'bg-slate-800/40 border-white/5 text-slate-400'}`}>
                            <span className="text-[10px] font-black uppercase truncate w-32">{input.name}</span>
                            <span className="text-[8px] font-black px-1.5 py-0.5 rounded bg-black/40">{input.type.slice(0, 5)}</span>
                         </div>
                       ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-4">
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleForge(realm.id); }}
                    disabled={!hasInputs || isForging}
                    className="flex-1 py-4 bg-slate-800 hover:bg-amber-600 text-slate-400 hover:text-white rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all disabled:opacity-30"
                  >
                    {isForging && activeRealm === realm.id ? <i className="fa-solid fa-circle-notch animate-spin mr-2"></i> : 'Initiate Forge'}
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleCarry(realm.id, isOracle ? 'CIRCUIT' : 'ORACLE'); }}
                    disabled={!hasInputs || isForging}
                    className="flex-1 py-4 bg-slate-800 hover:bg-cyan-600 text-slate-400 hover:text-white rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all disabled:opacity-30"
                  >
                    Carry Output →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes jaliPulse {
          0% { box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.4); }
          70% { box-shadow: 0 0 0 30px rgba(245, 158, 11, 0); }
          100% { box-shadow: 0 0 0 0 rgba(245, 158, 11, 0); }
        }
        .jali-pulse {
          animation: jaliPulse 1s infinite;
        }
      `}</style>
    </div>
  );
};

export default PantheonView;
