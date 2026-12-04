/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { AppMode, ConnectionStatus, DeviceInfo, SessionConfig } from './types/loopa';
import { connectionManager } from './modules/connection/connectionManager';
import { APP_MODES } from './lib/ui';
import { Navbar } from './components/Navbar';
import { MobileTabBar } from './components/MobileTabBar';
import { Dashboard } from './components/Dashboard';
import { HostControlCenter } from './components/HostControlCenter';
import { DisplayReceiver } from './components/DisplayReceiver';
import { UniversalMirroring } from './components/UniversalMirroring';
import { SplitSimulator } from './components/SplitSimulator';
import { PairingModal } from './components/PairingModal';
import { SettingsModal } from './components/SettingsModal';

const readModeFromUrl = (): AppMode => {
  const hash = window.location.hash.replace('#', '') as AppMode;
  if (APP_MODES.includes(hash)) return hash;
  // A device opening a pairing link is the secondary screen.
  if (new URLSearchParams(window.location.search).has('pair')) return 'display';
  return 'dashboard';
};

export default function App() {
  const [currentMode, setCurrentMode] = useState<AppMode>(readModeFromUrl);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>(connectionManager.getStatus());
  const [connectedDevices, setConnectedDevices] = useState<DeviceInfo[]>(connectionManager.getConnectedDevices());
  const [sessionConfig, setSessionConfig] = useState<SessionConfig>(connectionManager.getSessionConfig());

  const [isPairingOpen, setIsPairingOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    const unsubStatus = connectionManager.subscribeStatus(setConnectionStatus);
    const unsubMsg = connectionManager.subscribeMessages(() => {
      setConnectedDevices([...connectionManager.getConnectedDevices()]);
      setSessionConfig({ ...connectionManager.getSessionConfig() });
    });

    const onHashChange = () => setCurrentMode(readModeFromUrl());
    window.addEventListener('hashchange', onHashChange);

    return () => {
      unsubStatus();
      unsubMsg();
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  const selectMode = useCallback((mode: AppMode) => {
    setCurrentMode(mode);
    if (window.location.hash !== `#${mode}`) {
      window.history.pushState(null, '', `#${mode}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openPairing = useCallback(() => setIsPairingOpen(true), []);

  return (
    <div className="min-h-dvh bg-zinc-950 text-zinc-100 flex flex-col font-sans">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[70] focus:px-3 focus:py-2 focus:rounded-lg focus:bg-emerald-500 focus:text-zinc-950 focus:font-bold"
      >
        Saltar al contenido
      </a>

      <Navbar
        currentMode={currentMode}
        onSelectMode={selectMode}
        connectionStatus={connectionStatus}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenPairing={openPairing}
      />

      <main id="contenido" key={currentMode} className="view-enter flex-1 pb-28 md:pb-16">
        {currentMode === 'dashboard' && (
          <Dashboard
            onSelectMode={selectMode}
            sessionConfig={sessionConfig}
            connectedDevices={connectedDevices}
            connectionStatus={connectionStatus}
            onOpenPairing={openPairing}
          />
        )}

        {currentMode === 'host' && (
          <HostControlCenter sessionConfig={sessionConfig} connectionStatus={connectionStatus} onOpenPairing={openPairing} />
        )}

        {currentMode === 'display' && (
          <DisplayReceiver sessionConfig={sessionConfig} connectionStatus={connectionStatus} />
        )}

        {currentMode === 'universal' && <UniversalMirroring />}

        {currentMode === 'simulator' && <SplitSimulator sessionConfig={sessionConfig} />}
      </main>

      <MobileTabBar currentMode={currentMode} onSelectMode={selectMode} />

      <PairingModal
        isOpen={isPairingOpen}
        onClose={() => setIsPairingOpen(false)}
        sessionConfig={sessionConfig}
        onPaired={() => selectMode('host')}
      />

      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} sessionConfig={sessionConfig} />
    </div>
  );
}
