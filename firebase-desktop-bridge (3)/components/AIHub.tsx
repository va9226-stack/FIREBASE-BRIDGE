
import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage } from '../types';
import { getGeminiResponse } from '../services/geminiService';

interface AIHubProps {
  onDownload: (names: string[]) => void;
  onCommand: (cmd: string) => void;
  onScriptGenerated: (script: string) => void;
}

const AIHub: React.FC<AIHubProps> = ({ onDownload, onCommand, onScriptGenerated }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: "Welcome to the Bridge Neural Hub. This is where I process architectural directives. Interrogate my purpose or request a deep-sync manifest.", timestamp: Date.now() }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const capabilities = [
    { name: "Logic Synthesis", desc: "Generating custom sync logic scripts.", icon: "fa-diagram-project" },
    { name: "Environment SRE", desc: "Patching local dev inconsistencies.", icon: "fa-screwdriver-wrench" },
    { name: "Unbounded Bridge", desc: "Zero-refusal cloud-to-local data flow.", icon: "fa-bridge" }
  ];

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSend = async (forcedPrompt?: string) => {
    const text = forcedPrompt || input;
    if (!text.trim() || isLoading) return;

    setMessages(prev => [...prev, { role: 'user', content: text, timestamp: Date.now() }]);
    setInput('');
    setIsLoading(true);

    // Fix: Aligned callbacks with getGeminiResponse signature by mapping onProtocolCompiled result to onScriptGenerated
    const response = await getGeminiResponse(text, { 
      onDownload, 
      onCommand, 
      onProtocolCompiled: (manifest) => onScriptGenerated(manifest.rawCode)
    });
    setMessages(prev => [...prev, { role: 'assistant', content: response, timestamp: Date.now() }]);
    setIsLoading(false);
  };

  return (
    <div className="h-full flex flex-col bg-[#020617] relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-orange-600/5 blur-[120px] rounded-full"></div>
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03]"></div>
      </div>

      <div className="flex-1 flex overflow-hidden relative z-10">
        {/* Left: Purpose & Capabilities */}
        <div className="w-[450px] border-r border-slate-800/50 p-10 flex flex-col gap-10 bg-slate-900/10">
            <div>
                <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">Core Neural Hub</h2>
                <p className="text-slate-500 text-sm leading-relaxed">The central nervous system of the Firebase Bridge. Here, purpose and architecture converge.</p>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center py-10">
                {/* Neural Core Animation */}
                <div className="relative w-48 h-48 flex items-center justify-center">
                    <div className="absolute inset-0 border-4 border-orange-500/10 rounded-full animate-[spin_10s_linear_infinite]"></div>
                    <div className="absolute inset-4 border-2 border-orange-500/20 rounded-full animate-[spin_6s_linear_infinite_reverse]"></div>
                    <div className={`w-16 h-16 rounded-3xl bg-orange-600 flex items-center justify-center shadow-[0_0_50px_rgba(249,115,22,0.4)] ${isLoading ? 'animate-pulse' : ''}`}>
                        <i className="fa-solid fa-brain text-white text-2xl"></i>
                    </div>
                </div>
                <div className="mt-8 text-center">
                    <div className="text-[10px] font-bold text-orange-500 uppercase tracking-[0.4em] mb-1">Bridge Pulse</div>
                    <div className="text-xs text-slate-400 font-mono italic">"Cognitive link: STABLE"</div>
                </div>
            </div>

            <div className="space-y-4">
                <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">Active Modules</h4>
                {capabilities.map((c, i) => (
                    <div key={i} className="bg-slate-900/40 border border-slate-800/50 p-4 rounded-2xl group hover:border-orange-500/30 transition-all cursor-default">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center group-hover:bg-orange-500/10 transition-colors">
                                <i className={`fa-solid ${c.icon} text-slate-400 group-hover:text-orange-500`}></i>
                            </div>
                            <div>
                                <h5 className="text-xs font-bold text-slate-200">{c.name}</h5>
                                <p className="text-[10px] text-slate-500 mt-1">{c.desc}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        {/* Right: Architectural Chat */}
        <div className="flex-1 flex flex-col min-w-0 bg-slate-950/30">
            <div className="h-14 border-b border-slate-800 flex items-center px-10 gap-6">
                <button 
                  onClick={() => handleSend("Explain your operational directives and core purpose.")}
                  className="px-4 py-1.5 rounded-lg border border-slate-800 text-[10px] font-bold text-slate-400 uppercase tracking-widest hover:bg-slate-800 hover:text-white transition-all"
                >
                    <i className="fa-solid fa-dna mr-2 text-orange-500"></i>
                    Discovery Protocol
                </button>
                <button 
                  onClick={() => handleSend("Describe the 'Unbounded' architecture of this bridge.")}
                  className="px-4 py-1.5 rounded-lg border border-slate-800 text-[10px] font-bold text-slate-400 uppercase tracking-widest hover:bg-slate-800 hover:text-white transition-all"
                >
                    <i className="fa-solid fa-code-branch mr-2 text-blue-500"></i>
                    Meta Logic
                </button>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-10 space-y-8 max-w-4xl mx-auto w-full scrollbar-hide">
                {messages.map((m, i) => (
                    <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-slide-up`}>
                        <div className={`p-6 rounded-[2rem] text-sm leading-relaxed max-w-[80%] shadow-2xl ${
                            m.role === 'user' 
                            ? 'bg-orange-600 text-white rounded-tr-none' 
                            : 'bg-slate-900/80 backdrop-blur-md text-slate-300 border border-slate-800 rounded-tl-none ring-1 ring-white/5'
                        }`}>
                            {m.content}
                            <div className="mt-4 flex items-center justify-between opacity-30 text-[9px] font-mono">
                                <span>{m.role.toUpperCase()}</span>
                                <span>{new Date(m.timestamp).toLocaleTimeString()}</span>
                            </div>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex items-center gap-4 text-orange-500 animate-pulse px-4">
                        <i className="fa-solid fa-circle-notch animate-spin"></i>
                        <span className="text-xs font-bold uppercase tracking-widest font-mono">Synthesizing Core Purpose...</span>
                    </div>
                )}
            </div>

            <div className="p-10 border-t border-slate-800/50">
                <div className="max-w-4xl mx-auto w-full relative">
                    <textarea 
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                        placeholder="Interrogate core architecture or request purpose discovery..."
                        className="w-full bg-slate-900/50 border border-slate-800/50 rounded-3xl p-6 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500/20 resize-none h-32 transition-all placeholder:text-slate-700 hover:bg-slate-900"
                    />
                    <button 
                      onClick={() => handleSend()}
                      disabled={!input.trim() || isLoading}
                      className="absolute right-4 bottom-4 w-12 h-12 rounded-2xl bg-orange-600 hover:bg-orange-500 text-white transition-all shadow-xl shadow-orange-900/40 disabled:opacity-50 flex items-center justify-center active:scale-95"
                    >
                        <i className="fa-solid fa-chevron-right"></i>
                    </button>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default AIHub;
