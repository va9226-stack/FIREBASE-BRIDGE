
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { DSLLanguage } from '../types';

interface TerminalLog {
  id: string;
  timestamp: string;
  type: 'info' | 'success' | 'error' | 'command';
  message: string;
  namespace?: string;
}

interface TerminalProps {
  logs: TerminalLog[];
  onExecuteCommand: (cmd: string) => void;
  currentPath: string;
  isPip: boolean;
  onTogglePip: () => void;
  prefix: string;
  isSimulation: boolean;
  activeNamespace?: string;
  currentLang: DSLLanguage;
}

const Terminal: React.FC<TerminalProps> = ({ logs, onExecuteCommand, isPip, onTogglePip, prefix, isSimulation, activeNamespace = 'GLOBAL', currentLang }) => {
  const [input, setInput] = useState('');
  
  // Load initial state from local storage
  const [position, setPosition] = useState(() => {
    const saved = localStorage.getItem('bridge_terminal_pos');
    return saved ? JSON.parse(saved) : { x: window.innerWidth - 650, y: window.innerHeight - 500 };
  });
  const [size, setSize] = useState(() => {
    const saved = localStorage.getItem('bridge_terminal_size');
    return saved ? JSON.parse(saved) : { width: 600, height: 450 };
  });

  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  
  const dragRef = useRef({ startX: 0, startY: 0, startPosX: 0, startPosY: 0 });
  const resizeRef = useRef({ startWidth: 0, startHeight: 0, startX: 0, startY: 0 });
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus management: always target the input when the terminal is interacted with
  const forceFocus = useCallback(() => {
    setTimeout(() => {
      inputRef.current?.focus();
    }, 5);
  }, []);

  // Effect to handle focus on initialization, log updates, and mode toggles
  useEffect(() => {
    forceFocus();
  }, [forceFocus, isPip, logs.length]);

  // Handle Window Resize (keep terminal in bounds if undocked)
  useEffect(() => {
    const handleWindowResize = () => {
      if (isPip) {
        setPosition(prev => ({
          x: Math.min(prev.x, window.innerWidth - 100),
          y: Math.min(prev.y, window.innerHeight - 100)
        }));
      }
    };
    window.addEventListener('resize', handleWindowResize);
    return () => window.removeEventListener('resize', handleWindowResize);
  }, [isPip]);

  // Persistence
  useEffect(() => {
    if (isPip) {
      localStorage.setItem('bridge_terminal_pos', JSON.stringify(position));
      localStorage.setItem('bridge_terminal_size', JSON.stringify(size));
    }
  }, [position, size, isPip]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [logs, isPip]);

  const onMouseDownDrag = (e: React.MouseEvent) => {
    // Only drag if in PIP mode and clicking header/background (not buttons or handles)
    if (!isPip || (e.target as HTMLElement).closest('button') || (e.target as HTMLElement).closest('.resize-handle')) return;
    setIsDragging(true);
    dragRef.current = { startX: e.clientX, startY: e.clientY, startPosX: position.x, startPosY: position.y };
    forceFocus();
  };

  const onMouseDownResize = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsResizing(true);
    resizeRef.current = { 
      startX: e.clientX, 
      startY: e.clientY, 
      startWidth: size.width, 
      startHeight: size.height 
    };
    forceFocus();
  };

  const onMouseMove = useCallback((e: MouseEvent) => {
    if (isDragging) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      setPosition({ x: dragRef.current.startPosX + dx, y: dragRef.current.startPosY + dy });
    }
    if (isResizing) {
      const dw = e.clientX - resizeRef.current.startX;
      const dh = e.clientY - resizeRef.current.startY;
      setSize({ 
        width: Math.max(400, resizeRef.current.startWidth + dw), 
        height: Math.max(300, resizeRef.current.startHeight + dh) 
      });
    }
  }, [isDragging, isResizing]);

  const onMouseUp = useCallback(() => {
    if (isDragging || isResizing) {
      setIsDragging(false);
      setIsResizing(false);
      forceFocus(); // Ensure focus returns after interaction
    }
  }, [isDragging, isResizing, forceFocus]);

  useEffect(() => {
    if (isDragging || isResizing) {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [isDragging, isResizing, onMouseMove, onMouseUp]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onExecuteCommand(input.trim());
      setInput('');
    }
  };

  const styles = isPip ? {
    position: 'fixed' as const,
    left: `${position.x}px`,
    top: `${position.y}px`,
    width: `${size.width}px`,
    height: `${size.height}px`,
    zIndex: 9999,
  } : {};

  return (
    <div 
      style={styles}
      onMouseDown={onMouseDownDrag}
      onClick={forceFocus}
      className={`
        flex flex-col font-mono text-[11px] overflow-hidden transition-all duration-300
        ${isPip ? 'bg-black/95 backdrop-blur-3xl border rounded-[2.5rem] shadow-[0_40px_100px_rgba(0,0,0,0.8)] ring-1 ring-white/10' : 'w-full h-12 bg-zinc-950 rounded-2xl border px-6 flex-row items-center'}
        ${isSimulation ? 'border-orange-500/40 ring-orange-500/10' : 'border-emerald-500/30 ring-emerald-500/5'}
      `}
    >
      {isPip && (
        <div className={`px-8 py-5 border-b flex items-center justify-between shrink-0 select-none cursor-move ${isSimulation ? 'bg-orange-500/10 border-orange-500/20' : 'bg-emerald-500/10 border-emerald-500/20'}`}>
          <div className="flex items-center gap-4">
            <span className={`w-3 h-3 rounded-full ${isSimulation ? 'bg-orange-500 animate-pulse shadow-[0_0_15px_rgba(249,115,22,0.8)]' : 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.8)]'}`}></span>
            <div className="flex flex-col">
              <span className={`text-[10px] font-black uppercase tracking-[0.4em] ${isSimulation ? 'text-orange-400' : 'text-emerald-400'}`}>
                {isSimulation ? 'SIMULATION' : 'PRODUCTION'} TERMINAL
              </span>
              <span className="text-[7px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">{activeNamespace} context</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border ${isSimulation ? 'border-orange-500/40 bg-orange-500/10' : 'border-emerald-500/40 bg-emerald-500/10'}`}>
               <span className={`text-[8px] font-black uppercase tracking-widest ${isSimulation ? 'text-orange-500' : 'text-emerald-500'}`}>
                 {isSimulation ? 'ISOLATED' : 'LIVE'}
               </span>
            </div>
            <button onClick={onTogglePip} className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center hover:bg-white/10 transition-all">
              <i className="fa-solid fa-compress text-xs"></i>
            </button>
          </div>
        </div>
      )}

      <div ref={scrollRef} className={`${isPip ? 'flex-1 p-8 space-y-2' : 'flex-1 flex items-center'} overflow-y-auto scrollbar-hide`}>
        {isPip && logs.map((log) => (
          <div key={log.id} className="flex gap-4 leading-relaxed whitespace-pre-wrap animate-in fade-in slide-in-from-left-2 duration-300">
            <span className="text-slate-800 font-bold shrink-0 opacity-40">[{log.timestamp}]</span>
            <span className={`
              ${log.type === 'error' ? 'text-rose-400 font-bold' : 
                log.type === 'success' ? 'text-emerald-400 font-black' : 
                log.type === 'command' ? (isSimulation ? 'text-orange-400' : 'text-emerald-400') : 'text-slate-300'}
            `}>
              {log.type === 'command' && <span className="mr-3 opacity-50">❯</span>}
              {log.message}
            </span>
          </div>
        ))}
        
        <form onSubmit={handleSubmit} className={`flex items-center gap-4 ${isPip ? 'pt-6 border-t border-white/5 mt-4' : 'w-full'}`}>
          <span className={`${isSimulation ? 'text-orange-500' : 'text-emerald-500'} font-black tracking-widest uppercase`}>❯</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="bg-transparent border-none outline-none text-slate-100 flex-1 focus:ring-0 p-0 font-bold placeholder:text-slate-800 text-[12px]"
            autoFocus
            spellCheck={false}
            placeholder={isSimulation ? "vrawless.execute --sim" : "bridge.sync --live"}
          />
          {!isPip && (
            <div className="flex items-center gap-4">
              <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded border ${isSimulation ? 'border-orange-500/30 text-orange-500' : 'border-emerald-500/30 text-emerald-500'}`}>
                {isSimulation ? 'SIM' : 'LIVE'}
              </span>
              <button onClick={(e) => { e.preventDefault(); onTogglePip(); }} className="p-2 text-slate-700 hover:text-white transition-all">
                <i className="fa-solid fa-terminal text-xs"></i>
              </button>
            </div>
          )}
        </form>
      </div>

      {isPip && (
        <div 
          onMouseDown={onMouseDownResize}
          className="resize-handle absolute bottom-3 right-3 w-8 h-8 cursor-nwse-resize flex items-center justify-center opacity-30 hover:opacity-100 transition-opacity"
        >
          <div className="flex flex-col gap-0.5 items-end">
            <div className="w-4 h-0.5 bg-slate-500 rounded-full rotate-45 transform translate-y-1"></div>
            <div className="w-2 h-0.5 bg-slate-500 rounded-full rotate-45"></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Terminal;
