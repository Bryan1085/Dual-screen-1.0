/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ConnectionStatus, DeviceInfo, SessionConfig, SyncMessage } from '../../types/loopa';

const SYNC_STORAGE_KEY = 'loopa_sync_msg';
const CHANNEL_NAME = 'loopa-dual-screen-channel';

const normalizeCode = (code: string) => code.trim().toUpperCase();

class ConnectionManager {
  /** Unique per tab/device so we can tell our own messages apart from remote ones. */
  public readonly clientId = `client-${Math.random().toString(36).slice(2, 10)}`;

  private channel: BroadcastChannel | null = null;
  private status: ConnectionStatus = 'disconnected';
  private listeners: ((status: ConnectionStatus) => void)[] = [];
  private messageListeners: ((msg: SyncMessage) => void)[] = [];
  private seenMessageIds = new Set<string>();
  private handshakeTimer: ReturnType<typeof setTimeout> | null = null;

  private connectedDevices: DeviceInfo[] = [
    {
      id: 'dev-ipad-air-1',
      name: 'iPad Air (Pantalla Secundaria)',
      type: 'ipad-display',
      ipAddress: '192.168.1.105',
      latencyMs: 12,
      batteryLevel: 88,
      isPaired: true,
      connectedAt: 'Hace 10 min',
      resolution: '2360 x 1640 (60Hz)'
    },
    {
      id: 'dev-ipad-pro-2',
      name: 'iPad Pro 12.9 (Monitor de Referencia)',
      type: 'ipad-display',
      ipAddress: '192.168.1.112',
      latencyMs: 18,
      batteryLevel: 94,
      isPaired: false,
      resolution: '2732 x 2048 (120Hz)'
    }
  ];

  private currentSession: SessionConfig = {
    sessionId: 'LOOPA-9482-HOST',
    hostName: 'iPad A16 (Estación Principal)',
    pairingCode: '7492-LP',
    quality: 'high',
    resolution: 'native',
    fps: 60,
    hardwareAcceleration: true
  };

  private stateVersion = 1;

  constructor() {
    try {
      this.channel = new BroadcastChannel(CHANNEL_NAME);
      this.channel.onmessage = (event) => this.receive(event.data);
    } catch (e) {
      console.warn('BroadcastChannel not supported or disabled', e);
    }

    // Fallback for browsers without BroadcastChannel (older iPadOS Safari).
    window.addEventListener('storage', (event) => {
      if (event.key !== SYNC_STORAGE_KEY || !event.newValue) return;
      try {
        this.receive(JSON.parse(event.newValue));
      } catch (err) {
        console.error('Error parsing sync message from storage', err);
      }
    });

    const pairCode = new URLSearchParams(window.location.search).get('pair');
    if (pairCode) {
      this.simulateHandshake(pairCode);
    }
  }

  /** Messages arrive through both BroadcastChannel and storage events; dedupe by id. */
  private receive(data: unknown) {
    const msg = data as SyncMessage;
    if (!msg || !msg.type || !msg.id) return;
    if (msg.senderId === this.clientId || this.seenMessageIds.has(msg.id)) return;
    this.seenMessageIds.add(msg.id);
    if (this.seenMessageIds.size > 500) {
      this.seenMessageIds = new Set([...this.seenMessageIds].slice(-200));
    }

    if (msg.type === 'state-update') {
      const action = msg.payload?.action;
      if (action === 'config-updated' && msg.payload.config) {
        this.currentSession = { ...this.currentSession, ...msg.payload.config };
      }
      if (action === 'handshake-success') {
        this.setStatus('connected');
      }
    }

    this.messageListeners.forEach((listener) => listener(msg));
  }

  public isOwnMessage(msg: SyncMessage) {
    return msg.senderId === this.clientId;
  }

  public getStatus(): ConnectionStatus {
    return this.status;
  }

  public setStatus(newStatus: ConnectionStatus) {
    if (this.status === newStatus) return;
    this.status = newStatus;
    this.listeners.forEach((l) => l(newStatus));
  }

  public subscribeStatus(listener: (status: ConnectionStatus) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  public subscribeMessages(listener: (msg: SyncMessage) => void) {
    this.messageListeners.push(listener);
    return () => {
      this.messageListeners = this.messageListeners.filter((l) => l !== listener);
    };
  }

  public sendMessage(type: SyncMessage['type'], payload: any) {
    const msg: SyncMessage = {
      id: `${this.clientId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
      senderId: this.clientId,
      type,
      payload,
      version: this.stateVersion++
    };

    this.channel?.postMessage(msg);

    try {
      localStorage.setItem(SYNC_STORAGE_KEY, JSON.stringify(msg));
    } catch {
      // Storage can be unavailable in private mode; BroadcastChannel still works.
    }

    this.messageListeners.forEach((l) => l(msg));
  }

  public getConnectedDevices(): DeviceInfo[] {
    return this.connectedDevices;
  }

  public pairDevice(deviceId: string): boolean {
    const dev = this.connectedDevices.find((d) => d.id === deviceId);
    if (!dev) return false;
    dev.isPaired = true;
    dev.connectedAt = 'Ahora mismo';
    this.setStatus('connected');
    this.sendMessage('state-update', { action: 'device-paired', deviceId });
    return true;
  }

  public disconnectDevice(deviceId: string) {
    const dev = this.connectedDevices.find((d) => d.id === deviceId);
    if (!dev) return;
    dev.isPaired = false;
    if (!this.connectedDevices.some((d) => d.isPaired)) {
      this.setStatus('disconnected');
    }
    this.sendMessage('state-update', { action: 'device-disconnected', deviceId });
  }

  public getSessionConfig(): SessionConfig {
    return this.currentSession;
  }

  public updateSessionConfig(partial: Partial<SessionConfig>) {
    this.currentSession = { ...this.currentSession, ...partial };
    this.sendMessage('state-update', { action: 'config-updated', config: this.currentSession });
  }

  public isValidPairingCode(code: string) {
    return normalizeCode(code) === normalizeCode(this.currentSession.pairingCode);
  }

  /** Direct link a second iPad can open (or scan as QR) to join in Display mode. */
  public getPairingLink() {
    return `${window.location.origin}${window.location.pathname}?pair=${encodeURIComponent(
      this.currentSession.pairingCode
    )}#display`;
  }

  public simulateHandshake(pairingCode: string): boolean {
    if (!this.isValidPairingCode(pairingCode)) {
      this.setStatus('failed');
      return false;
    }
    this.setStatus('connecting');
    if (this.handshakeTimer) clearTimeout(this.handshakeTimer);
    this.handshakeTimer = setTimeout(() => {
      this.setStatus('connected');
      this.sendMessage('state-update', { action: 'handshake-success', session: this.currentSession });
    }, 800);
    return true;
  }
}

export const connectionManager = new ConnectionManager();
