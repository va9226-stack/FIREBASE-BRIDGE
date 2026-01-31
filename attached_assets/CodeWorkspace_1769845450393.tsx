
import React, { useState, useEffect, useMemo } from 'react';
import { FirebaseNode } from '../types';

const TEMPLATES = [
  { label: 'Simulate Failure', code: 'simulate network --latency 500ms\nmount namespace.Billing\nrun system.triage' },
  { label: 'Authorize Egress', code: 'authorize bridge.Active\negress namespace.Production\nseal genesis.Current' },
  { label: 'Sync Workspace', code: 'mount storage.Assets\nsync local.Desktop\nunmount' }
];

const CodeWorkspace: React.FC<{ activeNode: FirebaseNode | null; onSave: any; onClose: any }> = ({ activeNode, onSave, onClose }) => {
  const [content, setContent] = useState('');
  const [isSigned, setIsSigned] = useState(false);

  useEffect(() => {
    if (activeNode) {
      setContent(activeNode.content || '// Architectural Intent\ndescribe behavior...');
      setIsSigned(!!activeNode.signature);
    }
  }, [activeNode]);

  const isValid = useMemo(() => {
    const invalidKeywords = ['typo', 'error', 'undefined'];
    return !invalidKeywords.some(k => content.toLowerCase().includes(k));
  }, [content]);

  if (!activeNode) return <div className="flex-1 bg-slate-950 flex items-center justify-center text-slate-800 uppercase font-black tracking-widest text-[11px]">Select a namespace to begin synthesis</div>;

  return (
    <div className="flex-1 flex flex-col h-full bg-[#020617] font-mono overflow-hidden">
      <header className="h-16 border-b border-white/5 flex items-center px-8 justify-between shrink-0 bg-slate-900/30">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
             <i className="fa-solid fa-scroll text-orange-500 text-xs"></i>
             <span className="text-[11px] font-black text-slate-200 uppercase tracking-widest">{activeNode.name}</span>
          </div>
          <div className="flex gap-2">
             {TEMPLATES.map(t => (
               <button key={t.label} onClick={() => setContent(t.code)} className="px-3 py-1 bg-slate-800 border border-white/5 rounded-lg text-[8px] font-black uppercase text-slate-500 hover:text-white transition-all">{t.label}</button>
             ))}
          </div>
        </div>
        <div className="flex items-center gap-4">
          {!isValid && <span className="text-[8px] font-black text-rose-500 uppercase animate-pulse"><i className="fa-solid fa-triangle-exclamation mr-1"></i> Intent Syntax Warning</span>}
          {isSigned && <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full"><i className="fa-solid fa-signature text-emerald-500 text-[8px]"></i><span className="text-[8px] font-black text-emerald-500 uppercase">Signed</span></div>}
          <button onClick={() => onSave(activeNode, content, activeNode.organizerWord)} className="px-6 py-2 bg-orange-600 rounded-xl text-[10px] font-black uppercase text-white shadow-xl hover:bg-orange-500 active:scale-95 transition-all">Compile Architecture</button>
        </div>
      </header>

      <div className="flex-1 p-12 relative group">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full h-full bg-transparent border-none outline-none text-slate-400 font-mono text-[13px] leading-relaxed resize-none scrollbar-hide caret-orange-500"
          spellCheck={false}
        />
        <div className="absolute bottom-10 right-10 opacity-10 group-hover:opacity-100 transition-opacity">
           <i className="fa-solid fa-shield-halved text-6xl text-slate-800"></i>
        </div>
      </div>
    </div>
  );
};

export default CodeWorkspace;
