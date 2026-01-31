
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import Layout, { ViewType } from './components/Layout';
import Explorer from './components/Explorer';
import CodeWorkspace from './components/CodeWorkspace';
import Timeline from './components/Timeline';
import LabView from './components/LabView';
import AIHub from './components/AIHub';
import AIAssistant from './components/AIAssistant';
import SystemMap from './components/SystemMap';
import AuthView from './components/AuthView';
import Terminal from './components/Terminal';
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
  FirebaseNodeType,
  LocalFile
} from './types';
import { MOCK_STORAGE, MOCK_FIRESTORE } from './constants';

const GHOST_DATA: FirebaseNode[] = [
  { id: 'ghost-0', name: 'HADES_SUBSTRATE', type: FirebaseNodeType.PROTOCOL, organizerWord: 'VOID', status: 'none', isGhost: true, content: '0x4841444553' }
];

const CELESTIAL_DATA: FirebaseNode[] = [
  { id: 'prime-god-fragment', name: 'PRIME_GOD_FRAGMENT', type: FirebaseNodeType.OCTAGON, organizerWord: 'AETHER', status: 'synced', isCelestial: true, isLocked: true, content: '0x4C494D4954_0x48554D494C495459' }
];

const DEFAULT_COMMANDS: CommandDefinition[] = [
  { name: 'bridge', description: 'Master CLI orchestration', language: 'vrawless', logic: 'bridge [mount|pull|status|link|scan|sync|route|security|list|inject|eject|manifest|download|keys|logs]', isSystem: true },
  { name: 'ascent', description: 'Activate AETHER high-domain flow', language: 'vrawless', logic: 'aether.ascend()', isSystem: true },
  { name: 'undock', description: 'Float terminal to independent window', language: 'vrawless', logic: 'ui.undock("terminal")', isSystem: true },
  { name: 'dock', description: 'Attach terminal to main layout', language: 'vrawless', logic: 'ui.dock("terminal")', isSystem: true },
];

