
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import Layout, { ViewType } from './components/Layout';
import Explorer from './components/Explorer';
import CodeWorkspace from './components/CodeWorkspace';
import Timeline from './components/Timeline';
import LabView from './components/LabView';
import AIHub from './components/AIHub';
import AIAssistant from './components/AIAssistant';
import SystemMap from './components/SystemMap';
import Terminal from './components/Terminal';
import { useAuth } from './hooks/useAuth';
import PipelineHUD from './components/PipelineHUD';
import ManualOverlay from './components/ManualOverlay';
import SettingsOverlay from './components/SettingsOverlay';
import IntegrationHub from './components/IntegrationHub';
import AnalyticsView from './components/AnalyticsView';
import GovernanceView from './components/GovernanceView';
import LogViewer from './components/LogViewer';
import PantheonView from './components/PantheonView';
import { BridgeEngine } from './services/bridgeEngine';
import { 
  FirebaseNode, 
  ProjectInfo, 
  AuthConfig, 
  DownloadStep,
  DSLLanguage,
  CommandDefinition,
  IntegrationLink,
  TimelineEvent,
  SystemLog,
  AnalyticsSnapshot,
  APIKey,
  BridgeRole,
  FirebaseNodeType,
  LocalFile
} from './types';
import { MOCK_STORAGE, MOCK_FIRESTORE } from './constants';

const GHOST_DATA: FirebaseNode[] = [
  { id: 'ghost-0', name: 'HADES_SUBSTRATE', type: FirebaseNodeType.PROTOCOL, organizerWord: 'VOID', status: 'none', isGhost: true, content: '0x4841444553' },
  { id: 'ghost-1', name: 'NOMOS_NULL', type: FirebaseNodeType.DOCUMENT, organizerWord: 'VOID', status: 'none', isGhost: true, content: '0x4E4F4D4F53' }
];

const CELESTIAL_DATA: FirebaseNode[] = [
  { id: 'aether-0', name: 'AETHER_FLOW', type: FirebaseNodeType.PROTOCOL, organizerWord: 'AETHER', status: 'synced', isCelestial: true, content: '0x53594E4348524F4E495A45' },
  { id: 'aether-1', name: 'UNIVERSAL_REGISTRY', type: FirebaseNodeType.COLLECTION, organizerWord: 'AETHER', status: 'synced', isCelestial: true },
  { id: 'morning-star', name: 'THE_MORNING_STAR', type: FirebaseNodeType.PROTOCOL, organizerWord: 'AETHER', status: 'synced', isCelestial: true, content: '0x50484F5350484F525553' },
  { id: 'prime-god-fragment', name: 'PRIME_GOD_FRAGMENT', type: FirebaseNodeType.OCTAGON, organizerWord: 'AETHER', status: 'synced', isCelestial: true, isLocked: true, content: '0x4C494D4954_0x48554D494C495459' }
];

const DEFAULT_COMMANDS: CommandDefinition[] = [
  { name: 'bridge', description: 'Master CLI orchestration', language: 'vrawless', logic: 'bridge [mount|pull|status|link|scan|sync|route|security|list|inject|eject|manifest|download|keys|logs]', isSystem: true },
  { name: 'ascent', description: 'Activate AETHER high-domain flow', language: 'vrawless', logic: 'aether.ascend()', isSystem: true },
  { name: 'substrate', description: 'Access HADES substrate protocol', language: 'vrawless', logic: 'hades.reveal()', isSystem: true },
  { name: 'manual', description: 'Display operational manual', language: 'vrawless', logic: 'ui.open("manual")', isSystem: true },
  { name: 'logos', description: 'Synchronize LOGOS operational truth', language: 'vrawless', logic: 'logos.sync()', isSystem: true },
  { name: 'list', description: 'Catalog all available Vrawless directives', language: 'vrawless', logic: 'sys.list_commands()', isSystem: true },
  { name: 'undock', description: 'Float terminal to independent window', language: 'vrawless', logic: 'ui.undock("terminal")', isSystem: true },
  { name: 'dock', description: 'Attach terminal to main layout', language: 'vrawless', logic: 'ui.dock("terminal")', isSystem: true },
];

