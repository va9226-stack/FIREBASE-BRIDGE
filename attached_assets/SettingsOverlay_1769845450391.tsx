
import React from 'react';
import { DSLLanguage } from '../types';

interface SettingsOverlayProps {
  onClose: () => void;
  explainMode: 'compact' | 'verbose';
  onToggleExplain: () => void;
  activeLang: DSLLanguage;
  onLangChange: (lang: DSLLanguage) => void;
  zeroTrustEnabled: boolean;
  onToggleZeroTrust: () => void;
}

const SettingsOverlay: React.FC<SettingsOverlayProps> = ({ 
  onClose, explainMode, onToggleExplain, activeLang, onLangChange, zeroTrustEnabled, onToggleZeroTrust 
}) => {
  const languages: DSLLanguage[] = ['vrawless', 'architect-sql', 'bridge-bash', 'nexus-json'];

  return (
    <div className="fixed inset-0 z-[3000] flex items-center justify-center p-6 bg-black/60 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-[2.5rem] p-10 shadow-3xl relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-orange-500/10 blur-[100px] rounded-full"></div>
        
        <header className="flex justify-between items-center mb-10 relative z-10">
          <div className="flex items-center gap-4">
            <i className="fa-solid fa-shield-halved text-orange-500 text-xl"></i>
            <h2 className="text-xl font-black text-white uppercase tracking-tight">Security Config</h2>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-all"><i className="fa-solid fa-xmark text-lg"></i></button>
        </header>

        <div className="space-y-8 relative z-10">
          <div className="space-y-4">
            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Hostile Takeover Protection</h4>
            <div className="bg-slate-950 p-6 rounded-3xl border border-white/5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-black text-white uppercase mb-1">Zero-Trust Egress</div>
                  <p className="text-[9px] text-slate-500">Require signature matching for all cloud nodes.</p>
                </div>
                <button 
                  onClick={onToggleZeroTrust}
                  className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase transition-all ${zeroTrustEnabled ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'}`}
                >
                  {zeroTrustEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
              <div className="h-px bg-white/5"></div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-black text-white uppercase mb-1">Manifest Sanitization</div>
                  <p className="text-[9px] text-slate-500">Strip active logic from injected manifests.</p>
                </div>
                <button className="px-4 py-2 rounded-xl text-[9px] font-black uppercase bg-emerald-600 text-white">ENABLED</button>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Language & AI</h4>
            <div className="grid grid-cols-2 gap-2">
              {languages.map(lang => (
                <button
                  key={lang}
                  onClick={() => onLangChange(lang)}
                  className={`p-3 rounded-2xl border text-[10px] font-black uppercase transition-all ${activeLang === lang ? 'bg-orange-600 border-orange-500 text-white shadow-lg' : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700'}`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-slate-800">
            <button onClick={onClose} className="w-full bg-white/5 hover:bg-white/10 text-slate-300 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all">
              Commit Protocol
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsOverlay;
