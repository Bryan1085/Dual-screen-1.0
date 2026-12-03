/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AppMode = 'host' | 'display' | 'universal' | 'dashboard' | 'simulator';

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting' | 'failed';

export type StreamQuality = 'low' | 'medium' | 'high' | 'ultra';

export type ResolutionMode = 'native' | '1080p' | '720p' | 'balanced';

export interface DeviceInfo {
  id: string;
  name: string;
  type: 'ipad-host' | 'ipad-display' | 'mac' | 'other';
  ipAddress: string;
  latencyMs: number;
  batteryLevel?: number;
  isPaired: boolean;
  connectedAt?: string;
  resolution: string;
}

export interface SessionConfig {
  sessionId: string;
  hostName: string;
  pairingCode: string;
  quality: StreamQuality;
  resolution: ResolutionMode;
  fps: number;
  hardwareAcceleration: boolean;
}

export type LoopaPanelId = 
  | 'viewport-3d' 
  | 'node-editor' 
  | 'materials' 
  | 'sculpt-tools' 
  | 'uv-editor' 
  | 'hierarchy' 
  | 'properties' 
  | 'references'
  | 'universal-stream';

export type PanelScreenLocation = 'host' | 'display' | 'minimized';

export interface LoopaPanel {
  id: LoopaPanelId;
  title: string;
  category: 'Modeler' | 'Sculpt' | 'UVs' | 'Materials' | 'Nodes' | 'System';
  location: PanelScreenLocation;
  appModule: 'LOOPA Modeler' | 'LOOPA Sculpt' | 'LOOPA UVs' | 'LOOPA Materials' | 'LOOPA Nodes';
  icon: string;
  order: number;
  width?: string;
  height?: string;
  isExpanded?: boolean;
}

export interface SyncMessage {
  id: string;
  timestamp: number;
  senderId: string;
  type: 'state-update' | 'panel-move' | 'tool-select' | 'property-change' | 'ping' | 'pong';
  payload: any;
  version: number;
}

export interface ConnectionHistoryItem {
  id: string;
  deviceName: string;
  deviceType: string;
  connectedAt: string;
  duration: string;
  quality: string;
}