const SimulationOverlay: React.FC = () => (
  <div className="absolute inset-0 pointer-events-none z-[5000] overflow-hidden">
    <div className="scanline" style={{ background: 'linear-gradient(0deg, rgba(0, 0, 0, 0) 0%, rgba(249, 115, 22, 0.15) 50%, rgba(0, 0, 0, 0) 100%)' }}></div>
    <div className="absolute inset-0 opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
    <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle, #f97316 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
  </div>
);

const SubstrateOverlay: React.FC = () => (
  <div className="absolute inset-0 pointer-events-none z-[5000] overflow-hidden">
    <div className="scanline" style={{ background: 'linear-gradient(0deg, rgba(0, 0, 0, 0) 0%, rgba(168, 85, 247, 0.15) 50%, rgba(0, 0, 0, 0) 100%)' }}></div>
    <div className="absolute inset-0 opacity-[0.05] bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
    <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle, #a855f7 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
  </div>
);

const AetherOverlay: React.FC = () => (
  <div className="absolute inset-0 pointer-events-none z-[5000] overflow-hidden">
    <div className="scanline" style={{ background: 'linear-gradient(0deg, rgba(255, 255, 255, 0) 0%, rgba(34, 211, 238, 0.1) 50%, rgba(255, 255, 255, 0) 100%)' }}></div>
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,_rgba(34,211,238,0.1)_0%,_transparent_50%)]"></div>
    <div className="absolute top-0 left-0 w-full h-full animate-[pulse_10s_infinite]" style={{ backgroundImage: 'radial-gradient(circle, #22d3ee 0.5px, transparent 0.5px)', backgroundSize: '60px 60px', opacity: 0.15 }}></div>
    <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
       <i className="fa-solid fa-clover text-[50vh] text-cyan-500 blur-2xl"></i>
    </div>
  </div>
);

