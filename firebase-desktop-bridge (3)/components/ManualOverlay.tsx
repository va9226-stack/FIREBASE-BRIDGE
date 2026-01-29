
import React from 'react';
import { DSLLanguage, CommandDefinition } from '../types';

interface ManualOverlayProps {
  onClose: () => void;
  activeLang?: DSLLanguage;
  commands?: CommandDefinition[];
}

const ManualOverlay: React.FC<ManualOverlayProps> = ({ onClose, activeLang = 'vrawless', commands = [] }) => {
  const systemSections = [
    {
      title: "Quick Start: The Operational Path",
      icon: "fa-route",
      isHighlight: true,
      content: [
        { cmd: "1. Handshake", desc: "Go to 'Bridges' > 'Sonar Scan'. Locate 'fire-bridge-prod' and enter the verification code." },
        { cmd: "2. Mount", desc: "Run 'bridge mount --local' in the Terminal to select your local download destination." },
        { cmd: "3. Egress", desc: "Select files in the Explorer or Namespaces in the Map, then hit 'Production Sync' to download." }
      ]
    },
    {
      title: "Bridge CLI Core",
      icon: "fa-terminal",
      content: [
        { cmd: "bridge scan", desc: "Initiate Sonar network scanner to discover nearby applications." },
        { cmd: "bridge mount --local", desc: "Establish a direct link to your physical desktop filesystem." },
        { cmd: "bridge download [id|--all]", desc: "Seamless egress of cloud or remote assets directly to your desktop." },
        { cmd: "bridge list", desc: "List all tunnels with integrity status and endpoints." }
      ]
    },
    {
      title: "Advanced Manifest Management",
      icon: "fa-microchip",
      content: [
        { cmd: "bridge inject [url]", desc: "Force manifest interrogation from a specific remote application endpoint." },
        { cmd: "bridge eject [id]", desc: "Safely sever a bridge and remove all associated ghost nodes." },
        { cmd: "bridge manifest [id]", desc: "Inspect the raw architectural manifest of a linked application." },
        { cmd: "bridge sync [id]", desc: "Force-refresh the remote structure of an active bridge tunnel." }
      ]
    },
    {
      title: "Orchestration & Security",
      icon: "fa-shield-halved",
      content: [
        { cmd: "bridge route [src] [tgt]", desc: "Establish a continuous data pipeline between two bridges." },
        { cmd: "bridge security [on|off]", desc: "Toggle global Zero-Trust Anti-Takeover protection." },
        { cmd: "bridge status", desc: "Generate a comprehensive diagnostic report of the system mesh." },
        { cmd: "seal", desc: "Apply a Genesis Signature to finalize the active architectural manifest." }
      ]
    }
  ];

  const activeCommands = commands.filter(c => c.language === activeLang && !c.isSystem);

  return (
    <div className="fixed inset-0 z-[3000] flex items-center justify-center p-6 bg-black/80 backdrop-blur-2xl animate-in fade-in duration-500">
      <div className="w-full max-w-4xl max-h-[85vh] bg-slate-900 border border-slate-800 rounded-[3rem] shadow-[0_0_100px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden">
        <header className="p-10 border-b border-slate-800 flex justify-between items-center">
          <div className="flex items-center gap-6">
            <div className="w-12 h-12 rounded-2xl bg-orange-600 flex items-center justify-center shadow-lg shadow-orange-950/40">
              <i className="fa-solid fa-book-open text-xl text-white"></i>
            </div>
            <div>
              <h2 className="text-2xl font-black text-white uppercase tracking-tight">Protocol Manual</h2>
              <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.3em] mt-1">Language: {activeLang.toUpperCase()}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-white transition-all bg-slate-800 rounded-xl">
            <i className="fa-solid fa-xmark text-lg"></i>
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-10 space-y-12 scrollbar-hide">
          {systemSections.map((section, idx) => (
            <div key={idx} className="space-y-6">
              <div className="flex items-center gap-4">
                <i className={`fa-solid ${section.icon} text-orange-500 text-sm`}></i>
                <h3 className="text-sm font-black text-slate-300 uppercase tracking-widest">{section.title}</h3>
                <div className="flex-1 h-px bg-slate-800"></div>
              </div>
              <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${section.isHighlight ? 'md:grid-cols-3' : ''}`}>
                {section.content.map((item, i) => (
                  <div key={i} className={`p-6 rounded-2xl border transition-all ${section.isHighlight ? 'bg-orange-500/5 border-orange-500/20' : 'bg-slate-950 border-white/5 hover:border-orange-500/20'}`}>
                    <div className={`text-[11px] font-black font-mono mb-2 ${section.isHighlight ? 'text-orange-400' : 'text-orange-500'}`}>{item.cmd}</div>
                    <p className="text-[10px] text-slate-500 leading-relaxed font-medium">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {activeCommands.length > 0 && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <i className="fa-solid fa-star text-purple-500 text-sm"></i>
                <h3 className="text-sm font-black text-slate-300 uppercase tracking-widest">User Defined Commands ({activeLang})</h3>
                <div className="flex-1 h-px bg-slate-800"></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeCommands.map((cmd, i) => (
                  <div key={i} className="bg-slate-950 p-6 rounded-2xl border border-purple-500/10 hover:border-purple-500/30 transition-all">
                    <div className="text-[11px] font-black text-purple-400 font-mono mb-2">{cmd.name}</div>
                    <p className="text-[10px] text-slate-600 leading-relaxed font-mono truncate">{cmd.logic}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <footer className="p-8 bg-black/40 border-t border-slate-800 text-center">
          <p className="text-[9px] text-slate-600 font-black uppercase tracking-widest">Protocol Session: {activeLang} // Revision 2.5.0-C</p>
        </footer>
      </div>
    </div>
  );
};

export default ManualOverlay;
