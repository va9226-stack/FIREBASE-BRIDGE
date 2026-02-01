
import React, { useState, useMemo } from 'react';
import { FirebaseNode, FirebaseNodeType, IntegrationLink, LocalFile } from '../types';

interface ExplorerProps {
  storage: FirebaseNode[];
  firestore: FirebaseNode[];
  integrations: IntegrationLink[];
  localMirror: LocalFile[];
  onAction: (node: FirebaseNode, action: 'edit' | 'download') => void;
  onUpload: (files: FileList) => void;
  onUpdateNode: (id: string, updates: any) => void;
  onAddNode: (type: FirebaseNodeType) => void;
  isSimulation: boolean;
  selectedNodeId: string | null;
  onSelectNode: (node: FirebaseNode) => void;
  isOpen?: boolean;
  onClose?: () => void;
  aetherMode?: boolean;
}

const Explorer: React.FC<ExplorerProps> = ({ 
  storage, 
  firestore, 
  integrations,
  localMirror,
  onAction, 
  onUpload, 
  onAddNode,
  isSimulation, 
  selectedNodeId, 
  onSelectNode, 
  isOpen, 
  onClose,
  aetherMode
}) => {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<'all' | 'mirror' | 'substrate' | 'aether' | 'analytics'>('all');
  const [expandedNamespaces, setExpandedNamespaces] = useState<Set<string>>(new Set(['CORE_INFRA', 'MEDIA_SYSTEM', 'VOID', 'AETHER']));

  const nodesByNamespace = useMemo(() => {
    const groups: Record<string, FirebaseNode[]> = {};
    const flatten = (nodes: FirebaseNode[]) => {
      nodes.forEach(node => {
        if (node.type !== FirebaseNodeType.FOLDER && node.type !== FirebaseNodeType.COLLECTION) {
          const ns = node.organizerWord || 'UNCLASSIFIED';
          if (!groups[ns]) groups[ns] = [];
          groups[ns].push(node);
        }
        if (node.children) flatten(node.children);
      });
    };
    flatten([...storage, ...firestore]);
    return groups;
  }, [storage, firestore]);

  const ghostNodes = useMemo(() => {
    const ghosts: FirebaseNode[] = [];
    const findGhosts = (nodes: FirebaseNode[]) => {
      nodes.forEach(n => {
        if (n.isGhost) ghosts.push(n);
        if (n.children) findGhosts(n.children);
      });
    };
    findGhosts([...storage, ...firestore]);
    return ghosts;
  }, [storage, firestore]);

  const celestialNodes = useMemo(() => {
    const celestials: FirebaseNode[] = [];
    const findCelestials = (nodes: FirebaseNode[]) => {
      nodes.forEach(n => {
        if (n.isCelestial) celestials.push(n);
        if (n.children) findCelestials(n.children);
      });
    };
    findCelestials([...storage, ...firestore]);
    return celestials;
  }, [storage, firestore]);

  const toggleNamespace = (ns: string) => {
    const next = new Set(expandedNamespaces);
    if (next.has(ns)) next.delete(ns); else next.add(ns);
    setExpandedNamespaces(next);
  };

  const getNodeIcon = (node: FirebaseNode) => {
    if (node.type === FirebaseNodeType.OCTAGON) return 'fa-shapes text-cyan-400';
    if (node.isCelestial) return 'fa-clover text-cyan-400';
    if (node.isGhost) return 'fa-ghost text-purple-500';
    switch (node.type) {
      case FirebaseNodeType.FILE: return 'fa-file-code text-slate-500';
      case FirebaseNodeType.PROTOCOL: return 'fa-scroll text-orange-500';
      case FirebaseNodeType.INTENT: return 'fa-brain text-purple-500';
      case FirebaseNodeType.DOCUMENT: return 'fa-file-lines text-slate-400';
      default: return 'fa-cube text-blue-500';
    }
  };

  return (
    <div className={`fixed md:relative inset-y-0 left-0 z-[201] md:z-auto flex h-full border-r border-white/5 bg-slate-900/60 w-[300px] flex-col overflow-hidden transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} backdrop-blur-xl`}>
      <div className="p-6 border-b border-white/5">
        <div className="flex items-center justify-between mb-4">
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Architectural Registry</span>
          <button onClick={onClose} className="md:hidden text-slate-500"><i className="fa-solid fa-xmark"></i></button>
        </div>
        <div className="flex bg-slate-950 p-1 rounded-xl gap-1 overflow-x-auto scrollbar-hide">
           <button onClick={() => setActiveTab('all')} className={`flex-1 min-w-[40px] py-1.5 text-[8px] font-black uppercase rounded-lg transition-all ${activeTab === 'all' ? 'bg-slate-800 text-white' : 'text-slate-600'}`}>Cloud</button>
           <button onClick={() => setActiveTab('mirror')} className={`flex-1 min-w-[40px] py-1.5 text-[8px] font-black uppercase rounded-lg transition-all ${activeTab === 'mirror' ? 'bg-emerald-600 text-white' : 'text-slate-600'}`}>Mirror</button>
           <button onClick={() => setActiveTab('substrate')} className={`flex-1 min-w-[40px] py-1.5 text-[8px] font-black uppercase rounded-lg transition-all ${activeTab === 'substrate' ? 'bg-purple-900/50 text-purple-400' : 'text-slate-600'}`}>HADES</button>
           <button onClick={() => setActiveTab('aether')} className={`flex-1 min-w-[40px] py-1.5 text-[8px] font-black uppercase rounded-lg transition-all ${activeTab === 'aether' ? 'bg-cyan-900/50 text-cyan-400' : 'text-slate-600'}`}>AETHER</button>
           <button onClick={() => setActiveTab('analytics')} className={`flex-1 min-w-[40px] py-1.5 text-[8px] font-black uppercase rounded-lg transition-all ${activeTab === 'analytics' ? 'bg-amber-600 text-white' : 'text-slate-600'}`}>Stats</button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {activeTab === 'all' ? (
          (Object.entries(nodesByNamespace) as [string, FirebaseNode[]][]).filter(([ns]) => (ns !== 'VOID' && ns !== 'AETHER') || isSimulation || aetherMode).map(([ns, nodes]) => (
            <div key={ns} className="mb-1">
              <button onClick={() => toggleNamespace(ns)} className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition-all ${expandedNamespaces.has(ns) ? 'bg-slate-800/20' : 'hover:bg-slate-800/10'}`}>
                <div className="flex items-center gap-3">
                  <i className={`fa-solid ${expandedNamespaces.has(ns) ? 'fa-chevron-down' : 'fa-chevron-right'} text-[8px] text-slate-600 w-2`}></i>
                  <span className={`text-[10px] font-black uppercase tracking-widest ${ns === 'VOID' ? 'text-purple-500' : (ns === 'AETHER' ? 'text-cyan-400' : 'text-slate-400')}`}>{ns}</span>
                </div>
              </button>
              {expandedNamespaces.has(ns) && (
                <div className="mt-1 ml-4 space-y-0.5 border-l border-slate-800/50 pl-2">
                  {nodes.map(node => (
                    <div key={node.id} onClick={() => onSelectNode(node)} className={`group flex items-center justify-between px-3 py-1.5 hover:bg-slate-800/30 cursor-pointer rounded-lg transition-all ${selectedNodeId === node.id ? 'bg-slate-800/50 text-white' : 'text-slate-500'}`}>
                      <div className="flex items-center gap-3 overflow-hidden">
                        <i className={`fa-solid ${getNodeIcon(node)} text-[10px]`}></i>
                        <span className="text-[11px] font-medium truncate">{node.name}</span>
                      </div>
                      {!node.isLocked && <button onClick={(e) => { e.stopPropagation(); onAction(node, 'download'); }} className="p-1 opacity-0 group-hover:opacity-100 hover:text-emerald-500"><i className="fa-solid fa-download text-[9px]"></i></button>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        ) : activeTab === 'mirror' ? (
          <div className="space-y-4 p-2">
            {localMirror.length === 0 ? <div className="text-center py-20 opacity-20"><p className="text-[9px] font-black uppercase">Not Mounted</p></div> : 
            localMirror.map(file => (
              <div key={file.name} className="flex items-center justify-between px-3 py-2 bg-slate-950/40 border border-white/5 rounded-xl hover:border-emerald-500/30 transition-all group">
                 <div className="flex items-center gap-3"><i className={`fa-solid ${file.kind === 'directory' ? 'fa-folder text-emerald-500/60' : 'fa-file text-slate-600'} text-[10px]`}></i><span className="text-[10px] font-mono text-slate-300 truncate w-32">{file.name}</span></div>
                 <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/40 group-hover:bg-emerald-500"></div>
              </div>
            ))}
          </div>
        ) : activeTab === 'substrate' ? (
          <div className="space-y-4 p-2 animate-in fade-in duration-500">
             <h4 className="text-[10px] font-black text-purple-500 uppercase tracking-widest px-3">HADES PROTOCOL</h4>
             {ghostNodes.map(node => (
               <div key={node.id} onClick={() => onSelectNode(node)} className="flex items-center gap-3 px-3 py-3 bg-purple-950/10 border border-purple-500/20 rounded-xl group hover:bg-purple-500/20 transition-all cursor-pointer">
                  <i className="fa-solid fa-ghost text-purple-500"></i>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-white uppercase tracking-widest aberration">{node.name}</span>
                    <span className="text-[7px] text-purple-400 font-mono uppercase">State: NULL</span>
                  </div>
               </div>
             ))}
             {ghostNodes.length === 0 && <div className="text-center py-20 opacity-20 text-[9px] font-black uppercase">The void is silent.</div>}
          </div>
        ) : activeTab === 'aether' ? (
          <div className="space-y-4 p-2 animate-in fade-in duration-500">
             <h4 className="text-[10px] font-black text-cyan-400 uppercase tracking-widest px-3">AETHER REGISTRY</h4>
             {celestialNodes.map(node => (
               <div key={node.id} onClick={() => onSelectNode(node)} className="flex items-center gap-3 px-3 py-3 bg-cyan-950/10 border border-cyan-500/20 rounded-xl group hover:bg-cyan-500/20 transition-all cursor-pointer">
                  <i className={`fa-solid ${node.type === FirebaseNodeType.OCTAGON ? 'fa-shapes' : 'fa-clover'} text-cyan-400`}></i>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-white uppercase tracking-widest">{node.name}</span>
                    <span className="text-[7px] text-cyan-400 font-mono uppercase">State: CELESTIAL</span>
                  </div>
               </div>
             ))}
             {celestialNodes.length === 0 && <div className="text-center py-20 opacity-20 text-[9px] font-black uppercase">Flow not established.</div>}
          </div>
        ) : (
          <div className="space-y-4 p-2 animate-in fade-in duration-500">
             <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-widest px-3">BRIDGE ANALYTICS</h4>
             
             <div className="bg-amber-950/10 border border-amber-500/20 rounded-xl p-4">
               <div className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-2">Total Nodes</div>
               <div className="text-2xl font-black text-white">{Object.values(nodesByNamespace).flat().length}</div>
             </div>

             <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4">
               <div className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-2">Namespaces</div>
               <div className="text-2xl font-black text-white">{Object.keys(nodesByNamespace).length}</div>
             </div>

             <div className="bg-purple-950/10 border border-purple-500/20 rounded-xl p-4">
               <div className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-2">Ghost Nodes</div>
               <div className="text-2xl font-black text-purple-400">{ghostNodes.length}</div>
             </div>

             <div className="bg-cyan-950/10 border border-cyan-500/20 rounded-xl p-4">
               <div className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-2">Celestial Nodes</div>
               <div className="text-2xl font-black text-cyan-400">{celestialNodes.length}</div>
             </div>

             <div className="bg-emerald-950/10 border border-emerald-500/20 rounded-xl p-4">
               <div className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-2">Local Mirror</div>
               <div className="text-2xl font-black text-emerald-400">{localMirror.length} <span className="text-xs text-slate-600">files</span></div>
             </div>

             <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4">
               <div className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-3">Node Distribution</div>
               <div className="space-y-2">
                 {Object.entries(nodesByNamespace).slice(0, 5).map(([ns, nodes]) => (
                   <div key={ns} className="flex items-center justify-between">
                     <span className="text-[9px] font-mono text-slate-400 uppercase">{ns}</span>
                     <div className="flex items-center gap-2">
                       <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                         <div 
                           className="h-full bg-amber-500 rounded-full" 
                           style={{ width: `${Math.min(100, (nodes.length / Math.max(...Object.values(nodesByNamespace).map(n => n.length))) * 100)}%` }}
                         ></div>
                       </div>
                       <span className="text-[9px] font-black text-white w-4 text-right">{nodes.length}</span>
                     </div>
                   </div>
                 ))}
               </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Explorer;
