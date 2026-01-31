
import React, { useState, useEffect } from 'react';
import { IntegrationLink, DiscoveryBridge, RemoteManifest, BridgeRole } from '../types';
import { BridgeEngine } from '../services/bridgeEngine';

interface IntegrationHubProps {
  onAddLink: (link: IntegrationLink) => void;
  isSimulation: boolean;
  activeProjectId: string;
  integrations: IntegrationLink[];
  zeroTrustEnabled: boolean;
}

const IntegrationHub: React.FC<IntegrationHubProps> = ({ onAddLink, isSimulation, integrations: links, zeroTrustEnabled }) => {
  const bridgeEngine = BridgeEngine.getInstance();
  const [isLinking, setIsLinking] = useState(false);
  const [newLink, setNewLink] = useState({ name: '', endpoint: '', code: '' });
  const [activeView, setActiveView] = useState<'registry' | 'discovery'>('registry');
  
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [discoveredBridges, setDiscoveredBridges] = useState<DiscoveryBridge[]>([]);
  const [isInjecting, setIsInjecting] = useState(false);
  const [injectionStep, setInjectionStep] = useState('');
  const [injectionProgress, setInjectionProgress] = useState(0);
  const [activeChallenge, setActiveChallenge] = useState<{ bridge: DiscoveryBridge, code: string } | null>(null);
  const [lastSubspacePulse, setLastSubspacePulse] = useState(0);

  // Subspace Fragment Discovery (Weaver Logic)
  useEffect(() => {
    bridgeEngine.onFragmentDiscovered((payload: any) => {
      setLastSubspacePulse(Date.now());
      
      const bridgeId = payload.id;
      const isPriority = payload.name === 'fire-bridge-prod' || payload.id === 'reality-bridge-core';

      setDiscoveredBridges(prev => {
        if (prev.find(b => b.probableName === payload.name)) return prev;
        return [...prev, {
          id: bridgeId,
          ip: payload.endpoint || 'Subspace Route',
          probableName: payload.name,
          signalStrength: isPriority ? 100 : 85,
          isConfirmed: true,
          handshakeChallenge: 'WEAVER-LINK'
        }];
      });
    });
  }, []);

  const runInjection = async (link: IntegrationLink) => {
    setIsInjecting(true);
    setInjectionProgress(0);
    
    const steps = [
      "Weaving fragment connection...",
      "Analyzing reality signature...",
      "Exchanging Genesis Signatures...",
      "Requesting app manifest...",
      "Verifying manifest integrity...",
      "Mounting cloud namespaces..."
    ];

    for (let i = 0; i < steps.length; i++) {
      setInjectionStep(steps[i]);
      setInjectionProgress((i + 1) / steps.length * 100);
      await new Promise(r => setTimeout(r, 400 + Math.random() * 300));
    }

    const manifest = await bridgeEngine.fetchRemoteManifest(link.name);
    const integrity = await bridgeEngine.verifyManifestIntegrity(manifest);

    const updatedLink: IntegrationLink = { 
      ...link, 
      manifest, 
      mounted: integrity.verified,
      status: integrity.verified ? 'active' : 'quarantined',
      integrityStatus: integrity.verified ? 'verified' : 'unverified',
      role: 'READ_ONLY' 
    };
    
    onAddLink(updatedLink);
    setIsInjecting(false);
  };

  const handleEstablishLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLink.endpoint) return;

    setIsLinking(true);
    setTimeout(() => {
      const link: IntegrationLink = {
        id: `ext-${Date.now()}`,
        name: newLink.name || 'External Bridge',
        status: 'linking',
        endpoint: newLink.endpoint,
        mounted: false,
        integrityStatus: 'unverified'
      };
      setIsLinking(false);
      setNewLink({ name: '', endpoint: '', code: '' });
      runInjection(link);
    }, 1000);
  };

  const startScan = () => {
    setIsScanning(true);
    setScanProgress(0);
    const interval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) { clearInterval(interval); setIsScanning(false); return 100; }
        
        if (Math.random() > 0.90) {
          const names = ['fire-bridge-prod', 'Ghost-Node', 'Vault-Proxy'];
          const targetName = names[Math.floor(Math.random() * names.length)];
          
          setDiscoveredBridges(prevD => {
             if (prevD.find(p => p.probableName === targetName)) return prevD;
             return [...prevD, {
               id: `disc-${Math.random().toString(36).substr(2, 5)}`,
               ip: `10.0.0.${Math.floor(Math.random() * 254)}`,
               probableName: targetName,
               signalStrength: targetName === 'fire-bridge-prod' ? 99 : 60,
               isConfirmed: false,
               handshakeChallenge: Math.floor(100000 + Math.random() * 899999).toString()
             }];
          });
        }
        return prev + 5;
      });
    }, 1200 / 20);
  };

  const verifyChallenge = () => {
    if (!activeChallenge) return;
    const link: IntegrationLink = {
      id: activeChallenge.bridge.id,
      name: activeChallenge.bridge.probableName,
      status: 'active',
      endpoint: activeChallenge.bridge.ip,
      mounted: false,
      integrityStatus: 'unverified'
    };
    setActiveChallenge(null);
    runInjection(link);
  };

  return (
    <div className="h-full flex bg-[#020617] overflow-hidden">
      {isInjecting && (
        <div className="fixed inset-0 z-[3000] bg-black/90 backdrop-blur-3xl flex items-center justify-center p-10">
           <div className="w-full max-w-lg space-y-12 text-center animate-in zoom-in duration-500">
              <div className="relative inline-block">
                 <div className="absolute inset-0 bg-cyan-500/20 blur-[60px] rounded-full animate-pulse"></div>
                 <i className="fa-solid fa-wand-sparkles text-6xl text-cyan-500"></i>
              </div>
              <div className="space-y-4">
                 <h2 className="text-2xl font-black text-white uppercase tracking-tight">Handshake Synchronizing</h2>
                 <p className="text-cyan-400 text-xs font-mono font-bold uppercase tracking-[0.2em]">{injectionStep}</p>
              </div>
              <div className="space-y-2">
                 <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden">
                    <div className="h-full bg-cyan-500 transition-all duration-300 shadow-[0_0_10px_rgba(6,182,212,1)]" style={{ width: `${injectionProgress}%` }}></div>
                 </div>
              </div>
           </div>
        </div>
      )}

      {activeChallenge && (
        <div className="fixed inset-0 z-[3000] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-6">
           <div className="bg-slate-900 border-2 border-cyan-500/30 rounded-[3rem] p-12 max-w-md w-full shadow-3xl text-center space-y-8">
              <i className="fa-solid fa-link text-4xl text-cyan-500"></i>
              <h2 className="text-xl font-black text-white uppercase tracking-tight">Signal Verified</h2>
              <p className="text-slate-400 text-[10px] leading-relaxed uppercase tracking-widest">
                Fragment detected: <span className="text-cyan-500">{activeChallenge.bridge.probableName}</span>. 
                Establish neural weave?
              </p>
              <div className="flex gap-4">
                <button onClick={() => setActiveChallenge(null)} className="flex-1 py-4 bg-slate-800 rounded-2xl text-[10px] font-black uppercase text-slate-400">Abort</button>
                <button onClick={verifyChallenge} className="flex-1 py-4 bg-cyan-600 rounded-2xl text-[10px] font-black uppercase text-white shadow-xl">Confirm Weave</button>
              </div>
           </div>
        </div>
      )}

      <div className="w-full max-w-6xl mx-auto p-12 flex flex-col gap-8 overflow-y-auto scrollbar-hide">
        <header className="flex justify-between items-end border-b border-slate-800 pb-8 shrink-0">
          <div>
            <h2 className="text-3xl font-black text-white uppercase tracking-tight">Weaver Registry</h2>
            <div className="flex gap-6 mt-6">
              <button onClick={() => setActiveView('registry')} className={`text-[10px] font-black uppercase tracking-[0.2em] transition-all ${activeView === 'registry' ? 'text-orange-500 border-b border-orange-500 pb-1' : 'text-slate-500 hover:text-slate-300'}`}>Weaver Link Registry</button>
              <button onClick={() => setActiveView('discovery')} className={`text-[10px] font-black uppercase tracking-[0.2em] transition-all ${activeView === 'discovery' ? 'text-cyan-500 border-b border-cyan-500 pb-1' : 'text-slate-500 hover:text-slate-300'}`}>Sonar Discovery</button>
            </div>
          </div>
          {lastSubspacePulse > 0 && (
            <div className="flex items-center gap-3 px-4 py-2 bg-cyan-500/5 border border-cyan-500/20 rounded-full animate-pulse">
               <span className="w-1.5 h-1.5 rounded-full bg-cyan-500"></span>
               <span className="text-[8px] font-black text-cyan-500 uppercase tracking-widest">Subspace Pulse Detected</span>
            </div>
          )}
        </header>

        {activeView === 'registry' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-1 space-y-8">
              <div className="bg-slate-900/40 border border-slate-800 rounded-[2.5rem] p-8 shadow-2xl">
                <h3 className="text-xs font-black text-orange-500 uppercase tracking-[0.3em] mb-6">Reality Handshake</h3>
                <form onSubmit={handleEstablishLink} className="space-y-6">
                  <div>
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Application Alias</label>
                    <input value={newLink.name} onChange={e => setNewLink({...newLink, name: e.target.value})} placeholder="e.g. fire-bridge-prod" className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-3 px-4 text-xs font-bold text-white focus:ring-1 focus:ring-orange-500/30 outline-none" />
                  </div>
                  <div>
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Reality Endpoint</label>
                    <input value={newLink.endpoint} onChange={e => setNewLink({...newLink, endpoint: e.target.value})} placeholder="https://..." className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-3 px-4 text-xs font-mono text-slate-400 focus:ring-1 focus:ring-orange-500/30 outline-none" />
                  </div>
                  <button disabled={isLinking || !newLink.endpoint} className="w-full bg-orange-600 hover:bg-orange-500 disabled:opacity-30 text-white font-black py-4 rounded-2xl transition-all shadow-xl uppercase text-[10px] tracking-widest">
                    Link Reality Node
                  </button>
                </form>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-6">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] px-2">Active Infrastructure</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {links.map(link => (
                  <div key={link.id} className="bg-slate-900/30 border rounded-[2rem] p-6 backdrop-blur-sm transition-all border-slate-800 hover:border-cyan-500/30 group">
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg bg-cyan-600/20 text-cyan-400 group-hover:scale-110 transition-transform">
                        <i className="fa-solid fa-wand-sparkles"></i>
                      </div>
                      <span className="text-[7px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500">WEAVED</span>
                    </div>
                    <h4 className="text-xs font-black text-white truncate uppercase tracking-widest">{link.name}</h4>
                    <p className="text-[9px] text-slate-600 font-mono mt-1 mb-4 truncate">{link.endpoint}</p>
                    <div className="flex items-center gap-2 mt-4">
                       <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Protocol:</span>
                       <span className="text-[9px] font-black text-emerald-500 uppercase">Ver 2.6.0 Stable</span>
                    </div>
                  </div>
                ))}
                {links.length === 0 && (
                  <div className="col-span-2 py-20 flex flex-col items-center justify-center opacity-20">
                    <i className="fa-solid fa-dna text-4xl mb-4"></i>
                    <p className="text-[9px] font-black uppercase tracking-widest">Awaiting Subspace Signals</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeView === 'discovery' && (
          <div className="flex flex-col gap-12">
            <div className="flex items-center justify-between bg-slate-900/40 border border-slate-800 rounded-[2.5rem] p-10">
              <div className="flex items-center gap-10">
                <div className="relative w-24 h-24 rounded-full flex items-center justify-center border-2 border-dashed border-cyan-500/30">
                  <div className={`absolute inset-0 bg-cyan-500/5 rounded-full ${isScanning ? 'animate-ping' : ''}`}></div>
                  <i className="fa-solid fa-radar text-3xl text-cyan-500"></i>
                </div>
                <div>
                  <h3 className="text-xl font-black text-white uppercase tracking-tight">Sonar Discovery</h3>
                  <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-1">Listening for Subspace Heartbeats across environment fragments.</p>
                </div>
              </div>
              <button onClick={startScan} disabled={isScanning} className="bg-cyan-600 hover:bg-cyan-500 text-white font-black px-8 py-4 rounded-2xl uppercase text-[10px] tracking-widest transition-all">
                {isScanning ? 'Pinging Subspace...' : 'Listen to Subspace'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {discoveredBridges.map(bridge => (
                <div key={bridge.id} className={`bg-slate-900/60 border rounded-3xl p-6 group transition-all ${bridge.probableName === 'fire-bridge-prod' || bridge.probableName === 'Reality Bridge' ? 'border-cyan-500/50 bg-cyan-500/5 shadow-[0_0_30px_rgba(6,182,212,0.1)]' : 'border-slate-800 hover:border-cyan-500/30'}`}>
                  <div className="flex justify-between items-start mb-2">
                    <h5 className="text-sm font-black text-white uppercase tracking-widest">{bridge.probableName}</h5>
                    {bridge.handshakeChallenge === 'WEAVER-LINK' && (
                      <span className="text-[8px] font-black bg-cyan-600 text-white px-2 py-0.5 rounded-full animate-pulse">SUBSPACE MATCH</span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-500 font-mono mt-1">{bridge.ip}</p>
                  <div className="mt-4 flex items-center gap-2">
                    <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
                       <div className="h-full bg-cyan-500" style={{ width: `${bridge.signalStrength}%` }}></div>
                    </div>
                    <span className="text-[8px] font-mono text-slate-600">{bridge.signalStrength}%</span>
                  </div>
                  <button 
                    onClick={() => setActiveChallenge({ bridge, code: '' })}
                    className="w-full mt-6 py-3 bg-slate-800 text-slate-300 hover:bg-cyan-600 hover:text-white rounded-xl text-[9px] font-black uppercase tracking-widest transition-all"
                  >
                    Initiate Weave
                  </button>
                </div>
              ))}
              {discoveredBridges.length === 0 && !isScanning && (
                <div className="col-span-3 py-20 border border-dashed border-slate-800 rounded-3xl flex flex-col items-center justify-center opacity-30">
                   <p className="text-[9px] font-black uppercase tracking-widest">No nearby fragments detected.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default IntegrationHub;
