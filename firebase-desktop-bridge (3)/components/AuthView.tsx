
import React, { useState, useEffect, useRef } from 'react';
import { BridgeEngine } from '../services/bridgeEngine';
import { DiscoveryBridge } from '../types';

interface Project {
  id: string;
  name: string;
  status: 'active' | 'archived';
  type: 'production' | 'staging' | 'phantom';
}

const MOCK_PROJECTS: Project[] = [
  { id: 'fire-bridge-prod', name: 'Bridge Production', status: 'active', type: 'production' },
  { id: 'nexus-cloud-lab', name: 'Nexus Cloud Lab', status: 'active', type: 'staging' }
];

interface AuthViewProps {
  onLogin: (bridgeName: string, manifest: any, isLab?: boolean, apiKey?: string) => void;
}

const AuthView: React.FC<AuthViewProps> = ({ onLogin }) => {
  const bridgeEngine = BridgeEngine.getInstance();
  const [step, setStep] = useState<'PORTAL' | 'HANDSHAKE'>('PORTAL');
  const [discoveredFragments, setDiscoveredFragments] = useState<DiscoveryBridge[]>([]);
  const [selectedFragment, setSelectedFragment] = useState<DiscoveryBridge | Project | null>(null);
  const [apiKey, setApiKey] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isScanning, setIsScanning] = useState(true);
  const [scanPulse, setScanPulse] = useState(0);

  useEffect(() => {
    const pulseInterval = setInterval(() => {
      setScanPulse(p => (p + 1) % 100);
    }, 50);

    const handleDiscovery = (payload: any) => {
      setDiscoveredFragments(prev => {
        if (prev.find(b => b.id === payload.id)) return prev;
        return [...prev, {
          id: payload.id,
          ip: payload.endpoint || 'Internal Subspace',
          probableName: payload.name,
          signalStrength: payload.name === 'Cyber Peek-A-Boo' ? 75 : 100,
          isConfirmed: true,
          handshakeChallenge: 'WEAVER-LINK'
        }];
      });
    };

    bridgeEngine.onFragmentDiscovered(handleDiscovery);
    const stopScanning = setTimeout(() => setIsScanning(false), 4000);

    return () => {
      clearInterval(pulseInterval);
      clearTimeout(stopScanning);
    };
  }, []);

  const handleSelect = (f: DiscoveryBridge | Project) => {
    setSelectedFragment(f);
    setStep('HANDSHAKE');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFragment || !apiKey) return;

    setIsVerifying(true);
    const name = 'probableName' in selectedFragment ? selectedFragment.probableName : selectedFragment.name;
    const isLab = ('type' in selectedFragment && selectedFragment.type === 'staging') || name.toLowerCase().includes('lab');
    const manifest = await bridgeEngine.fetchRemoteManifest(name);
    
    setTimeout(() => {
      onLogin(name, manifest, isLab, apiKey);
      setIsVerifying(false);
    }, 1200);
  };

  const isStagingSelection = selectedFragment && (
    ('type' in selectedFragment && selectedFragment.type === 'staging') || 
    ('probableName' in selectedFragment && selectedFragment.probableName.toLowerCase().includes('lab'))
  );

  const isPeekSelection = selectedFragment && (
    ('probableName' in selectedFragment && selectedFragment.probableName === 'Cyber Peek-A-Boo')
  );

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6 overflow-hidden relative">
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-0 left-0 w-full h-full" style={{ 
          backgroundImage: `radial-gradient(circle at ${50 + Math.sin(scanPulse/10)*20}% ${50 + Math.cos(scanPulse/10)*20}%, #06b6d4 0%, transparent 50%)`,
          filter: 'blur(100px)'
        }}></div>
      </div>

      <div className="w-full max-w-5xl relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">
        {step === 'PORTAL' ? (
          <div className="space-y-16">
            <div className="text-center space-y-6">
              <div className="relative inline-block group">
                <div className="absolute inset-0 bg-cyan-500/20 blur-3xl rounded-full scale-150 animate-pulse"></div>
                <div className="absolute inset-0 border-2 border-cyan-500/10 rounded-full scale-[2] animate-[ping_3s_infinite]"></div>
                <div className="w-24 h-24 bg-gradient-to-br from-slate-800 to-slate-950 border border-white/10 rounded-[2.5rem] flex items-center justify-center mx-auto shadow-2xl relative z-10 transition-transform group-hover:scale-110 duration-500">
                  <i className={`fa-solid fa-satellite-dish text-3xl transition-colors ${isScanning ? 'text-cyan-500 animate-pulse' : 'text-slate-500'}`}></i>
                </div>
              </div>
              <div>
                <h1 className="text-5xl font-black text-white uppercase tracking-tighter aberration">Bridge Portal</h1>
                <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.5em] mt-4 flex items-center justify-center gap-4">
                  <span className={`w-2 h-2 rounded-full ${isScanning ? 'bg-cyan-500 animate-ping' : 'bg-emerald-500'}`}></span>
                  {isScanning ? 'Synchronizing Subspace Channels...' : 'Neural Links Established'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {discoveredFragments.map(f => {
                const isPeek = f.probableName === 'Cyber Peek-A-Boo';
                return (
                  <button
                    key={f.id}
                    onClick={() => handleSelect(f)}
                    className={`
                      group relative flex flex-col p-10 rounded-[3rem] border-2 transition-all text-left shadow-2xl overflow-hidden animate-in zoom-in duration-500
                      ${isPeek ? 'border-fuchsia-500/30 bg-fuchsia-500/5 hover:border-fuchsia-500/60 hover:bg-fuchsia-500/10' : 'border-cyan-500/20 bg-cyan-500/5 hover:border-cyan-500/60 hover:bg-cyan-500/10'}
                    `}
                  >
                    <div className="absolute top-0 right-0 p-6">
                      <span className={`flex items-center gap-2 px-3 py-1 text-white text-[8px] font-black rounded-full uppercase tracking-widest animate-pulse ${isPeek ? 'bg-fuchsia-600' : 'bg-cyan-500'}`}>
                        {isPeek ? 'Ghost Node' : 'Live Weaver'}
                      </span>
                    </div>
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-8 group-hover:rotate-12 transition-transform ${isPeek ? 'bg-fuchsia-500/20 text-fuchsia-400' : 'bg-cyan-500/20 text-cyan-400'}`}>
                      <i className={`fa-solid ${isPeek ? 'fa-ghost' : 'fa-link-slash'} text-2xl`}></i>
                    </div>
                    <h3 className={`text-2xl font-black text-white uppercase tracking-tight mb-2 truncate pr-16 ${isPeek ? 'aberration' : ''}`}>
                      {f.probableName}
                    </h3>
                    <p className={`text-[10px] font-mono uppercase tracking-widest ${isPeek ? 'text-fuchsia-400/60' : 'text-cyan-400/60'}`}>{f.ip}</p>
                    <div className={`mt-12 pt-8 border-t flex items-center justify-between ${isPeek ? 'border-fuchsia-500/10' : 'border-cyan-500/10'}`}>
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{isPeek ? 'Initiate Peek' : 'Connect Fragment'}</span>
                      <i className={`fa-solid fa-bolt transition-transform group-hover:translate-x-2 ${isPeek ? 'text-fuchsia-500' : 'text-cyan-500'}`}></i>
                    </div>
                  </button>
                );
              })}

              {MOCK_PROJECTS.filter(p => !discoveredFragments.find(df => df.probableName === p.name)).map(p => (
                <button
                  key={p.id}
                  onClick={() => handleSelect(p)}
                  className={`
                    group flex flex-col p-10 rounded-[3rem] border transition-all text-left relative overflow-hidden
                    ${p.type === 'production' 
                      ? 'bg-slate-900/40 border-slate-800 hover:border-emerald-500/30 hover:bg-slate-900/60' 
                      : 'bg-slate-900/40 border-slate-800 hover:border-orange-500/30 hover:bg-slate-900/60'}
                  `}
                >
                  <div className={`w-14 h-14 rounded-2xl bg-slate-800 flex items-center justify-center mb-8 transition-colors ${p.type === 'production' ? 'group-hover:text-emerald-500' : 'group-hover:text-orange-500'}`}>
                    <i className={`fa-solid ${p.type === 'production' ? 'fa-server' : 'fa-flask-vial'} text-2xl`}></i>
                  </div>
                  <h3 className="text-2xl font-black text-slate-200 group-hover:text-white uppercase tracking-tight mb-2">{p.name}</h3>
                  <p className="text-[10px] text-slate-600 font-mono uppercase tracking-widest">{p.type} cluster</p>
                  <div className="mt-12 pt-8 border-t border-slate-800/50 flex items-center justify-between">
                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">
                      {p.type === 'staging' ? 'Initialize Lab' : 'Registry Entry'}
                    </span>
                    <i className="fa-solid fa-chevron-right text-slate-700 group-hover:translate-x-2 transition-transform"></i>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-md mx-auto bg-slate-900/80 backdrop-blur-3xl border border-slate-800 rounded-[3.5rem] p-12 shadow-[0_0_120px_rgba(0,0,0,0.6)] ring-1 ring-white/5 relative overflow-hidden">
            <div className={`absolute top-0 left-0 right-0 h-1 ${isPeekSelection ? 'bg-fuchsia-600' : (isStagingSelection ? 'bg-orange-600' : 'bg-cyan-600')}`}></div>
            <button onClick={() => setStep('PORTAL')} className="text-slate-500 hover:text-white text-[10px] font-black uppercase tracking-[0.3em] mb-12 flex items-center gap-4 transition-colors">
              <i className="fa-solid fa-arrow-left"></i>
              Portal Home
            </button>
            <div className="mb-12 text-center">
              <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl border ${isPeekSelection ? 'bg-fuchsia-600/10 border-fuchsia-500/20 text-fuchsia-500 animate-pulse' : (isStagingSelection ? 'bg-orange-600/10 border-orange-500/20 text-orange-500' : 'bg-cyan-600/10 border-cyan-500/20 text-cyan-500')}`}>
                 <i className={`fa-solid ${isPeekSelection ? 'fa-ghost' : (isStagingSelection ? 'fa-vial-circle-check' : 'fa-fingerprint')} text-3xl`}></i>
              </div>
              <h2 className={`text-3xl font-black text-white mb-2 uppercase tracking-tighter ${isPeekSelection ? 'aberration' : ''}`}>{isPeekSelection ? 'Phantom Link' : 'Neural Handshake'}</h2>
              <p className={`text-[10px] font-black uppercase tracking-[0.4em] ${isPeekSelection ? 'text-fuchsia-500' : (isStagingSelection ? 'text-orange-500' : 'text-cyan-500')}`}>
                {('probableName' in (selectedFragment!) ? selectedFragment.probableName : selectedFragment!.name)}
              </p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-10">
              <div className="space-y-4">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] ml-2">
                  {isPeekSelection ? 'Phantom Signature' : 'Genesis Signature Key'}
                </label>
                <div className="relative group">
                  <i className={`fa-solid fa-key absolute left-5 top-1/2 -translate-y-1/2 text-slate-600 text-sm transition-colors ${isPeekSelection ? 'group-focus-within:text-fuchsia-500' : (isStagingSelection ? 'group-focus-within:text-orange-500' : 'group-focus-within:text-cyan-500')}`}></i>
                  <input
                    type="password"
                    required
                    autoFocus
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder={isPeekSelection ? "Enter phantom signature..." : "Signature key required..."}
                    className={`w-full bg-black/60 border border-slate-800 rounded-2xl py-5 pl-14 pr-6 text-slate-200 focus:outline-none focus:ring-2 transition-all font-mono text-sm ${isPeekSelection ? 'focus:ring-fuchsia-500/20 focus:border-fuchsia-500/50' : (isStagingSelection ? 'focus:ring-orange-500/20 focus:border-orange-500/50' : 'focus:ring-cyan-500/20 focus:border-cyan-500/50')}`}
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={isVerifying || !apiKey}
                className={`
                  w-full font-black py-6 rounded-2xl transition-all shadow-2xl active:scale-95 flex items-center justify-center gap-6 group uppercase tracking-[0.4em] text-[11px]
                  ${isPeekSelection 
                    ? 'bg-fuchsia-700 hover:bg-fuchsia-600 text-white shadow-fuchsia-950/20' 
                    : (isStagingSelection 
                      ? 'bg-orange-600 hover:bg-orange-500 text-white shadow-orange-950/20' 
                      : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-950/20')}
                `}
              >
                {isVerifying ? (
                  <>
                    <i className="fa-solid fa-atom animate-spin"></i>
                    <span>{isPeekSelection ? 'Glitching Subspace...' : 'Weaving Link...'}</span>
                  </>
                ) : (
                  <>
                    <span>{isPeekSelection ? 'Peek through Bridge' : (isStagingSelection ? 'Initialize Lab' : 'Sync Portal')}</span>
                    <i className={`fa-solid ${isPeekSelection ? 'fa-eye' : 'fa-shuttle-space'} group-hover:translate-x-2 transition-transform`}></i>
                  </>
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthView;