const App: React.FC = () => {
  const bridgeEngine = BridgeEngine.getInstance();
  const [auth, setAuth] = useState<AuthConfig>(() => {
    const saved = localStorage.getItem('bridge_auth');
    return saved ? JSON.parse(saved) : { projectId: '', apiKey: '', isAuthenticated: false };
  });

  const [activeProject, setActiveProject] = useState<ProjectInfo>({
    id: auth.projectId || 'universe-via',
    name: auth.projectId || 'Universe Via',
    region: 'us-central1',
    status: auth.isAuthenticated ? 'active' : 'offline',
    isSimulation: !auth.isAuthenticated, 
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
  const [isPip, setIsPip] = useState(() => localStorage.getItem('bridge_terminal_undocked') === 'true');
  const [isPipelineOpen, setIsPipelineOpen] = useState(false);
  const [pipelineSteps, setPipelineSteps] = useState<DownloadStep[]>([]);
  const [activeDSLLang, setActiveDSLLang] = useState<DSLLanguage>('vrawless');
  const [isManualOpen, setIsManualOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    localStorage.setItem('bridge_auth', JSON.stringify(auth));
  }, [auth]);

  useEffect(() => {
    const interval = setInterval(async () => {
      if (bridgeEngine.isDesktopMounted) {
        const files = await bridgeEngine.getLocalFiles();
        setLocalMirror(files);
        setIsMounted(true);
      }
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const addLog = useCallback((message: string, level: SystemLog['level'] = 'INFO', category: SystemLog['category'] = 'SYSTEM') => {
    const id = Math.random().toString(36).substr(2, 9);
    setSystemLogs(prev => [{ id, timestamp: Date.now(), level, category, message }, ...prev]);
    setTerminalLogs(prev => [...prev, { id, timestamp: new Date().toLocaleTimeString(), type: level.toLowerCase() as any, message, namespace: category }]);
  }, []);

  const handleMountDesktop = async () => {
    const path = await bridgeEngine.mountDesktopFolder();
    if (path) {
      addLog(`Desktop Mounted: ${path}. Mirror Protocol Engaged.`, 'SUCCESS', 'SYSTEM');
      setIsMounted(true);
    }
  };

  const handleBatchEgress = async (nodeIds?: string[], namespace?: string) => {
    const isDirectSync = bridgeEngine.isDesktopMounted;
    const nodesToSync = nodeIds ? [...storage, ...firestore].filter(n => nodeIds.includes(n.id)) : [...storage];
    
    addLog(`Initiating egress protocol for ${namespace || 'Active Workspace'}...`, 'INFO', 'SYNC');
    setIsPipelineOpen(true);
    setPipelineSteps([
      { id: '1', label: 'Resolving Dependencies', status: 'processing' },
      { id: '2', label: isDirectSync ? 'Mirroring to Filesystem' : 'Bundling Assets', status: 'waiting' },
      { id: '3', label: isDirectSync ? 'Verifying Continuity' : 'Streaming Stream', status: 'waiting' }
    ]);

    setTimeout(async () => {
      setPipelineSteps(prev => prev.map(s => s.id === '1' ? { ...s, status: 'completed' } : s.id === '2' ? { ...s, status: 'processing' } : s));
      setTimeout(async () => {
        try {
          if (isDirectSync) {
            await bridgeEngine.directSync(nodesToSync);
          } else {
            const blob = await bridgeEngine.createBatchZip(nodesToSync);
            bridgeEngine.triggerDownload(blob, `firebase_bridge_egress_${Date.now()}.zip`);
          }
          setPipelineSteps(prev => prev.map(s => s.id === '2' ? { ...s, status: 'completed' } : s.id === '3' ? { ...s, status: 'processing' } : s));
          setTimeout(() => {
            setPipelineSteps(prev => prev.map(s => s.id === '3' ? { ...s, status: 'completed' } : s));
            addLog("Egress Successful. Desktop Mirror Updated.", "SUCCESS", "SYNC");
          }, 600);
        } catch (err) {
          addLog("Egress Failure. Check filesystem permissions.", "CRITICAL", "SYNC");
        }
      }, 1000);
    }, 600);
  };

  const handleCommand = (rawInput: string) => {
    const cmd = rawInput.trim().toLowerCase();
    if (cmd === 'mount') handleMountDesktop();
    else if (cmd === 'sync' || cmd === 'pull') handleBatchEgress();
    else if (cmd === 'undock') setIsPip(true);
    else if (cmd === 'dock') setIsPip(false);
    else addLog(`Directives received: ${cmd}`, 'INFO', 'SYSTEM');
  };

  const handleLogin = async (bridgeName: string, manifest: any, isLab?: boolean) => {
    const result = await bridgeEngine.initializeLiveProtocol(bridgeName);
    if (result.success) {
      setAuth({ projectId: bridgeName, apiKey: 'BRIDGE_CORE_KEY', isAuthenticated: true });
      setActiveProject(prev => ({ ...prev, id: bridgeName, name: bridgeName, isSimulation: false, status: 'active' }));
      addLog(result.message, 'SUCCESS', 'SECURITY');
    }
  };

  if (!auth.isAuthenticated && !auth.projectId) return <AuthView onLogin={handleLogin} />;

  return (
    <div className={`relative w-full h-full transition-all duration-1000 ${activeProject.aetherMode ? 'aether-active' : 'bg-black'}`}>
      <Layout 
        activeProject={activeProject} activeView={activeView} onViewChange={setActiveView} 
        onRefresh={() => addLog('Syncing state...')} onToggleSimulation={() => {}}
        onGlobalAction={() => handleBatchEgress()} onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenManual={() => setIsManualOpen(true)} unreadLogsCount={systemLogs.length}
        headerCenter={!isPip && <Terminal logs={terminalLogs} onExecuteCommand={handleCommand} currentPath="/" isPip={false} onTogglePip={() => setIsPip(true)} prefix={activeProject.id.toUpperCase()} isSimulation={false} currentLang={activeDSLLang} />}
      >
        <div className="flex h-full w-full overflow-hidden">
          <Explorer 
            storage={storage} firestore={firestore} integrations={integrations} localMirror={localMirror}
            onAction={(node, act) => act === 'edit' ? setActiveNodeInEditor(node) : handleBatchEgress([node.id])} 
            onUpload={() => {}} onUpdateNode={() => {}} onAddNode={() => {}} isSimulation={false}
            selectedNodeId={selectedNode?.id || null} onSelectNode={setSelectedNode} 
            onMountDesktop={handleMountDesktop} isMounted={isMounted} mountedPath={bridgeEngine.activeMountedPath}
            aetherMode={activeProject.aetherMode}
          />
          <div className="flex-1 min-w-0 relative h-full">
            {activeView === 'map' && <SystemMap nodes={[...storage, ...firestore]} onNodeClick={(ns) => handleBatchEgress(undefined, ns)} isSimulation={false} aetherMode={activeProject.aetherMode} />}
            {activeView === 'pantheon' && <PantheonView onLog={addLog} storage={storage} />}
            <div className="absolute right-0 top-0 bottom-0 w-80 hidden xl:block">
              <AIAssistant onDownload={(n) => handleBatchEgress()} onSync={() => handleBatchEgress()} onCommand={handleCommand} onScriptGenerated={() => {}} aetherMode={activeProject.aetherMode} />
            </div>
          </div>
        </div>
        {isPipelineOpen && <PipelineHUD steps={pipelineSteps} nodeName={selectedNode?.name || 'Workspace'} onClose={() => setIsPipelineOpen(false)} />}
        {isManualOpen && <ManualOverlay onClose={() => setIsManualOpen(false)} activeLang={activeDSLLang} />}
      </Layout>
    </div>
  );
};

export default App;
