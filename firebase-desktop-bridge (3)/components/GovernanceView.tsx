
import React, { useState } from 'react';
import { IntegrationLink, APIKey, BridgeRole } from '../types';

interface GovernanceViewProps {
  bridges: IntegrationLink[];
  apiKeys: APIKey[];
  onAddKey: (label: string) => void;
  onRevokeKey: (id: string) => void;
  onUpdateBridgeRole: (bridgeId: string, role: BridgeRole) => void;
}

const GovernanceView: React.FC<GovernanceViewProps> = ({ bridges, apiKeys, onAddKey, onRevokeKey, onUpdateBridgeRole }) => {
  const [newKeyLabel, setNewKeyLabel] = useState('');
  const [activeTab, setActiveTab] = useState<'rbac' | 'keys'>('rbac');

  const ROLES: { value: BridgeRole, label: string, desc: string }[] = [
    { value: 'ARCHITECT', label: 'Architect', desc: 'Full control over all namespaces and protocols.' },
    { value: 'OPERATOR', label: 'Operator', desc: 'Manage existing links and trigger syncs.' },
    { value: 'EGRESS_ONLY', label: 'Egress Only', desc: 'Restricted to pull operations from allowed namespaces.' },
    { value: 'READ_ONLY', label: 'Audit / Read', desc: 'Can only observe state and manifest metadata.' }
  ];

  return (
    <div className="h-full w-full bg-[#020617] p-10 overflow-y-auto scrollbar-hide">
      <div className="max-w-6xl mx-auto space-y-12">
        <header className="flex justify-between items-end border-b border-slate-800 pb-8">
          <div>
            <h2 className="text-3xl font-black text-white uppercase tracking-tight">Governance & Auth</h2>
            <p className="text-[11px] text-slate-500 uppercase tracking-[0.4em] font-bold mt-2">Centralized access control and identity management</p>
          </div>
          <div className="flex bg-slate-900/50 p-1 rounded-xl border border-slate-800">
             {(['rbac', 'keys'] as const).map(t => (
               <button 
                key={t} 
                onClick={() => setActiveTab(t)} 
                className={`px-6 py-2 text-[10px] font-black uppercase rounded-lg transition-all ${activeTab === t ? 'bg-rose-600 text-white shadow-lg' : 'text-slate-600 hover:text-slate-300'}`}
               >
                 {t === 'rbac' ? 'Bridge RBAC' : 'API Keys'}
               </button>
             ))}
          </div>
        </header>

        {activeTab === 'rbac' ? (
          <div className="space-y-8">
            <div className="grid grid-cols-1 gap-6">
               {bridges.map(bridge => (
                 <div key={bridge.id} className="bg-slate-900/40 border border-slate-800 rounded-[2.5rem] p-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-10 hover:border-rose-500/20 transition-all">
                    <div className="flex items-center gap-6 max-w-sm">
                       <div className="w-16 h-16 rounded-3xl bg-slate-950 border border-white/5 flex items-center justify-center text-rose-500 text-xl shadow-inner">
                          <i className="fa-solid fa-link-slash"></i>
                       </div>
                       <div>
                          <h4 className="text-lg font-black text-white uppercase tracking-widest">{bridge.name}</h4>
                          <p className="text-[10px] text-slate-500 font-mono mt-1 truncate">{bridge.endpoint}</p>
                          <div className="mt-4 flex flex-wrap gap-2">
                             <span className="px-2 py-1 bg-slate-800 rounded-lg text-[8px] font-black text-slate-400 uppercase">Ver: {bridge.manifest?.version || 'Unknown'}</span>
                             <span className={`px-2 py-1 rounded-lg text-[8px] font-black uppercase ${bridge.integrityStatus === 'verified' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                               Integrity: {bridge.integrityStatus}
                             </span>
                          </div>
                       </div>
                    </div>

                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                       {ROLES.map(role => (
                         <button 
                          key={role.value}
                          onClick={() => onUpdateBridgeRole(bridge.id, role.value)}
                          className={`p-5 rounded-2xl border text-left transition-all ${bridge.role === role.value ? 'bg-rose-600 border-rose-500 text-white shadow-xl scale-105' : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700'}`}
                         >
                            <div className="text-[10px] font-black uppercase mb-2">{role.label}</div>
                            <p className="text-[8px] leading-relaxed font-medium opacity-60">{role.desc}</p>
                         </button>
                       ))}
                    </div>
                 </div>
               ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
             <div className="lg:col-span-1 space-y-8">
                <div className="bg-slate-900/40 border border-slate-800 rounded-[2.5rem] p-8 shadow-2xl">
                   <h3 className="text-xs font-black text-rose-500 uppercase tracking-[0.3em] mb-6">Generate Secure Key</h3>
                   <div className="space-y-6">
                      <div>
                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Application Label</label>
                        <input 
                          value={newKeyLabel} 
                          onChange={e => setNewKeyLabel(e.target.value)} 
                          placeholder="e.g. CI/CD Egress Bot" 
                          className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-3 px-4 text-xs font-bold text-white focus:ring-1 focus:ring-rose-500/30 outline-none" 
                        />
                      </div>
                      <button 
                        onClick={() => { onAddKey(newKeyLabel); setNewKeyLabel(''); }}
                        disabled={!newKeyLabel.trim()}
                        className="w-full bg-rose-600 hover:bg-rose-500 disabled:opacity-30 text-white font-black py-4 rounded-2xl transition-all shadow-xl uppercase text-[10px] tracking-widest"
                      >
                        Provision Key
                      </button>
                      <p className="text-[9px] text-slate-600 text-center italic">API keys allow programmatic bridge manipulation via our CLI tool.</p>
                   </div>
                </div>
             </div>

             <div className="lg:col-span-2 space-y-6">
                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] px-2">Active Bridge Identifiers</h3>
                <div className="space-y-4">
                   {apiKeys.map(key => (
                     <div key={key.id} className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 group hover:border-rose-500/30 transition-all">
                        <div className="flex items-center gap-6">
                           <div className="w-12 h-12 rounded-2xl bg-slate-950 border border-white/5 flex items-center justify-center text-rose-500 text-lg">
                              <i className="fa-solid fa-key"></i>
                           </div>
                           <div>
                              <h4 className="text-xs font-black text-white uppercase tracking-widest">{key.label}</h4>
                              <p className="text-[10px] text-slate-500 font-mono mt-1 italic">Issued {new Date(key.createdAt).toLocaleDateString()}</p>
                           </div>
                        </div>
                        <div className="flex items-center gap-6 w-full sm:w-auto">
                           <div className="bg-black/50 px-4 py-2 rounded-xl border border-white/5 font-mono text-[10px] text-slate-400 group-hover:text-rose-400 transition-colors">
                              {key.key.substring(0, 12)}••••••••
                           </div>
                           <button onClick={() => onRevokeKey(key.id)} className="w-10 h-10 rounded-xl bg-rose-950/20 text-rose-500 flex items-center justify-center hover:bg-rose-600 hover:text-white transition-all shadow-lg shadow-rose-900/10">
                              <i className="fa-solid fa-trash-can text-sm"></i>
                           </button>
                        </div>
                     </div>
                   ))}
                   {apiKeys.length === 0 && (
                     <div className="text-center py-20 opacity-30 text-[10px] font-black uppercase tracking-widest">No keys provisioned</div>
                   )}
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GovernanceView;
