
import React, { useMemo, useState, useRef } from 'react';
import { FirebaseNode, FirebaseNodeType, TransitionProbability } from '../types';

interface SystemMapProps {
  nodes: FirebaseNode[];
  onNodeClick: (namespace: string) => void;
  isSimulation: boolean;
  substrateMode?: boolean;
  aetherMode?: boolean;
}

const SystemMap: React.FC<SystemMapProps> = ({ nodes, onNodeClick, isSimulation, substrateMode, aetherMode }) => {
  const [hovered, setHovered] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  const namespaces = useMemo(() => {
    const map: Record<string, { count: number; score: number; type: string; status: string; isGhost: boolean; isCelestial: boolean; nodeType?: FirebaseNodeType; isLocked?: boolean }> = {};
    const flatten = (items: FirebaseNode[]) => {
      items.forEach(n => {
        const org = n.organizerWord || 'SYSTEM_CORE';
        if (!map[org]) {
          map[org] = { 
            count: 0, 
            score: Math.floor(Math.random() * 5) + 95, 
            type: org.includes('SYSTEM') ? 'Orchestrator' : (org === 'VOID' ? 'NULL' : (org === 'AETHER' ? 'Celestial' : 'Data Hub')),
            status: org === 'VOID' ? 'NULL' : (org === 'AETHER' ? 'Celestial' : 'Operational'),
            isGhost: n.isGhost || false,
            isCelestial: n.isCelestial || false,
            nodeType: n.type,
            isLocked: n.isLocked || false
          };
        }
        if (n.type !== 'FOLDER' && n.type !== 'COLLECTION') map[org].count++;
        if (n.children) flatten(n.children);
      });
    };
    flatten(nodes);
    return Object.entries(map);
  }, [nodes]);

  const transitions = useMemo<TransitionProbability[]>(() => {
    if (!hovered) return [];
    const keys = namespaces.map(([k]) => k);
    return keys
      .filter(k => k !== hovered)
      .map(k => ({
        source: hovered,
        target: k,
        probability: aetherMode ? 1.0 : Math.random() 
      }))
      .sort((a, b) => b.probability - a.probability)
      .slice(0, aetherMode ? 4 : (substrateMode ? 4 : 2));
  }, [hovered, namespaces, substrateMode, aetherMode]);

  return (
    <div className={`h-full w-full relative overflow-hidden flex items-center justify-center transition-colors duration-1000 ${aetherMode ? 'bg-[#030712]' : (isSimulation ? 'bg-slate-950' : 'bg-zinc-950')} ${substrateMode ? 'bg-[#0a001a]' : ''}`}>
      <div className={`absolute inset-0 opacity-10 pointer-events-none`} 
           style={{ backgroundImage: `linear-gradient(${aetherMode ? '#1e40af' : (substrateMode ? '#3b0764' : (isSimulation ? '#1e293b' : '#064e3b'))} 1px, transparent 1px), linear-gradient(90deg, ${aetherMode ? '#1e40af' : (substrateMode ? '#3b0764' : (isSimulation ? '#1e293b' : '#064e3b'))} 1px, transparent 1px)`, backgroundSize: '50px 50px' }}></div>

      <div className="absolute top-10 right-10 z-50 flex flex-col gap-2">
        <button onClick={() => setZoom(z => Math.min(2, z + 0.1))} className="w-10 h-10 bg-slate-900 border border-slate-800 rounded-xl text-slate-400 hover:text-white transition-all"><i className="fa-solid fa-plus"></i></button>
        <button onClick={() => setZoom(z => Math.max(0.5, z - 0.1))} className="w-10 h-10 bg-slate-900 border border-slate-800 rounded-xl text-slate-400 hover:text-white transition-all"><i className="fa-solid fa-minus"></i></button>
      </div>

      <div 
        className="flex flex-wrap gap-16 items-center justify-center transition-transform duration-700 ease-out p-40"
        style={{ transform: `scale(${zoom})` }}
      >
        {namespaces.map(([name, data]) => {
          const isOctagon = data.nodeType === FirebaseNodeType.OCTAGON;
          return (
            <div 
              key={name}
              onMouseEnter={() => setHovered(name)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => !data.isLocked && onNodeClick(name)}
              className="group relative cursor-pointer"
            >
              {transitions.map((t, idx) => (
                t.target === name && (
                  <div key={idx} className="absolute inset-0 z-0">
                    <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-px bg-gradient-to-r from-transparent via-${aetherMode ? 'cyan' : (substrateMode ? 'fuchsia' : (isSimulation ? 'purple' : 'emerald'))}-500/40 to-transparent rotate-[30deg] animate-[pulse_2s_infinite]`}></div>
                  </div>
                )
              ))}

              <div className={`
                w-56 h-56 transition-all duration-700 relative z-10 flex flex-col items-center justify-center p-8 text-center
                ${isOctagon ? 'bg-cyan-950/20 border-cyan-400 shadow-[0_0_80px_rgba(34,211,238,0.4)]' : 
                  (data.isCelestial ? 'rounded-[3rem] bg-cyan-900/10 border-cyan-400/40 shadow-[0_0_50px_rgba(34,211,238,0.3)]' : 
                  (data.isGhost ? 'rounded-[3rem] bg-purple-950/20 border-purple-500/40 shadow-[0_0_50px_rgba(168,85,247,0.2)]' : 
                  (isSimulation ? 'rounded-[3rem] bg-slate-900/40 border-orange-500/20' : 'rounded-[3rem] bg-zinc-900/60 border-emerald-500/20')))}
                ${hovered === name ? `scale-110 -translate-y-4 ${aetherMode ? 'border-cyan-400 shadow-cyan-400/50' : (substrateMode ? 'border-fuchsia-500 shadow-fuchsia-500/40' : (isSimulation ? 'border-orange-500/60 shadow-orange-500/40' : 'border-emerald-500/60 shadow-emerald-500/40'))}` : ''}
              `}
              style={isOctagon ? { clipPath: 'polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)', border: '2px solid rgba(34,211,238,0.5)' } : {}}
              >
                <div className={`w-16 h-16 rounded-3xl mb-6 flex items-center justify-center bg-slate-950 border border-white/5 transition-all duration-700 ${hovered === name ? `shadow-[0_0_20px_rgba(${aetherMode ? '34,211,238' : (substrateMode ? '168,85,247' : (isSimulation ? '249,115,22' : '16,185,129'))},0.3)]` : ''}`}>
                   <i className={`fa-solid ${isOctagon ? 'fa-shapes' : (data.isCelestial ? 'fa-clover' : (data.isGhost ? 'fa-ghost' : (data.type === 'Orchestrator' ? 'fa-microchip' : 'fa-database')))} text-2xl ${isOctagon ? 'text-cyan-400 animate-pulse' : (data.isCelestial ? 'text-cyan-400' : (data.isGhost ? 'text-purple-400' : (data.score > 90 ? 'text-emerald-500' : 'text-orange-500')))}`}></i>
                </div>
                
                <h3 className={`text-[10px] font-black text-white uppercase tracking-[0.4em] mb-3 ${data.isGhost ? 'aberration' : ''}`}>{name}</h3>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-center gap-3">
                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">{isOctagon ? 'UPPER LIMIT' : `${data.count} Nodes`}</span>
                    {isOctagon ? (
                       <span className="text-[8px] font-black text-cyan-500 animate-pulse uppercase tracking-[0.2em]">BOUNDARY ACTIVE</span>
                    ) : (
                      (!data.isGhost && !data.isCelestial) && (
                        <>
                          <div className="w-1 h-1 rounded-full bg-slate-700"></div>
                          <span className={`text-[8px] font-black uppercase tracking-widest ${data.score > 95 ? 'text-emerald-500' : 'text-slate-500'}`}>{data.score}% Sync</span>
                        </>
                      )
                    )}
                  </div>
                </div>

                <div className={`absolute inset-2 transition-all duration-1000 ${isOctagon ? 'opacity-10 animate-pulse border-cyan-500 border-2' : (hovered === name ? `opacity-40 animate-[spin_12s_linear_infinite] border-${aetherMode ? 'cyan' : (isSimulation ? 'orange' : 'emerald')}-500` : 'opacity-0 border-transparent')}`} style={isOctagon ? { clipPath: 'polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)' } : {}}></div>
              </div>

              {hovered === name && (
                <div className={`absolute top-full mt-6 left-1/2 -translate-x-1/2 w-64 bg-slate-950 border border-${aetherMode ? 'cyan' : (substrateMode ? 'fuchsia' : (isSimulation ? 'orange' : 'emerald'))}-500/30 rounded-3xl p-6 shadow-4xl z-[100] animate-in zoom-in duration-300`}>
                  <div className="space-y-4 text-center">
                    <div className="flex justify-between items-center">
                      <span className="text-[8px] font-black text-slate-600 uppercase">State Continuity</span>
                      <span className={`text-[9px] font-black text-${aetherMode ? 'cyan' : (substrateMode ? 'fuchsia' : (isSimulation ? 'purple' : 'emerald'))}-500 uppercase tracking-widest`}>{isOctagon ? 'SYMBOLIC LIMIT' : (data.isCelestial ? 'CELESTIAL LINK' : (data.isGhost ? 'VOID LINK' : 'MARKOV LINK'))}</span>
                    </div>
                    <div className="h-px bg-white/5"></div>
                    <p className="text-[8px] text-slate-500 uppercase tracking-widest leading-relaxed">
                      {isOctagon ? 'This fragment defines the final constraint. It is unreachable by authority.' : (data.isCelestial ? 'This node exists in a high-domain throughput state.' : (data.isGhost ? 'This node exists within the NULL substrate.' : 'Deterministic sequence active.'))}
                    </p>
                    <button className={`w-full py-2 ${data.isLocked ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : (aetherMode ? 'bg-cyan-700' : (substrateMode ? 'bg-fuchsia-700' : (isSimulation ? 'bg-orange-600' : 'bg-emerald-700')))} text-white rounded-xl text-[8px] font-black uppercase tracking-widest hover:opacity-80 transition-all mt-2`}>
                      {isOctagon ? 'Authority Bound' : (data.isCelestial ? 'Egress Flow' : (data.isGhost ? 'Interrogate Void' : 'Access Substrate'))}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SystemMap;
