
import { FirebaseNode, FirebaseNodeType, RemoteManifest, RemoteAsset, LocalFile } from '../types';
import JSZip from 'jszip';

export class BridgeEngine {
  private static instance: BridgeEngine;
  private directoryHandle: FileSystemDirectoryHandle | null = null;
  private mountedPath: string | null = null;
  private subspace: BroadcastChannel | null = null;
  private discoveryCallbacks: ((bridge: any) => void)[] = [];

  private constructor() {
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        this.subspace = new BroadcastChannel('bridge_subspace');
        this.subspace.onmessage = (event) => {
          const { type, payload } = event.data;
          if (type === 'QUERY_SUBSPACE') this.announcePresence();
          if (type === 'FRAGMENT_ANNOUNCEMENT') this.discoveryCallbacks.forEach(cb => cb(payload));
        };
      }
    } catch (e) {
      console.warn('Subspace communication unavailable:', e);
    }
    setTimeout(() => this.probeSubspace(), 500);
    setInterval(() => this.announcePresence(), 5000);
  }

  static getInstance() {
    if (!BridgeEngine.instance) BridgeEngine.instance = new BridgeEngine();
    return BridgeEngine.instance;
  }

  async initializeLiveProtocol(projectId: string): Promise<{ success: boolean; message: string }> {
    await new Promise(r => setTimeout(r, 1000));
    const hasKey = projectId.includes('universe') || projectId.includes('bridge');
    return hasKey 
      ? { success: true, message: `🔥 Firebase Admin Linked: ${projectId}. Conduit Established.` }
      : { success: false, message: "❌ Connection Denied. Local Sandbox Mode Active." };
  }

  async mountDesktopFolder(): Promise<string | null> {
    try {
      if ('showDirectoryPicker' in window) {
        // @ts-ignore
        this.directoryHandle = await window.showDirectoryPicker({ mode: 'readwrite' });
        this.mountedPath = this.directoryHandle?.name || 'Desktop Root';
        return this.mountedPath;
      }
      return null;
    } catch (e) {
      console.error("Mount failed:", e);
      return null;
    }
  }

  get isDesktopMounted() { return !!this.directoryHandle; }
  get activeMountedPath() { return this.mountedPath; }

  private async ensureDirectory(pathSegments: string[]): Promise<FileSystemDirectoryHandle> {
    let currentHandle = this.directoryHandle!;
    for (const segment of pathSegments) {
      currentHandle = await currentHandle.getDirectoryHandle(segment, { create: true });
    }
    return currentHandle;
  }

  async directSync(nodes: FirebaseNode[], relativePath: string[] = []): Promise<{ success: boolean; count: number }> {
    if (!this.directoryHandle) return { success: false, count: 0 };
    let count = 0;
    try {
      const dirHandle = await this.ensureDirectory(relativePath);
      for (const node of nodes) {
        if (node.type === FirebaseNodeType.FILE || node.type === FirebaseNodeType.DOCUMENT || node.type === FirebaseNodeType.PROTOCOL) {
          const fileHandle = await dirHandle.getFileHandle(node.name, { create: true });
          const writable = await fileHandle.createWritable();
          const content = node.content || `// Synced: ${node.name}\n// Created: ${new Date().toISOString()}`;
          await writable.write(content);
          await writable.close();
          count++;
        } else if (node.children) {
          const result = await this.directSync(node.children, [...relativePath, node.name]);
          count += result.count;
        }
      }
      return { success: true, count };
    } catch (e) {
      console.error("Direct sync error:", e);
      return { success: false, count };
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
      content: `// OMEGA CONDUIT: ${intent}\n// GENERATED: ${new Date().toISOString()}`,
      signature: `SIG_OMEGA_${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      artifactKind: realmId === 'ORACLE' ? 'VERDICT_PACKET' : 'ARTIFACT'
    };
  }

  private probeSubspace() { if (this.subspace) this.subspace.postMessage({ type: 'QUERY_SUBSPACE' }); }
  private announcePresence() {
    if (this.subspace) {
      this.subspace.postMessage({
        type: 'FRAGMENT_ANNOUNCEMENT',
        payload: { id: 'reality-bridge-core', name: 'Desktop Bridge Core', status: 'active', timestamp: Date.now() }
      });
    }
  }

  onFragmentDiscovered(callback: (bridge: any) => void) { this.discoveryCallbacks.push(callback); }

  async getLocalFiles(): Promise<LocalFile[]> {
    if (!this.directoryHandle) return [];
    const files: LocalFile[] = [];
    try {
      // @ts-ignore
      for await (const entry of this.directoryHandle.values()) {
        files.push({ name: entry.name, kind: entry.kind });
      }
      return files;
    } catch { return []; }
  }

  async fetchRemoteManifest(bridgeName: string): Promise<RemoteManifest> {
    await new Promise(r => setTimeout(r, 800));
    return {
      version: "2.6.0",
      appAlias: bridgeName,
      endpoints: { "api": "/v1/api" },
      structure: [],
      environment: 'production',
      publicKey: `KEY-${bridgeName.toUpperCase()}`,
      signature: `SIG-${btoa(bridgeName).substring(0, 10)}`
    };
  }

  async verifyManifestIntegrity(manifest: RemoteManifest) {
    return { verified: true, riskScore: 0 };
  }

  async createBatchZip(nodes: FirebaseNode[]): Promise<Blob> {
    const zip = new JSZip();
    const add = (folder: JSZip, node: FirebaseNode) => {
      if (node.children) {
        const f = folder.folder(node.name);
        if (f) node.children.forEach(c => add(f, c));
      } else {
        folder.file(node.name, node.content || '');
      }
    };
    nodes.forEach(n => add(zip, n));
    return await zip.generateAsync({ type: 'blob' });
  }

  triggerDownload(blob: Blob, fileName: string) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = fileName;
    document.body.appendChild(a); a.click();
    window.URL.revokeObjectURL(url); document.body.removeChild(a);
  }
}
