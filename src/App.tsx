/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AppMode, ConnectionStatus, DeviceInfo, SessionConfig } from './types/loopa';
import { connectionManager } from './modules/connection/connectionManager';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { HostControlCenter } from './components/HostControlCenter';
import { DisplayReceiver } from './components/DisplayReceiver';
import { UniversalMirroring } from './components/UniversalMirroring';
import { SplitSimulator } from './components/SplitSimulator';
import { PairingModal } from './components/PairingModal';
import { SettingsModal } from './components/SettingsModal';
import { CheckCircle2, Zap } from 'lucide-react';

export default function App() {
  const [currentMode, setCurrentMode] = useState<AppMode>('dashboard');
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>(connectionManager.getStatus());
  const [connectedDevices, setConnectedDevices] = useState<DeviceInfo[]>(connectionManager.getConnectedDevices());
  const [sessionConfig, setSessionConfig] = useState<SessionConfig>(connectionManager.getSessionConfig());

  const [isPairingOpen, setIsPairingOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showSyncBanner, setShowSyncBanner] = useState(false);

  useEffect(() => {
    // If opened via ?pair=xxx, this is the secondary device (Display)
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('pair')) {
        // Auto set mode to display after connection
        const unsubs = connectionManager.subscribeStatus((status) => {
          if (status === 'connected') {
            setCurrentMode('display');
            setShowSyncBanner(true);
            setTimeout(() => setShowSyncBanner(false), 4000);
          }
        });
        return unsubs;
      }
    } catch (e) {}

    const unsubStatus = connectionManager.subscribeStatus((status) => {
      setConnectionStatus(status);
      if (status === 'connected') {
        setShowSyncBanner(true);
        setTimeout(() => setShowSyncBanner(false), 4000);
      }
    });

    const unsubMsg = connectionManager.subscribeMessages((msg) => {
      setConnectedDevices([...connectionManager.getConnectedDevices()]);
      setSessionConfig({ ...connectionManager.getSessionConfig() });

      if (msg.payload?.action === 'handshake-success') {
        setConnectionStatus('connected');
        setShowSyncBanner(true);
        setTimeout(() => setShowSyncBanner(false), 4000);
        
        // Auto open LOOPA 2.3 on both devices simultaneously
        const isReceiver = window.location.search.includes('pair');
        setCurrentMode(isReceiver ? 'display' : 'host');
      }
    });

    return () => {
      unsubStatus();
      unsubMsg();
    };
  }, []);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-zinc-950 relative">
      {/* Sync Success Banner */}
      {showSyncBanner && (
        <div className="fixed top-20 right-4 z-50 bg-emerald-500 text-zinc-950 px-5 py-3 rounded-2xl shadow-2xl flex items-center space-x-3 border border-emerald-400 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-zinc-950" />
          <div>
            <h4 className="font-bold text-xs uppercase tracking-wider">LOOPA 2.3 Sincronizado</h4>
            <p className="text-[11px] font-medium">Conexión en vivo establecida simultáneamente en ambos iPads.</p>
          </div>
        </div>
      )}

      {/* Navigation Header */}
      <Navbar
        currentMode={currentMode}
        onSelectMode={(mode) => setCurrentMode(mode)}
        connectionStatus={connectionStatus}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenPairing={() => setIsPairingOpen(true)}
      />

      {/* Main Content View */}
      <main className="flex-1 pb-16">
        {currentMode === 'dashboard' && (
          <Dashboard
            onSelectMode={(mode) => setCurrentMode(mode)}
            sessionConfig={sessionConfig}
            connectedDevices={connectedDevices}
            connectionStatus={connectionStatus}
            onOpenPairing={() => setIsPairingOpen(true)}
          />
        )}

        {currentMode === 'host' && (
          <HostControlCenter
            sessionConfig={sessionConfig}
            connectedDevices={connectedDevices}
          />
        )}

        {currentMode === 'display' && (
          <DisplayReceiver
            sessionConfig={sessionConfig}
          />
        )}

        {currentMode === 'universal' && (
          <UniversalMirroring />
        )}

        {currentMode === 'simulator' && (
          <SplitSimulator
            sessionConfig={sessionConfig}
          />
        )}
      </main>

      {/* Modals */}
      <PairingModal
        isOpen={isPairingOpen}
        onClose={() => setIsPairingOpen(false)}
        sessionConfig={sessionConfig}
        onLaunchLoopaApp={(mode) => {
          setCurrentMode(mode);
          setShowSyncBanner(true);
          setTimeout(() => setShowSyncBanner(false), 4000);
        }}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        sessionConfig={sessionConfig}
      />
    </div>
  );
}
