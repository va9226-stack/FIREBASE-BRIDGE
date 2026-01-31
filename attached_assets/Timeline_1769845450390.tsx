import React from 'react';
import { TimelineEvent } from '../types';

interface TimelineProps {
  events: TimelineEvent[];
}

const Timeline: React.FC<TimelineProps> = ({ events }) => {
  return (
    <div className="h-full w-full bg-[#020617] overflow-y-auto p-12 scrollbar-hide">
      <div className="max-w-4xl mx-auto">
        <div className="mb-16 flex items-end justify-between border-b border-slate-800 pb-8">
          <div>
            <h2 className="text-3xl font-black text-white uppercase tracking-tight">System Lineage</h2>
            <p className="text-[11px] text-slate-500 uppercase tracking-[0.4em] font-bold mt-2">Chronological Source of Truth</p>
          </div>
          <div className="flex gap-4">
             <div className="text-right">
                <p className="text-[9px] text-slate-600 font-black uppercase mb-1">Total Events</p>
                <p className="text-xl font-black text-white">{events.length}</p>
             </div>
          </div>
        </div>

        <div className="relative space-y-16">
          <div className="absolute left-[39px] top-4 bottom-0 w-px bg-slate-800/50"></div>
          
          {events.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-40 opacity-20">
               <i className="fa-solid fa-timeline text-7xl mb-8 text-slate-700"></i>
               <p className="text-[12px] font-black uppercase tracking-[0.4em]">Historical Log Empty</p>
            </div>
          ) : (
            events.map((event, i) => (
              <div key={event.id} className="relative pl-24 group animate-in slide-in-from-left-12 duration-700" style={{ animationDelay: `${i * 50}ms` }}>
                {/* Node Point */}
                <div className={`
                  absolute left-[31px] top-4 w-5 h-5 rounded-full border-4 border-[#020617] z-10 transition-transform duration-500 group-hover:scale-125
                  ${event.type === 'protocol' ? 'bg-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.5)]' :
                    event.type === 'simulation' ? 'bg-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.5)]' :
                    event.type === 'genesis' ? 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]' :
                    event.type === 'failure' ? 'bg-rose-500 shadow-[0_0_15px_rgba(225,29,72,0.5)]' :
                    'bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)]'
                  }
                `}></div>
                
                <div className="bg-slate-900/30 border border-slate-800/80 p-10 rounded-[3rem] group-hover:border-orange-500/30 transition-all duration-500 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-3xl backdrop-blur-md">
                   <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-4 mb-4">
                        <span className="px-3 py-1 bg-slate-950 rounded-lg text-[9px] font-mono font-bold text-slate-500 uppercase">
                          {new Date(event.timestamp).toLocaleTimeString()}
                        </span>
                        <span className="text-[10px] font-black text-orange-500/80 uppercase tracking-widest">
                          // {event.namespace}
                        </span>
                        {event.score && (
                          <div className="flex items-center gap-2 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                            <span className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">Integrity: {event.score}%</span>
                          </div>
                        )}
                      </div>

                      <h4 className="text-xl font-black text-white uppercase tracking-tight mb-2 group-hover:text-orange-500 transition-colors">
                        {event.label}
                      </h4>
                      
                      {event.description && (
                        <p className="text-[11px] text-slate-400 font-medium leading-relaxed max-w-2xl italic opacity-70">
                          {event.description}
                        </p>
                      )}

                      <div className="mt-6 flex flex-wrap gap-4">
                         <div className="flex items-center gap-2">
                            <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Event Triage:</span>
                            <span className="text-[9px] font-black text-slate-300 uppercase tracking-tighter">{event.type}</span>
                         </div>
                         {event.author && (
                           <div className="flex items-center gap-2">
                             <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Genesis Origin:</span>
                             <span className="text-[9px] font-black text-slate-300 uppercase tracking-tighter">{event.author}</span>
                           </div>
                         )}
                      </div>
                   </div>

                   <div className="flex flex-col items-end gap-3 shrink-0">
                      <button className="w-12 h-12 rounded-[1.2rem] bg-slate-800 hover:bg-orange-600 text-slate-400 hover:text-white transition-all shadow-xl flex items-center justify-center group/btn">
                        <i className="fa-solid fa-clock-rotate-left text-lg transition-transform group-hover/btn:-rotate-45"></i>
                      </button>
                      <div className="text-right">
                        <p className="text-[8px] text-slate-600 font-mono uppercase">Snapshot Token</p>
                        <p className="text-[9px] text-slate-400 font-mono">{event.id.slice(-12).toUpperCase()}</p>
                      </div>
                   </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Timeline;