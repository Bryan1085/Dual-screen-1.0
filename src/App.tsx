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

export default function App() {
  const [currentMode, setCurrentMode] = useState<AppMode>('dashboard');
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>(connectionManager.getStatus());
  const [connectedDevices, setConnectedDevices] = useState<DeviceInfo[]>(connectionManager.getConnectedDevices());
  const [sessionConfig, setSessionConfig] = useState<SessionConfig>(connectionManager.getSessionConfig());

  const [isPairingOpen, setIsPairingOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    const unsubStatus = connectionManager.subscribeStatus((status) => {
      setConnectionStatus(status);
    });

    const unsubMsg = connectionManager.subscribeMessages(() => {
      setConnectedDevices([...connectionManager.getConnectedDevices()]);
      setSessionConfig({ ...connectionManager.getSessionConfig() });
    });

    return () => {
      unsubStatus();
      unsubMsg();
    };
  }, []);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-zinc-950">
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
        onLaunchLoopaApp={(mode) => setCurrentMode(mode)}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        sessionConfig={sessionConfig}
      />
    </div>
  );
}
