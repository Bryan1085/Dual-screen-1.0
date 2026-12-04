/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ConnectionStatus, DeviceInfo, SessionConfig, SyncMessage } from '../../types/loopa';

class ConnectionManager {
  private channel: BroadcastChannel | null = null;
  private status: ConnectionStatus = 'disconnected';
  private listeners: ((status: ConnectionStatus) => void)[] = [];
  private messageListeners: ((msg: SyncMessage) => void)[] = [];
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
      this.channel = new BroadcastChannel('loopa-dual-screen-channel');
      this.channel.onmessage = (event) => {
        const data = event.data as SyncMessage;
        if (data && data.type) {
          this.handleIncomingMessage(data);
        }
      };
    } catch (e) {
      console.warn('BroadcastChannel not supported or disabled', e);
    }

    // Also support localStorage sync for cross-window / cross-device hosted sync
    window.addEventListener('storage', (event) => {
      if (event.key === 'loopa_sync_msg' && event.newValue) {
        try {
          const msg: SyncMessage = JSON.parse(event.newValue);
          this.handleIncomingMessage(msg);
        } catch (err) {
          console.error('Error parsing sync message from storage', err);
        }
      }
    });

    // Check URL query for auto-pairing / auto-connecting (e.g. ?pair=7492-LP)
    try {
      const params = new URLSearchParams(window.location.search);
      const pairCode = params.get('pair');
      if (pairCode) {
        this.simulateHandshake(pairCode);
      }
    } catch (e) {
      // ignore
    }
  }

  private handleIncomingMessage(msg: SyncMessage) {
    if (msg.payload?.action === 'handshake-success' || msg.payload?.action === 'device-paired') {
      this.status = 'connected';
      this.listeners.forEach(l => l('connected'));
      // Mark first device as paired
      if (this.connectedDevices[0]) {
        this.connectedDevices[0].isPaired = true;
      }
    }
    this.messageListeners.forEach(listener => listener(msg));
  }

  public getStatus(): ConnectionStatus {
    return this.status;
  }

  public setStatus(newStatus: ConnectionStatus) {
    this.status = newStatus;
    this.listeners.forEach(l => l(newStatus));
  }

  public subscribeStatus(listener: (status: ConnectionStatus) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  public subscribeMessages(listener: (msg: SyncMessage) => void) {
    this.messageListeners.push(listener);
    return () => {
      this.messageListeners = this.messageListeners.filter(l => l !== listener);
    };
  }

  public sendMessage(type: SyncMessage['type'], payload: any) {
    const msg: SyncMessage = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: Date.now(),
      senderId: this.currentSession.sessionId,
      type,
      payload,
      version: this.stateVersion++
    };

    if (this.channel) {
      this.channel.postMessage(msg);
    }

    // Persist in localStorage to broadcast across tabs / windows
    try {
      localStorage.setItem('loopa_sync_msg', JSON.stringify(msg));
    } catch (e) {
      // ignore
    }

    this.messageListeners.forEach(l => l(msg));
  }

  public getConnectedDevices(): DeviceInfo[] {
    return this.connectedDevices;
  }

  public pairDevice(deviceId: string): boolean {
    const dev = this.connectedDevices.find(d => d.id === deviceId);
    if (dev) {
      dev.isPaired = true;
      dev.connectedAt = 'Ahora mismo';
      this.setStatus('connected');
      this.sendMessage('state-update', { action: 'device-paired', deviceId });
      return true;
    }
    return false;
  }

  public disconnectDevice(deviceId: string) {
    const dev = this.connectedDevices.find(d => d.id === deviceId);
    if (dev) {
      dev.isPaired = false;
      this.setStatus('disconnected');
      this.sendMessage('state-update', { action: 'device-disconnected', deviceId });
    }
  }

  public getSessionConfig(): SessionConfig {
    return this.currentSession;
  }

  public updateSessionConfig(partial: Partial<SessionConfig>) {
    this.currentSession = { ...this.currentSession, ...partial };
    this.sendMessage('state-update', { action: 'config-updated', config: this.currentSession });
  }

  public simulateHandshake(pairingCode: string): boolean {
    if (pairingCode === this.currentSession.pairingCode || pairingCode.length >= 4) {
      this.setStatus('connecting');
      setTimeout(() => {
        this.setStatus('connected');
        this.sendMessage('state-update', { action: 'handshake-success', session: this.currentSession });
      }, 800);
      return true;
    }
    return false;
  }
}

export const connectionManager = new ConnectionManager();
