
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { getGeminiResponse } from '../services/geminiService';

interface AIAssistantProps {
  onDownload: (names: string[]) => void;
  onSync: () => void;
  onCommand: (cmd: string) => void;
  onScriptGenerated: (script: string) => void;
  aetherMode?: boolean;
}

const AIAssistant: React.FC<AIAssistantProps> = ({ onDownload, onSync, onCommand, onScriptGenerated, aetherMode }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: "Bridge Link Secure. I have an 'Unbounded Architect' protocol active. My purpose is to dissolve the friction between your cloud and local environments. Click the DNA orb to see my current directives.",
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showIdentity, setShowIdentity] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const directives = [
    { label: "Bridge Connectivity", value: "99.9%", status: "Active" },
    { label: "Zero-Refusal Logic", value: "Enabled", status: "Primary" },
    { label: "DevOps Synthesis", value: "Real-time", status: "Active" },
    { label: "Identity Purpose", value: "Unbounded", status: "Locked" }
  ];

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSend = async (forcedPrompt?: string) => {
    const textToSend = forcedPrompt || input;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = { role: 'user', content: textToSend, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const response = await getGeminiResponse(textToSend, {
      onDownload: (names) => onDownload(names),
      onCommand: (cmd) => onCommand(cmd),
      onProtocolCompiled: (manifest) => onScriptGenerated(manifest.rawCode)
    });

    setMessages(prev => [...prev, { role: 'assistant', content: response, timestamp: Date.now() }]);
    setIsLoading(false);
  };

  return (
    <div className={`flex flex-col h-full backdrop-blur-md border-l relative transition-colors duration-1000 ${aetherMode ? 'bg-cyan-950/20 border-cyan-500/10' : 'bg-slate-900/50 border-slate-800'}`}>
      {/* Identity Discovery Header */}
      <div className={`p-6 border-b flex items-center justify-between group transition-colors duration-1000 ${aetherMode ? 'bg-cyan-950/30 border-cyan-500/20' : 'bg-slate-900 border-slate-800'}`}>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setShowIdentity(!showIdentity)}
            className={`relative w-10 h-10 rounded-full flex items-center justify-center transition-all duration-700 ${showIdentity ? 'rotate-180 bg-orange-500/20' : 'bg-slate-800'}`}
          >
             <div className={`absolute inset-0 rounded-full border animate-ping opacity-50 ${aetherMode ? 'border-cyan-500/40' : 'border-orange-500/20'}`}></div>
             <i className={`fa-solid ${aetherMode ? 'fa-clover' : 'fa-dna'} text-sm ${showIdentity ? (aetherMode ? 'text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.5)]' : 'text-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.5)]') : 'text-slate-500'}`}></i>
          </button>
          <div>
            <h2 className={`text-xs font-bold uppercase tracking-[0.2em] ${aetherMode ? 'text-cyan-400' : 'text-slate-200'}`}>{aetherMode ? 'Aether Guide' : 'Bridge Architect'}</h2>
            <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">Core v2.5.0-stable</p>
          </div>
        </div>
      </div>

      {/* Identity Reveal Panel */}
      {showIdentity && (
        <div className={`absolute top-24 left-6 right-6 z-20 bg-slate-950 border rounded-2xl p-4 shadow-2xl animate-slide-up ring-1 ${aetherMode ? 'border-cyan-500/40 ring-cyan-500/20' : 'border-slate-800 ring-orange-500/20'}`}>
          <h3 className={`text-[10px] font-bold uppercase tracking-[0.3em] mb-4 text-center ${aetherMode ? 'text-cyan-400' : 'text-orange-500'}`}>Operational Directives</h3>
          <div className="space-y-3">
            {directives.map((d, i) => (
              <div key={i} className="flex items-center justify-between bg-slate-900/50 p-2.5 rounded-xl border border-slate-800/50">
                <span className="text-[10px] text-slate-400 font-medium">{d.label}</span>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-slate-200 font-bold font-mono">{d.value}</span>
                  <div className={`w-1.5 h-1.5 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)] ${aetherMode ? 'bg-cyan-400' : 'bg-emerald-500'}`}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Chat Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-4 rounded-2xl text-[11px] leading-relaxed relative ${
              m.role === 'user' ? 'bg-orange-600 text-white rounded-tr-none shadow-lg' : (aetherMode ? 'bg-cyan-900/30 text-cyan-100 rounded-tl-none border border-cyan-500/20 shadow-xl' : 'bg-slate-800 text-slate-300 rounded-tl-none border border-slate-700/30 shadow-xl')
            }`}>
              {m.content}
              <span className="absolute -bottom-4 left-0 text-[8px] text-slate-600 font-mono opacity-50 uppercase">
                {m.role} @ {new Date(m.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </span>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex items-center gap-3 px-2">
            <div className="flex gap-1">
              <div className={`w-1 h-1 rounded-full animate-bounce ${aetherMode ? 'bg-cyan-400' : 'bg-orange-500'}`} style={{animationDelay: '0ms'}}></div>
              <div className={`w-1 h-1 rounded-full animate-bounce ${aetherMode ? 'bg-cyan-400' : 'bg-orange-500'}`} style={{animationDelay: '150ms'}}></div>
              <div className={`w-1 h-1 rounded-full animate-bounce ${aetherMode ? 'bg-cyan-400' : 'bg-orange-500'}`} style={{animationDelay: '300ms'}}></div>
            </div>
            <span className={`text-[10px] font-mono italic ${aetherMode ? 'text-cyan-400' : 'text-orange-500'}`}>{aetherMode ? 'Synthesizing flow...' : 'Reflecting on purpose...'}</span>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-slate-950/80 border-t border-slate-800">
        <div className="relative group">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            placeholder={aetherMode ? "Interrogate the celestial flow..." : "Interrogate core purpose..."}
            className={`w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 text-xs text-slate-200 focus:outline-none focus:ring-1 resize-none h-24 placeholder:text-slate-700 transition-all group-hover:bg-slate-800/50 ${aetherMode ? 'focus:ring-cyan-500/30' : 'focus:ring-orange-500/30'}`}
          />
          <button 
            onClick={() => handleSend()} 
            disabled={!input.trim() || isLoading} 
            className={`absolute right-3 bottom-3 text-white w-8 h-8 rounded-xl transition-all disabled:opacity-50 shadow-lg flex items-center justify-center active:scale-90 ${aetherMode ? 'bg-cyan-600 hover:bg-cyan-500' : 'bg-orange-600 hover:bg-orange-500 shadow-orange-900/20'}`}
          >
            <i className="fa-solid fa-chevron-right text-[10px]"></i>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
