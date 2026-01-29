
import React, { useState, useMemo } from 'react';
import { SystemLog } from '../types';

interface LogViewerProps {
  logs: SystemLog[];
  onClear: () => void;
}

const LogViewer: React.FC<LogViewerProps> = ({ logs, onClear }) => {
  const [filter, setFilter] = useState<'ALL' | 'CRITICAL' | 'WARN' | 'SUCCESS'>('ALL');
  const [search, setSearch] = useState('');

  const filteredLogs = useMemo(() => {
    return logs
      .filter(l => filter === 'ALL' || l.level === filter)
      .filter(l => l.message.toLowerCase().includes(search.toLowerCase()) || l.category.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [logs, filter, search]);

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'CRITICAL': return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
      case 'WARN': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case 'SUCCESS': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      default: return 'text-slate-400 bg-slate-800/50 border-slate-700/50';
    }
  };

  return (
    <div className="h-full w-full bg-[#020617] p-8 flex flex-col gap-8 overflow-hidden">
      <header className="flex justify-between items-end border-b border-slate-800 pb-8 shrink-0">
        <div>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight">System Events Log</h2>
          <p className="text-[10px] text-slate-500 uppercase tracking-[0.4em] font-bold mt-2">Centralized audit stream for bridge tunnels</p>
        </div>
        <div className="flex gap-4">
          <div className="relative">
            <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 text-xs"></i>
            <input 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              placeholder="Filter by context..." 
              className="bg-slate-900/50 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs font-bold text-white w-64 outline-none focus:ring-1 focus:ring-orange-500/30" 
            />
          </div>
          <button onClick={onClear} className="text-[9px] font-black uppercase text-slate-500 hover:text-white transition-colors">Wipe Logs</button>
        </div>
      </header>

      <div className="flex gap-4 shrink-0 overflow-x-auto pb-2 scrollbar-hide">
        {(['ALL', 'CRITICAL', 'WARN', 'SUCCESS'] as const).map(f => (
          <button 
            key={f} 
            onClick={() => setFilter(f)} 
            className={`px-6 py-2 text-[9px] font-black uppercase rounded-xl border transition-all ${filter === f ? 'bg-white/5 border-white/20 text-white' : 'border-slate-800/50 text-slate-600 hover:text-slate-400'}`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="flex-1 bg-slate-950/50 border border-slate-800 rounded-[2.5rem] overflow-hidden flex flex-col min-h-0">
        <div className="bg-slate-900/50 px-8 py-4 border-b border-slate-800 flex items-center gap-10 text-[9px] font-black text-slate-600 uppercase tracking-widest">
           <span className="w-24">Timestamp</span>
           <span className="w-24">Severity</span>
           <span className="w-32">Category</span>
           <span className="flex-1">Message</span>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-hide min-h-0">
           {filteredLogs.map(log => (
             <div key={log.id} className="flex items-center gap-10 px-6 py-4 rounded-2xl hover:bg-white/5 transition-all group border border-transparent hover:border-white/5">
                <span className="w-24 font-mono text-[10px] text-slate-600">{new Date(log.timestamp).toLocaleTimeString()}</span>
                <span className={`w-24 px-2 py-1 rounded-lg border text-[8px] font-black text-center uppercase ${getLevelColor(log.level)}`}>
                   {log.level}
                </span>
                <span className="w-32 font-black text-[10px] text-slate-400 group-hover:text-slate-200 transition-colors uppercase tracking-widest">{log.category}</span>
                <span className="flex-1 text-[11px] text-slate-500 group-hover:text-slate-300 transition-colors font-medium">{log.message}</span>
             </div>
           ))}
           {filteredLogs.length === 0 && (
             <div className="flex-1 flex flex-col items-center justify-center py-40 opacity-20">
                <i className="fa-solid fa-ghost text-5xl mb-6"></i>
                <p className="text-[10px] font-black uppercase tracking-widest">Signal Missing</p>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default LogViewer;
