
import React from 'react';
import { ProjectInfo } from '../types';

export type ViewType = 'map' | 'timeline' | 'editor' | 'lab' | 'ai-hub' | 'integrations' | 'analytics' | 'governance' | 'logs' | 'pantheon';

interface LayoutProps {
  children: React.ReactNode;
  activeProject: ProjectInfo;
  onRefresh: () => void;
  onToggleSimulation: () => void;
  activeView: ViewType;
  onViewChange: (view: ViewType) => void;
  onGlobalAction?: () => void;
  onOpenSettings?: () => void;
  onOpenManual?: () => void;
  headerCenter?: React.ReactNode;
  isExplorerOpen?: boolean;
  onToggleExplorer?: () => void;
  activeNamespace?: string;
  mountedBridgesCount?: number;
  unreadLogsCount?: number;
}

const Layout: React.FC<LayoutProps> = ({ 
  children, 
  activeProject, 
  activeView, 
  onViewChange, 
  onToggleSimulation,
  onGlobalAction,
  onOpenSettings,
  onOpenManual,
  headerCenter,
  activeNamespace = 'SYSTEM_CORE',
  unreadLogsCount = 0
}) => {
  const isLive = !activeProject.isSimulation;
  const isAether = activeProject.aetherMode;

  const navItems = [
    { id: 'map', icon: 'fa-diagram-project', label: 'Map', color: isAether ? 'text-cyan-400' : (isLive ? 'text-emerald-500' : 'text-orange-500') },
    { id: 'pantheon', icon: 'fa-crown', label: 'Pantheon', color: 'text-amber-400' },
    { id: 'integrations', icon: 'fa-link', label: 'Bridges', color: 'text-cyan-500' },
    { id: 'governance', icon: 'fa-shield-halved', label: 'Secure', color: 'text-rose-500' },
    { id: 'analytics', icon: 'fa-chart-simple', label: 'Metrics', color: 'text-amber-500' },
    { id: 'logs', icon: 'fa-list-check', label: 'Logs', color: 'text-slate-400', badge: unreadLogsCount },
    { id: 'editor', icon: 'fa-scroll', label: 'Protocol', color: isAether ? 'text-cyan-400' : (isLive ? 'text-emerald-500' : 'text-orange-500') },
    { id: 'ai-hub', icon: 'fa-brain', label: 'Neural', color: isAether ? 'text-cyan-400' : (isLive ? 'text-blue-500' : 'text-orange-500') }
  ];

  return (
    <div className={`flex h-screen w-full overflow-hidden transition-all duration-1000 ${isAether ? 'bg-[#050b18]' : (isLive ? 'bg-black' : 'bg-slate-950 ring-inset ring-1 ring-orange-500/20')}`}>
      <aside className={`hidden md:flex w-16 md:w-20 border-r flex-col items-center py-6 gap-6 shrink-0 transition-colors duration-1000 ${isAether ? 'bg-zinc-950 border-cyan-500/10' : (isLive ? 'bg-zinc-950 border-white/5' : 'bg-slate-900 border-slate-800')}`}>
        <div className={`text-2xl transition-all duration-700 ${isAether ? 'text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.5)]' : (isLive ? 'text-emerald-500' : 'text-orange-500 crt-flicker')}`}>
          <i className={`fa-solid ${isAether ? 'fa-clover' : (isLive ? 'fa-shield-check' : 'fa-flask-vial')}`}></i>
        </div>
        <nav className="flex flex-col gap-6 overflow-y-auto scrollbar-hide py-2">
          {navItems.map(item => (
            <button 
              key={item.id}
              onClick={() => onViewChange(item.id as ViewType)} 
              className={`transition-all duration-300 flex flex-col items-center gap-1 group relative ${activeView === item.id ? item.color : 'text-slate-600 hover:text-white'}`}
              title={item.label}
            >
              <div className="relative">
                  {item.badge && item.badge > 0 && (
                    <span className="absolute -top-2 -right-2 bg-rose-600 text-white text-[7px] font-black w-4 h-4 rounded-full flex items-center justify-center border border-black z-10">
                      {item.badge}
                    </span>
                  )}
                  <i className={`fa-solid ${item.icon} text-lg relative transition-transform ${activeView === item.id ? 'scale-110' : 'group-hover:scale-110'}`}></i>
              </div>
              <span className="text-[7px] font-black uppercase tracking-tighter">{item.label}</span>
            </button>
          ))}
        </nav>
        
        <div className="mt-auto flex flex-col gap-4 items-center">
          <button onClick={onOpenManual} className="text-slate-700 hover:text-white transition-colors"><i className="fa-solid fa-circle-question text-lg"></i></button>
          <button onClick={onOpenSettings} className="text-slate-700 hover:text-white transition-colors"><i className="fa-solid fa-gear text-lg"></i></button>
          <button onClick={onGlobalAction} className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all duration-500 shadow-xl group hover:scale-110 active:scale-90 ${isAether ? 'bg-cyan-600 border-cyan-500 text-white shadow-cyan-950/40' : (isLive ? 'bg-emerald-600 border-emerald-500 text-white shadow-emerald-950/40' : 'bg-slate-800 border-slate-700 text-orange-500')}`}>
            <i className={`fa-solid ${isAether ? 'fa-bolt-lightning' : (isLive ? 'fa-upload' : 'fa-vial')} text-sm`}></i>
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 pb-16 md:pb-0">
        <header className={`h-14 border-b flex items-center justify-between px-4 md:px-6 backdrop-blur-md shrink-0 gap-3 md:gap-6 transition-all duration-1000 ${isAether ? 'bg-cyan-950/20 border-cyan-500/10' : (isLive ? 'bg-black/80 border-white/5' : 'bg-slate-900/50 border-slate-800')}`}>
          <div className="flex items-center gap-3 md:gap-4 shrink-0">
            <div className="flex flex-col">
              <h1 className={`text-[10px] md:text-xs font-black uppercase tracking-[0.2em] transition-colors duration-1000 ${isAether ? 'text-cyan-400' : (isLive ? 'text-emerald-500' : 'text-orange-500 aberration font-mono')}`}>
                {isAether ? 'AETHER DOMAIN' : (isLive ? `PROJECT: ${activeProject.name}` : 'Laboratory Sandbox')}
              </h1>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className={`w-1 h-1 rounded-full ${isAether ? 'bg-cyan-400' : (isLive ? 'bg-emerald-500' : 'bg-orange-500 animate-pulse')}`}></span>
                <span className={`text-[7px] font-bold uppercase tracking-widest ${isAether ? 'text-cyan-400/80' : (isLive ? 'text-emerald-500/80' : 'text-orange-500')}`}>
                   {isAether ? 'CELESTIAL FLOW ESTABLISHED' : (isLive ? 'STABLE TUNNEL ACTIVE [UNIVERSE-VIA]' : 'SIMULATION PROTOCOL ENGAGED')}
                </span>
              </div>
            </div>
          </div>

          <div className="flex-1 max-w-2xl hidden md:flex items-center justify-center">
            {headerCenter}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button 
              onClick={onGlobalAction}
              className={`${isAether ? 'bg-cyan-600 hover:bg-cyan-500' : (isLive ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-slate-800 hover:bg-slate-700 text-orange-500')} text-white px-5 py-2 rounded-xl text-[9px] font-black transition-all shadow-lg active:scale-95 uppercase tracking-widest`}
            >
              {isAether ? 'AETHER FLOW' : (isLive ? 'Production Sync' : 'Simulate Egress')}
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-hidden relative">
          {children}
          {isAether && (
             <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-[0.03]">
                <h1 className="text-[12vw] font-black uppercase rotate-[-25deg] select-none tracking-tighter text-cyan-500">AETHER</h1>
             </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Layout;