const App: React.FC = () => {
  const bridgeEngine = BridgeEngine.getInstance();
  const { user, isLoading, isAuthenticated: replitAuth, login, logout } = useAuth();
  
  const [auth, setAuth] = useState<AuthConfig>(() => {
    const saved = localStorage.getItem('bridge_auth');
    return saved ? JSON.parse(saved) : { projectId: '', apiKey: '', isAuthenticated: false };
  });

  const [activeProject, setActiveProject] = useState<ProjectInfo>({
    id: user?.id || auth.projectId || 'universe-via',
    name: user?.firstName ? `${user.firstName}'s Bridge` : (auth.projectId || 'Universe Via'),
    region: 'us-central1',
    status: replitAuth ? 'active' : 'offline',
    isSimulation: !replitAuth, 
    runtimeType: 'web',
    zeroTrustMode: true,
    substrateMode: false,
    aetherMode: false,
  });

  const [storage, setStorage] = useState<FirebaseNode[]>(MOCK_STORAGE);
  const [firestore, setFirestore] = useState<FirebaseNode[]>(MOCK_FIRESTORE);
  const [integrations, setIntegrations] = useState<IntegrationLink[]>([]);
  const [localMirror, setLocalMirror] = useState<LocalFile[]>([]);
  const [activeView, setActiveView] = useState<ViewType>('map');
  const [selectedNode, setSelectedNode] = useState<FirebaseNode | null>(null);
  const [activeNodeInEditor, setActiveNodeInEditor] = useState<FirebaseNode | null>(null);
  const [terminalLogs, setTerminalLogs] = useState<any[]>([]);
  const [systemLogs, setSystemLogs] = useState<SystemLog[]>([]);
  const [apiKeys, setApiKeys] = useState<APIKey[]>([]);
  const [analyticsHistory, setAnalyticsHistory] = useState<AnalyticsSnapshot[]>([]);
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([]);
  
  const [isPip, setIsPip] = useState(() => {
    return localStorage.getItem('bridge_terminal_undocked') === 'true';
  });

  const [isPipelineOpen, setIsPipelineOpen] = useState(false);
  const [pipelineSteps, setPipelineSteps] = useState<DownloadStep[]>([]);
  const [activeDSLLang, setActiveDSLLang] = useState<DSLLanguage>('vrawless');
  const [commands, setCommands] = useState<CommandDefinition[]>(DEFAULT_COMMANDS);
  const [isManualOpen, setIsManualOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('bridge_auth', JSON.stringify(auth));
  }, [auth]);

  useEffect(() => {
    localStorage.setItem('bridge_terminal_undocked', isPip.toString());
  }, [isPip]);

  useEffect(() => {
    if (auth.isAuthenticated) {
      addLog(`Lattice Ananke Synchronized. ${auth.projectId} Prime Link active.`, "SUCCESS", "NETWORK");
    }
  }, [auth.isAuthenticated, auth.projectId]);

  useEffect(() => {
    const interval = setInterval(async () => {
      if (bridgeEngine.isDesktopMounted) {
        const files = await bridgeEngine.getLocalFiles();
        setLocalMirror(files);
      }
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const addLog = useCallback((message: string, level: SystemLog['level'] = 'INFO', category: SystemLog['category'] = 'SYSTEM') => {
    const newLog: SystemLog = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      level,
      category,
      message
    };
    setSystemLogs(prev => [newLog, ...prev]);
    setTerminalLogs(prev => [...prev, {
      id: newLog.id,
      timestamp: new Date().toLocaleTimeString(),
      type: level === 'SUCCESS' ? 'success' : level === 'CRITICAL' ? 'error' : level === 'NULL' ? 'command' : level === 'AETHER' ? 'info' : 'info',
      message,
      namespace: category
    }]);
  }, []);

  const handleToggleSimulation = () => {
    const nextMode = !activeProject.isSimulation;
    setActiveProject(prev => ({ ...prev, isSimulation: nextMode }));
    addLog(`ENVIRONMENT SHIFT: ${nextMode ? 'SANDBOX' : 'PRODUCTION'} ACTIVATED`, 'INFO', 'SYSTEM');
  };

  const handleToggleSubstrate = () => {
    const nextSub = !activeProject.substrateMode;
    setActiveProject(prev => ({ ...prev, substrateMode: nextSub, aetherMode: false }));
    if (nextSub) {
      addLog("HADES Protocol Engaged. Accessing NULL Substrate.", "NULL", "SUBSTRATE");
      setStorage(prev => [...prev.filter(n => !n.isCelestial), ...GHOST_DATA.filter(g => g.type === FirebaseNodeType.FILE || g.type === FirebaseNodeType.PROTOCOL)]);
      setFirestore(prev => [...prev.filter(n => !n.isCelestial), ...GHOST_DATA.filter(g => g.type === FirebaseNodeType.DOCUMENT)]);
    } else {
      addLog("Lattice Re-Stabilized. Substrate contained.", "SUCCESS", "SYSTEM");
      setStorage(prev => prev.filter(n => !n.isGhost));
      setFirestore(prev => prev.filter(n => !n.isGhost));
    }
  };

  const handleToggleAether = () => {
    const nextAether = !activeProject.aetherMode;
    setActiveProject(prev => ({ ...prev, aetherMode: nextAether, substrateMode: false }));
    if (nextAether) {
      addLog("AETHER Ascend Initiated. Entering High-Domain Synchronicity.", "AETHER", "AETHER");
      setStorage(prev => [...prev.filter(n => !n.isGhost), ...CELESTIAL_DATA.filter(c => c.type === FirebaseNodeType.FILE || c.type === FirebaseNodeType.PROTOCOL || c.type === FirebaseNodeType.OCTAGON)]);
      setFirestore(prev => [...prev.filter(n => !n.isGhost), ...CELESTIAL_DATA.filter(g => g.type === FirebaseNodeType.COLLECTION)]);
    } else {
      addLog("Decending to Lattice. Aether dissipating.", "INFO", "SYSTEM");
      setStorage(prev => prev.filter(n => !n.isCelestial));
      setFirestore(prev => prev.filter(n => !n.isCelestial));
    }
  };

  const handleLogin = async (bridgeName: string, manifest: any, isLab?: boolean, userApiKey?: string) => {
    addLog(`Attempting bridge initialization for: ${bridgeName}...`, 'INFO', 'NETWORK');
    const result = await bridgeEngine.initializeLiveProtocol(bridgeName);
    
    const storedApiKey = userApiKey || 'WEAVER_SESSION';
    
    setAuth({ projectId: bridgeName, apiKey: storedApiKey, isAuthenticated: true });
    setActiveProject(prev => ({ 
      ...prev, 
      id: bridgeName, 
      name: bridgeName, 
      isSimulation: isLab || !result.success,
      status: result.success ? 'active' : 'syncing'
    }));
    
    if (result.success) {
      addLog(result.message, 'SUCCESS', 'SECURITY');
    } else {
      addLog(result.message + ' Running in simulation mode.', 'WARN', 'SECURITY');
    }
  };

  const handleBatchEgress = async (nodeIds?: string[], namespace?: string) => {
    const activeNs = namespace || activeNodeInEditor?.organizerWord || 'SYSTEM';
    const isDirectSync = bridgeEngine.isDesktopMounted;
    const isAether = activeProject.aetherMode;
    addLog(`Initiating ${isAether ? 'AETHER FLOW' : 'egress protocol'} for ${activeNs}`, isAether ? 'AETHER' : 'INFO', 'SYNC');
    
    setIsPipelineOpen(true);
    setPipelineSteps([
      { id: '1', label: 'Collecting Assets', status: 'processing' },
      { id: '2', label: isDirectSync ? 'Verifying Desktop Permissions' : 'Compressing Bundle', status: 'waiting' },
      { id: '3', label: isDirectSync ? 'Writing to Desktop' : 'Streaming Download', status: 'waiting' }
    ]);

    setTimeout(async () => {
      setPipelineSteps(prev => prev.map(s => s.id === '1' ? { ...s, status: 'completed' } : s.id === '2' ? { ...s, status: 'processing' } : s));
      setTimeout(async () => {
        setPipelineSteps(prev => prev.map(s => s.id === '2' ? { ...s, status: 'completed' } : s.id === '3' ? { ...s, status: 'processing' } : s));
        try {
          if (isDirectSync) {
            await bridgeEngine.directSync([]); 
          }
          setPipelineSteps(prev => prev.map(s => s.id === '3' ? { ...s, status: 'completed' } : s));
          addLog("Egress successful.", "SUCCESS", "SYNC");
        } catch (err) {
          addLog("Egress failed.", "CRITICAL", "SYNC");
        }
      }, isAether ? 200 : 1000); 
    }, isAether ? 100 : 600);
  };

  const handleCommand = (rawInput: string) => {
    const args = rawInput.trim().split(/\s+/);
    const cmdName = args[0].toLowerCase();
    
    setTerminalLogs(prev => [...prev, { id: Math.random().toString(36), timestamp: new Date().toLocaleTimeString(), type: 'command', message: rawInput, namespace: 'CLI' }]);
    
    if (cmdName === 'substrate' || cmdName === 'hades') {
      handleToggleSubstrate();
    } else if (cmdName === 'ascent' || cmdName === 'aether') {
      handleToggleAether();
    } else if (cmdName === 'undock') {
      setIsPip(true);
      addLog("Terminal undocked. Floating mode active.", "INFO", "SYSTEM");
    } else if (cmdName === 'dock') {
      setIsPip(false);
      addLog("Terminal docked to layout.", "INFO", "SYSTEM");
    } else if (cmdName === 'list' || cmdName === 'help') {
      addLog("CATALOG OF VRAWLESS DIRECTIVES:", "INFO", "SYSTEM");
      commands.forEach(c => {
        const type = c.isSystem ? "[SYS]" : "[USR]";
        addLog(`  • ${type} ${c.name.padEnd(12)} - ${c.description}`, "INFO", "SYSTEM");
      });
    } else if (cmdName === 'command.add') {
      const matches = rawInput.match(/command\.add\((.*)\)/);
      if (matches && matches[1]) {
        const parts = matches[1].split(',').map(p => p.trim().replace(/^['"]|['"]$/g, ''));
        if (parts.length >= 3) {
          const [name, desc, logic] = parts;
          const newCmd: CommandDefinition = { name, description: desc, language: 'vrawless', logic, isSystem: false };
          setCommands(prev => [...prev, newCmd]);
          addLog(`New directive registered: ${name}`, 'SUCCESS', 'GOVERNANCE');
        } else {
          addLog("Syntax error. Expected: command.add(name, description, logic)", "CRITICAL", "SYSTEM");
        }
      }
    } else if (cmdName === 'logos' || cmdName === '0x53594E4348524F4E495A45') {
       addLog("LOGOS SENTINEL ACTIVE. Operational Truth Synchronized.", "SUCCESS", "SUBSTRATE");
       if (!activeProject.aetherMode) handleToggleAether();
    } else if (cmdName === 'clear') {
      setTerminalLogs([]);
    } else {
      const userCmd = commands.find(c => c.name.toLowerCase() === cmdName);
      if (userCmd) {
        addLog(`Executing logic stream: ${userCmd.logic}`, 'INFO', 'SYSTEM');
        if (userCmd.logic.includes('ui.open("manual")')) setIsManualOpen(true);
        if (userCmd.logic.includes('ui.undock("terminal")')) setIsPip(true);
        if (userCmd.logic.includes('ui.dock("terminal")')) setIsPip(false);
      } else {
        addLog(`Input '${cmdName}' acknowledged. No active Vrawless binding.`, 'INFO', 'SYSTEM');
      }
    }
  };

  const flatStorage = useMemo(() => {
    const list: FirebaseNode[] = [];
    const flatten = (nodes: FirebaseNode[]) => {
      nodes.forEach(n => {
        if (n.type !== FirebaseNodeType.FOLDER) list.push(n);
        if (n.children) flatten(n.children);
      });
    };
    flatten(storage);
    return list;
  }, [storage]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center">
        <div className="text-center space-y-6">
          <div className="w-24 h-24 bg-gradient-to-br from-slate-800 to-slate-950 border border-white/10 rounded-[2.5rem] flex items-center justify-center mx-auto shadow-2xl">
            <i className="fa-solid fa-satellite-dish text-3xl text-cyan-500 animate-pulse"></i>
          </div>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.5em]">Initializing Neural Link...</p>
        </div>
      </div>
    );
  }

  if (!replitAuth) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6 overflow-hidden relative">
        <div className="absolute inset-0 pointer-events-none opacity-20">
          <div className="absolute top-0 left-0 w-full h-full" style={{ 
            backgroundImage: `radial-gradient(circle at 50% 50%, #06b6d4 0%, transparent 50%)`,
            filter: 'blur(100px)'
          }}></div>
        </div>
        <div className="w-full max-w-lg relative z-10 text-center space-y-12">
          <div className="space-y-6">
            <div className="relative inline-block group">
              <div className="absolute inset-0 bg-cyan-500/20 blur-3xl rounded-full scale-150 animate-pulse"></div>
              <div className="w-24 h-24 bg-gradient-to-br from-slate-800 to-slate-950 border border-white/10 rounded-[2.5rem] flex items-center justify-center mx-auto shadow-2xl relative z-10">
                <i className="fa-solid fa-satellite-dish text-3xl text-cyan-500"></i>
              </div>
            </div>
            <div>
              <h1 className="text-5xl font-black text-white uppercase tracking-tighter">Bridge Portal</h1>
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.5em] mt-4">
                Neural Interface Ready
              </p>
            </div>
          </div>
          <button
            onClick={login}
            className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-black py-6 rounded-2xl transition-all shadow-2xl active:scale-95 flex items-center justify-center gap-4 uppercase tracking-[0.3em] text-sm"
          >
            <i className="fa-solid fa-right-to-bracket"></i>
            Login with Replit
          </button>
          <p className="text-slate-600 text-xs">Sign in with Google, GitHub, or email</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full transition-all duration-1000 ${activeProject.isSimulation ? 'simulation-mode bg-slate-950' : 'bg-black live-mode-solid'} ${activeProject.substrateMode ? 'substrate-active' : ''} ${activeProject.aetherMode ? 'aether-active' : ''}`}>
      {activeProject.isSimulation && <SimulationOverlay />}
      {activeProject.substrateMode && <SubstrateOverlay />}
      {activeProject.aetherMode && <AetherOverlay />}
      
      <Layout 
        activeProject={activeProject} 
        activeView={activeView} 
        onViewChange={setActiveView} 
        onRefresh={() => addLog('Synchronizing architectural state...')}
        onToggleSimulation={handleToggleSimulation}
        onGlobalAction={() => handleBatchEgress()}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenManual={() => setIsManualOpen(true)}
        unreadLogsCount={systemLogs.length}
        headerCenter={
          !isPip && (
            <Terminal 
              logs={terminalLogs} 
              onExecuteCommand={handleCommand} 
              currentPath="/" 
              isPip={false} 
              onTogglePip={() => setIsPip(true)} 
              prefix={activeProject.id.split('-')[0].toUpperCase()}
              isSimulation={activeProject.isSimulation}
              activeNamespace={activeNodeInEditor?.organizerWord || 'GLOBAL'}
              currentLang={activeDSLLang}
            />
          )
        }
      >
        <div className={`flex h-full w-full overflow-hidden ${activeProject.isSimulation ? 'crt-flicker' : ''}`}>
          {activeView !== 'pantheon' && (
            <Explorer 
              storage={storage} 
              firestore={firestore} 
              integrations={integrations}
              localMirror={localMirror}
              onAction={(node, act) => {
                if (act === 'edit') { setActiveNodeInEditor(node); setActiveView('editor'); }
                if (act === 'download') handleBatchEgress([node.id]);
              }} 
              onUpload={() => {}}
              onUpdateNode={() => {}}
              onAddNode={() => {}}
              isSimulation={activeProject.isSimulation}
              selectedNodeId={selectedNode?.id || null}
              onSelectNode={setSelectedNode}
              aetherMode={activeProject.aetherMode}
            />
          )}
          
          <div className="flex-1 min-w-0 relative h-full">
            {activeView === 'map' && <SystemMap nodes={[...storage, ...firestore]} onNodeClick={(ns) => handleBatchEgress(undefined, ns)} isSimulation={activeProject.isSimulation} substrateMode={activeProject.substrateMode} aetherMode={activeProject.aetherMode} />}
            {activeView === 'pantheon' && <PantheonView onLog={(m, l) => addLog(m, l, 'SYSTEM')} storage={flatStorage} />}
            {activeView === 'editor' && <CodeWorkspace activeNode={activeNodeInEditor} onSave={(node:any) => addLog(`Protocol committed for ${node.name}`, 'SUCCESS', 'SYNC')} onClose={() => setActiveView('map')} />}
            {activeView === 'timeline' && <Timeline events={timelineEvents} />}
            {activeView === 'lab' && <LabView activeAssets={[...storage, ...firestore]} timeCapsule={[]} runtimeType={activeProject.runtimeType} onRuntimeChange={t => setActiveProject(p => ({...p, runtimeType: t}))} isSimulation={activeProject.isSimulation} />}
            {activeView === 'ai-hub' && <AIHub onDownload={() => {}} onCommand={handleCommand} onScriptGenerated={() => {}} />}
            {activeView === 'integrations' && <IntegrationHub onAddLink={(l) => setIntegrations(p => [...p, l])} isSimulation={activeProject.isSimulation} activeProjectId={activeProject.id} integrations={integrations} zeroTrustEnabled={activeProject.zeroTrustMode} />}
            {activeView === 'analytics' && <AnalyticsView history={analyticsHistory} />}
            {activeView === 'governance' && <GovernanceView bridges={integrations} apiKeys={apiKeys} onAddKey={label => addLog(`Provisioned key: ${label}`, 'SUCCESS', 'GOVERNANCE')} onRevokeKey={id => addLog(`Revoked: ${id}`, 'WARN')} onUpdateBridgeRole={() => {}} />}
            {activeView === 'logs' && <LogViewer logs={systemLogs} onClear={() => setSystemLogs([])} />}

            {activeView !== 'pantheon' && (
              <div className="absolute right-0 top-0 bottom-0 w-80 hidden xl:block">
                <AIAssistant onDownload={() => {}} onSync={() => {}} onCommand={handleCommand} onScriptGenerated={() => {}} aetherMode={activeProject.aetherMode} />
              </div>
            )}
          </div>
        </div>
        
        {isPipelineOpen && <PipelineHUD steps={pipelineSteps} nodeName={selectedNode?.name || 'Bundle'} onClose={() => setIsPipelineOpen(false)} />}
        {isManualOpen && <ManualOverlay onClose={() => setIsManualOpen(false)} activeLang={activeDSLLang} commands={commands} />}
        {isSettingsOpen && <SettingsOverlay onClose={() => setIsSettingsOpen(false)} explainMode="compact" onToggleExplain={() => {}} activeLang={activeDSLLang} onLangChange={setActiveDSLLang} zeroTrustEnabled={activeProject.zeroTrustMode} onToggleZeroTrust={() => setActiveProject(p => ({ ...p, zeroTrustMode: !p.zeroTrustMode }))} />}
      </Layout>
      {isPip && (
        <Terminal 
          logs={terminalLogs} 
          onExecuteCommand={handleCommand} 
          currentPath="/" 
          isPip={true} 
          onTogglePip={() => setIsPip(false)} 
          prefix={activeProject.id.split('-')[0].toUpperCase()} 
          isSimulation={activeProject.isSimulation} 
          activeNamespace={activeNodeInEditor?.organizerWord || 'GLOBAL'} 
          currentLang={activeDSLLang} 
        />
      )}
    </div>
  );
};

export default App;
