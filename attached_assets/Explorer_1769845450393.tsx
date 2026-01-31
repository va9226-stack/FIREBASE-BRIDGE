import React, { useState, useMemo } from 'react';
import { FirebaseNode, FirebaseNodeType, IntegrationLink, LocalFile } from '../types';

interface ExplorerProps {
  storage: FirebaseNode[];
  firestore: FirebaseNode[];
  integrations: IntegrationLink[];
  localMirror: LocalFile[];
  onAction: (node: FirebaseNode, action: 'edit' | 'download' | 'sync') => void;
  onUpload: (files: FileList) => void;
  onUpdateNode: (id: string, updates: any) => void;
  onAddNode: (type: FirebaseNodeType) => void;
  isSimulation: boolean;
  selectedNodeId: string | null;
  onSelectNode: (node: FirebaseNode) => void;
  onMountDesktop: () => void;
  isMounted: boolean;
  mountedPath: string | null;
  isOpen?: boolean;
  onClose?: () => void;
  aetherMode?: boolean;
}

const Explorer: React.FC<ExplorerProps> = ({ 
  storage, firestore, localMirror, onAction, 
  selectedNodeId, onSelectNode, onMountDesktop, 
  isMounted, mountedPath, isOpen, onClose, aetherMode 
}) => {
  const [activeTab, setActiveTab] = useState<'cloud' | 'mirror'>('cloud');
  const [expandedNamespaces, setExpandedNamespaces] = useState<Set<string>>(new Set(['CORE_INFRA', 'MEDIA_SYSTEM', 'AETHER']));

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

  const getNodeIcon = (node: FirebaseNode) => {
    if (node.type === FirebaseNodeType.OCTAGON) return 'fa-shapes text-cyan-400';
    if (node.isCelestial) return 'fa-clover text-cyan-400';
    switch (node.type) {
      case FirebaseNodeType.FILE: return 'fa-file-code text-slate-400';
      case FirebaseNodeType.PROTOCOL: return 'fa-scroll text-orange-500';
      case FirebaseNodeType.DOCUMENT: return 'fa-file-lines text-slate-500';
      default: return 'fa-cube text-blue-500';
    }
  };

  return (
    <div className={`fixed md:relative inset-y-0 left-0 z-[201] md:z-auto flex h-full border-r border-white/5 bg-slate-900/60 w-[300px] flex-col overflow-hidden transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} backdrop-blur-xl`}>
      <div className="p-6 border-b border-white/5">
        <div className="flex items-center justify-between mb-6">
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Bridged Registry</span>
          {onClose && <button onClick={onClose} className="md:hidden text-slate-500"><i className="fa-solid fa-xmark"></i></button>}
        </div>
        
        <div className="space-y-4">
          <button 
            onClick={onMountDesktop}
            className={`w-full py-3 px-4 rounded-xl flex items-center justify-between transition-all group ${isMounted ? 'bg-emerald-500/10 border border-emerald-500/30' : 'bg-slate-800 border border-white/5 hover:border-orange-500/30'}`}
          >
            <div className="flex items-center gap-3 text-left">
               <i className={`fa-solid ${isMounted ? 'fa-computer text-emerald-400' : 'fa-folder-plus text-slate-500'}`}></i>
               <div>
                  <p className={`text-[10px] font-black uppercase ${isMounted ? 'text-emerald-400' : 'text-slate-300'}`}>
                    {isMounted ? 'Conduit Active' : 'Mount Desktop'}
                  </p>
                  <p className="text-[8px] text-slate-500 truncate w-32 uppercase font-mono">
                    {isMounted ? mountedPath : 'Mirror Root Not Set'}
                  </p>
               </div>
            </div>
            {isMounted && <i className="fa-solid fa-circle-check text-emerald-500 text-[10px] animate-pulse"></i>}
          </button>

          <div className="flex bg-slate-950 p-1 rounded-xl gap-1">
            <button onClick={() => setActiveTab('cloud')} className={`flex-1 py-1.5 text-[8px] font-black uppercase rounded-lg transition-all ${activeTab === 'cloud' ? 'bg-slate-800 text-white shadow-lg' : 'text-slate-600'}`}>Cloud</button>
            <button onClick={() => setActiveTab('mirror')} className={`flex-1 py-1.5 text-[8px] font-black uppercase rounded-lg transition-all ${activeTab === 'mirror' ? 'bg-slate-800 text-white shadow-lg' : 'text-slate-600'}`}>Mirror</button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4 scrollbar-hide">
        {activeTab === 'cloud' ? (
          Object.entries(nodesByNamespace).map(([ns, nodes]) => (
            <div key={ns} className="space-y-1">
              <button 
                onClick={() => {
                  const next = new Set(expandedNamespaces);
                  if (next.has(ns)) next.delete(ns); else next.add(ns);
                  setExpandedNamespaces(next);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition-all ${expandedNamespaces.has(ns) ? 'bg-slate-800/20' : 'hover:bg-white/5'}`}
              >
                <div className="flex items-center gap-3">
                  <i className={`fa-solid ${expandedNamespaces.has(ns) ? 'fa-chevron-down' : 'fa-chevron-right'} text-[8px] text-slate-600 w-2`}></i>
                  <span className={`text-[10px] font-black uppercase tracking-widest ${ns === 'AETHER' ? 'text-cyan-400' : 'text-slate-400'}`}>{ns}</span>
                </div>
                <button 
                  /* Fix: Cast 'nodes' to FirebaseNode[] to access its elements safely */
                  onClick={(e) => { e.stopPropagation(); onAction((nodes as FirebaseNode[])[0], 'sync'); }}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:text-emerald-500 transition-opacity"
                >
                  <i className="fa-solid fa-cloud-arrow-down text-[9px]"></i>
                </button>
              </button>
              
              {expandedNamespaces.has(ns) && (
                <div className="ml-4 pl-2 border-l border-slate-800/50 space-y-0.5">
                  {/* Fix: Explicitly cast 'nodes' as FirebaseNode[] to resolve 'unknown' type error when calling .map() */}
                  {(nodes as FirebaseNode[]).map(node => (
                    <div 
                      key={node.id} 
                      onClick={() => onSelectNode(node)}
                      className={`group flex items-center justify-between px-3 py-2 cursor-pointer rounded-lg transition-all ${selectedNodeId === node.id ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-white/5'}`}
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <i className={`fa-solid ${getNodeIcon(node)} text-[10px]`}></i>
                        <span className="text-[11px] font-medium truncate">{node.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {isMounted && <div className={`w-1 h-1 rounded-full ${localMirror.some(m => m.name === node.name) ? 'bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.8)]' : 'bg-slate-800'}`}></div>}
                        <button onClick={(e) => { e.stopPropagation(); onAction(node, 'download'); }} className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-white transition-opacity">
                          <i className="fa-solid fa-download text-[9px]"></i>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="space-y-3">
             <h4 className="text-[9px] font-black text-slate-500 uppercase tracking-widest px-3 mb-4">Desktop Mirror Contents</h4>
             {!isMounted ? (
                <div className="text-center py-20 opacity-20 flex flex-col items-center gap-4">
                  <i className="fa-solid fa-plug-circle-xmark text-4xl"></i>
                  <p className="text-[10px] font-black uppercase tracking-widest">Mirror Not Linked</p>
                </div>
             ) : localMirror.length === 0 ? (
                <div className="text-center py-20 opacity-10">
                  <p className="text-[9px] font-black uppercase">Local Directory Empty</p>
                </div>
             ) : (
               localMirror.map(file => (
                 <div key={file.name} className="flex items-center justify-between px-4 py-3 bg-slate-950/40 border border-white/5 rounded-2xl group hover:border-emerald-500/30 transition-all">
                    <div className="flex items-center gap-3 overflow-hidden">
                       <i className={`fa-solid ${file.kind === 'directory' ? 'fa-folder text-emerald-500/50' : 'fa-file text-slate-600'} text-[10px]`}></i>
                       <span className="text-[11px] font-mono text-slate-300 truncate">{file.name}</span>
                    </div>
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                 </div>
               ))
             )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Explorer;