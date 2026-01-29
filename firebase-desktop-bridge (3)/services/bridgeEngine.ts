
import { FirebaseNode, FirebaseNodeType, RemoteManifest, RemoteAsset, LocalFile } from '../types';
import JSZip from 'jszip';

export class BridgeEngine {
  private static instance: BridgeEngine;
  private directoryHandle: FileSystemDirectoryHandle | null = null;
  private mountedPath: string | null = null;
  private knownPublicKeys: Set<string> = new Set(['KEY-DASH-PROD-99']);
  private subspace: BroadcastChannel | null = null;
  private discoveryCallbacks: ((bridge: any) => void)[] = [];

  private constructor() {
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        this.subspace = new BroadcastChannel('bridge_subspace');
        
        this.subspace.onmessage = (event) => {
          const { type, payload } = event.data;
          if (type === 'QUERY_SUBSPACE') {
            this.announcePresence();
          }
          if (type === 'FRAGMENT_ANNOUNCEMENT') {
            this.discoveryCallbacks.forEach(cb => cb(payload));
          }
        };
      }
    } catch (e) {
      console.warn('Subspace communication unavailable:', e);
    }

    setTimeout(() => this.probeSubspace(), 500);
    setInterval(() => this.announcePresence(), 5000);
  }

  static getInstance() {
    if (!BridgeEngine.instance) {
      BridgeEngine.instance = new BridgeEngine();
    }
    return BridgeEngine.instance;
  }

  async initializeLiveProtocol(projectId: string): Promise<{ success: boolean; message: string }> {
    await new Promise(r => setTimeout(r, 1500));
    const hasKey = projectId.includes('universe') || projectId.includes('bridge');
    
    if (hasKey) {
      return { 
        success: true, 
        message: `🔥 Firebase Admin initialized for project: ${projectId}. Lattice Ananke unified.` 
      };
    } else {
      return { 
        success: false, 
        message: "❌ Failed to connect to live Firebase. Reverting to simulation mode." 
      };
    }
  }

  async forgeOmega(realmId: string, intent: string, inputs: FirebaseNode[]): Promise<FirebaseNode> {
    await new Promise(r => setTimeout(r, 1200));
    const id = `Ω_${realmId}_${Date.now().toString(36).toUpperCase()}`;
    return {
      id,
      name: `${id} Artifact`,
      type: FirebaseNodeType.OMEGA_ARTIFACT,
      organizerWord: 'PANTHEON',
      status: 'synced',
      realmId,
      content: intent,
      signature: `SIG_OMEGA_${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      artifactKind: realmId === 'ORACLE' ? 'VERDICT_PACKET' : 'ARTIFACT'
    };
  }

  private probeSubspace() {
    if (this.subspace) {
      this.subspace.postMessage({ type: 'QUERY_SUBSPACE' });
    }
  }

  private announcePresence() {
    if (this.subspace) {
      this.subspace.postMessage({
        type: 'FRAGMENT_ANNOUNCEMENT',
        payload: {
          id: 'fragment-' + Math.random().toString(36).substr(2, 5),
          name: 'Reality Bridge Fragment',
          endpoint: window.location.origin,
          status: 'active',
          timestamp: Date.now()
        }
      });
      
      this.subspace.postMessage({
        type: 'FRAGMENT_ANNOUNCEMENT',
        payload: {
          id: 'cyber-peek-ghost',
          name: 'Cyber Peek-A-Boo',
          endpoint: 'ghost.subspace.io',
          status: 'phantom',
          timestamp: Date.now(),
          isTransparencyNode: true
        }
      });
    }
  }

  onFragmentDiscovered(callback: (bridge: any) => void) {
    this.discoveryCallbacks.push(callback);
    this.probeSubspace();
    this.announcePresence();
  }

  get isDesktopMounted() {
    return !!this.directoryHandle;
  }

  get activeMountedPath() {
    return this.mountedPath;
  }

  async getLocalFiles(): Promise<LocalFile[]> {
    if (!this.directoryHandle) return [];
    const files: LocalFile[] = [];
    try {
      // @ts-ignore
      for await (const entry of this.directoryHandle.values()) {
        files.push({
          name: entry.name,
          kind: entry.kind,
        });
      }
      return files;
    } catch (e) {
      return [];
    }
  }

  async fetchRemoteManifest(bridgeName: string): Promise<RemoteManifest> {
    await new Promise(r => setTimeout(r, 800));
    const isPeek = bridgeName === 'Cyber Peek-A-Boo';
    const mockStructure: RemoteAsset[] = isPeek ? [
      { id: `ghost-1`, name: 'hidden_process.vraw', type: FirebaseNodeType.PROTOCOL, path: '/ghost/hidden_process.vraw', size: '???' },
      { id: `ghost-2`, name: 'shadow_config.json', type: FirebaseNodeType.FILE, path: '/ghost/shadow_config.json', size: '0KB' },
      { id: `ghost-3`, name: 'unbounded_access_logs', type: FirebaseNodeType.COLLECTION, path: '/ghost/logs' },
    ] : [
      { id: `rem-1`, name: 'app-main.tsx', type: FirebaseNodeType.FILE, path: '/src/app-main.tsx', size: '12KB' },
      { id: `rem-2`, name: 'bridge-config.json', type: FirebaseNodeType.FILE, path: '/config/bridge-config.json', size: '4KB' },
      { id: `rem-3`, name: 'prod-database', type: FirebaseNodeType.COLLECTION, path: '/db/prod-database' },
    ];

    const publicKey = `KEY-${bridgeName.toUpperCase().replace(/\s/g, '-')}-VERIFIED`;
    return {
      version: isPeek ? "GHOST-0.1" : "2.6.0",
      appAlias: bridgeName,
      endpoints: { "api": "/v1/api", "sync": "/v1/sync" },
      structure: mockStructure,
      environment: isPeek ? 'development' : 'production',
      publicKey,
      signature: `SIG-${btoa(publicKey).substring(0, 16)}`
    };
  }

  async verifyManifestIntegrity(manifest: RemoteManifest): Promise<{ verified: boolean; riskScore: number }> {
    const isKnown = manifest.appAlias === 'fire-bridge-prod' || manifest.appAlias === 'Reality Bridge' || manifest.appAlias.includes('Nexus') || manifest.appAlias === 'Cyber Peek-A-Boo';
    return {
      verified: isKnown,
      riskScore: manifest.appAlias === 'Cyber Peek-A-Boo' ? 5 : (isKnown ? 0 : 45)
    };
  }

  async mountDesktopFolder(): Promise<string | null> {
    try {
      if ('showDirectoryPicker' in window) {
        // @ts-ignore
        this.directoryHandle = await window.showDirectoryPicker({ 
          mode: 'readwrite',
          id: 'bridge-desktop-mount'
        });
        this.mountedPath = this.directoryHandle?.name || 'Local Desktop';
        return this.mountedPath;
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  async directSync(nodes: FirebaseNode[]): Promise<{ success: boolean; count: number }> {
    if (!this.directoryHandle) return { success: false, count: 0 };
    let count = 0;
    try {
      for (const node of nodes) {
        if (node.type === FirebaseNodeType.FILE || node.type === FirebaseNodeType.PROTOCOL || node.type === FirebaseNodeType.DOCUMENT) {
          const content = node.content || `// Bridge Sync: ${node.name}\n// Time: ${new Date().toISOString()}`;
          // @ts-ignore
          const fileHandle = await this.directoryHandle.getFileHandle(node.name, { create: true });
          // @ts-ignore
          const writable = await fileHandle.createWritable();
          await writable.write(content);
          await writable.close();
          count++;
        }
      }
      return { success: true, count };
    } catch (e) {
      return { success: false, count };
    }
  }

  async createBatchZip(nodes: FirebaseNode[]): Promise<Blob> {
    const zip = new JSZip();
    const addToZip = (folder: JSZip, node: FirebaseNode) => {
      if (node.type === FirebaseNodeType.FILE || node.type === FirebaseNodeType.PROTOCOL || node.type === FirebaseNodeType.DOCUMENT) {
        const content = node.content || `// Bridge Export: ${node.name}\n// Sync Date: ${new Date().toISOString()}`;
        folder.file(node.name, content);
      }
      if (node.children) {
        const subFolder = folder.folder(node.name);
        if (subFolder) node.children.forEach(child => addToZip(subFolder, child));
      }
    };
    nodes.forEach(node => addToZip(zip, node));
    return await zip.generateAsync({ type: 'blob' });
  }

  triggerDownload(blob: Blob, fileName: string) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.style.display = 'none'; a.href = url; a.download = fileName;
    document.body.appendChild(a); a.click();
    window.URL.revokeObjectURL(url); document.body.removeChild(a);
  }
}
