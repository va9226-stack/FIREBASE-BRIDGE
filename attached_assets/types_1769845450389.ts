
export enum FirebaseNodeType {
  FOLDER = 'FOLDER',
  FILE = 'FILE',
  COLLECTION = 'COLLECTION',
  DOCUMENT = 'DOCUMENT',
  INTEGRATION = 'INTEGRATION',
  PROTOCOL = 'PROTOCOL',
  INTENT = 'INTENT',
  OCTAGON = 'OCTAGON',
  OMEGA_ARTIFACT = 'OMEGA_ARTIFACT'
}

export type SyncStatus = 'synced' | 'pending' | 'error' | 'none' | 'uploading' | 'pending-upload' | 'conflict';
export type RuntimeType = 'web' | 'node' | 'firebase' | 'mock-mobile' | 'sim-logs' | 'sim-network' | 'sim-auth';
export type DSLLanguage = 'vrawless' | 'architect-sql' | 'bridge-bash' | 'nexus-json';
export type BridgeRole = 'ARCHITECT' | 'OPERATOR' | 'EGRESS_ONLY' | 'READ_ONLY';

export interface TransitionProbability {
  source: string;
  target: string;
  probability: number; // 0 to 1
}

export interface LocalFile {
  name: string;
  kind: 'file' | 'directory';
  size?: number;
  lastModified?: number;
}

export interface RBACPolicy {
  id: string;
  bridgeId: string;
  role: BridgeRole;
  allowedNamespaces: string[]; 
}

export interface APIKey {
  id: string;
  label: string;
  key: string;
  createdAt: number;
  lastUsed?: number;
  permissions: string[];
}

export interface SystemLog {
  id: string;
  timestamp: number;
  level: 'INFO' | 'WARN' | 'CRITICAL' | 'SUCCESS' | 'NULL' | 'AETHER';
  category: 'NETWORK' | 'SYNC' | 'SECURITY' | 'GOVERNANCE' | 'SYSTEM' | 'SUBSTRATE' | 'AETHER';
  message: string;
  metadata?: any;
}

export interface AnalyticsSnapshot {
  timestamp: number;
  egressVolume: number; 
  activeBridges: number;
  latencyMs: number;
  successRate: number;
  topNamespace: string;
  entropy?: number;
}

export interface RemoteAsset {
  id: string;
  name: string;
  type: FirebaseNodeType;
  path: string;
  size?: string;
}

export interface RemoteManifest {
  version: string;
  appAlias: string;
  endpoints: Record<string, string>;
  structure: RemoteAsset[];
  environment: 'production' | 'staging' | 'development';
  signature: string;
  publicKey: string;
}

export interface DiscoveryBridge {
  id: string;
  ip: string;
  probableName: string;
  signalStrength: number;
  isConfirmed: boolean;
  handshakeChallenge: string;
  isGhost?: boolean;
}

export interface IntegrationLink {
  id: string;
  name: string;
  status: 'active' | 'linking' | 'failed' | 'offline' | 'quarantined' | 'phantom' | 'celestial';
  endpoint: string;
  handshakeCode?: string;
  mounted?: boolean;
  manifest?: RemoteManifest;
  integrityStatus: 'verified' | 'unverified' | 'tampered' | 'substrate' | 'aether';
  role?: BridgeRole;
}

export interface RoutingRule {
  id: string;
  sourceId: string;
  targetId: string;
  triggerType: 'on_receive' | 'on_update' | 'manual';
  status: 'active' | 'paused';
  lastRun?: number;
}

export interface CommandDefinition {
  name: string;
  description: string;
  language: DSLLanguage;
  logic: string;
  isSystem?: boolean;
}

export interface DownloadStep {
  id: string;
  label: string;
  status: 'waiting' | 'processing' | 'completed' | 'failed';
  message?: string;
}

export interface FirebaseNode {
  id: string;
  name: string;
  type: FirebaseNodeType;
  size?: string;
  updatedAt?: string;
  children?: FirebaseNode[];
  content?: string;
  status?: SyncStatus;
  organizerWord?: string;
  remoteOrigin?: string;
  signature?: string;
  isCopyrighted?: boolean;
  isGhost?: boolean;
  isCelestial?: boolean;
  isLocked?: boolean;
  realmId?: string;
  artifactKind?: string;
}

export interface TimeCapsuleEntry {
  id: string;
  nodeName: string;
  snippet: string;
  tags: string[];
}

export interface TimelineEvent {
  id: string;
  timestamp: number;
  label: string;
  type: 'protocol' | 'simulation' | 'genesis' | 'failure' | 'substrate' | 'aether' | 'other';
  namespace: string;
  description?: string;
  score?: number;
  author?: string;
}

export interface ProjectInfo {
  id: string;
  name: string;
  region: string;
  status: 'active' | 'syncing' | 'offline';
  isSimulation: boolean;
  runtimeType: RuntimeType;
  zeroTrustMode: boolean;
  substrateMode?: boolean;
  aetherMode?: boolean;
}

export interface AuthConfig {
  projectId: string;
  apiKey: string;
  isAuthenticated: boolean;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}
