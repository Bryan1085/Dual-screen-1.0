/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { ConnectionStatus, LoopaPanel, SessionConfig } from '../types/loopa';
import { panelManager } from '../modules/panel-manager/panelManager';
import { connectionManager } from '../modules/connection/connectionManager';
import { Monitor, Maximize2, Minimize2, QrCode, Camera, CheckCircle2, ArrowLeftRight, Loader2 } from 'lucide-react';
import { PanelIcon, STATUS_META } from '../lib/ui';

interface DisplayReceiverProps {
  sessionConfig: SessionConfig;
  connectionStatus: ConnectionStatus;
}

const MATERIALS = [
  { name: 'Metal', className: 'bg-emerald-600/30 border-emerald-500/50 text-emerald-300' },
  { name: 'Vidrio', className: 'bg-blue-600/30 border-blue-500/50 text-blue-300' },
  { name: 'Madera', className: 'bg-amber-600/30 border-amber-500/50 text-amber-300' },
  { name: 'Carbono', className: 'bg-purple-600/30 border-purple-500/50 text-purple-300' }
];

const PanelBody: React.FC<{ panel: LoopaPanel }> = ({ panel }) => {
  const [selectedMaterial, setSelectedMaterial] = useState('Metal');

  if (panel.id === 'node-editor') {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-xs text-zinc-400">
          <span>Gráfico de nodos shader</span>
          <span className="text-blue-400">Auto-sincronización activa</span>
        </div>
        <div className="h-32 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(#3f3f46_1px,transparent_1px)] [background-size:16px_16px] opacity-30" />
          <div className="px-4 py-2 rounded-lg bg-blue-500/20 border border-blue-500/40 text-blue-300 text-xs font-bold relative">
            Nodo de salida de material PBR
          </div>
        </div>
      </div>
    );
  }

  if (panel.id === 'materials') {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-xs text-zinc-400">
          <span>Biblioteca PBR</span>
          <span className="text-purple-400">Seleccionado: {selectedMaterial}</span>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {MATERIALS.map((m) => (
            <button
              key={m.name}
              type="button"
              aria-pressed={selectedMaterial === m.name}
              onClick={() => setSelectedMaterial(m.name)}
              className={`h-16 rounded-lg border flex items-center justify-center text-xs font-bold transition ${m.className} ${
                selectedMaterial === m.name ? 'ring-2 ring-offset-2 ring-offset-zinc-950 ring-white/70' : 'opacity-80 hover:opacity-100'
              }`}
            >
              {m.name}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="h-32 rounded-lg bg-zinc-900 border border-zinc-800 flex flex-col items-center justify-center gap-2 text-xs text-zinc-400">
      <PanelIcon name={panel.icon} className="w-6 h-6" />
      Interfaz táctil interactiva lista
    </div>
  );
};

export const DisplayReceiver: React.FC<DisplayReceiverProps> = ({ sessionConfig, connectionStatus }) => {
  const [panels, setPanels] = useState<LoopaPanel[]>(panelManager.getPanelsByLocation('display'));
  const [isFullscreen, setIsFullscreen] = useState(!!document.fullscreenElement);
  const [scanState, setScanState] = useState<'idle' | 'scanning' | 'success'>('idle');
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const fullscreenSupported = typeof document.documentElement.requestFullscreen === 'function';

  useEffect(() => {
    const unsubscribe = panelManager.subscribe((all) => setPanels(all.filter((p) => p.location === 'display')));
    // Keep the button label in sync when the user exits fullscreen with Esc or a gesture.
    const onFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      unsubscribe();
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      timers.current.forEach(clearTimeout);
    };
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.();
    }
  };

  const handleScanQR = () => {
    setScanState('scanning');
    timers.current.push(
      setTimeout(() => {
        connectionManager.simulateHandshake(sessionConfig.pairingCode);
        setScanState('success');
        timers.current.push(setTimeout(() => setScanState('idle'), 2500));
      }, 1500)
    );
  };

  const status = STATUS_META[connectionStatus];
  const isConnected = connectionStatus === 'connected';

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-zinc-900 border border-zinc-800 rounded-2xl p-4 gap-4">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 shrink-0 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <Monitor className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base font-bold text-white">Receptor de Pantalla Secundaria</h1>
              <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${status.badge}`}>{status.label}</span>
            </div>
            <p className="text-xs text-zinc-400">
              {isConnected
                ? `Recibiendo ${panels.length} ${panels.length === 1 ? 'panel' : 'paneles'} de ${sessionConfig.hostName}.`
                : 'Escanea el QR del Host o abre su enlace de emparejamiento para conectar.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <button
            type="button"
            onClick={handleScanQR}
            disabled={scanState === 'scanning'}
            className="flex-1 md:flex-none px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition"
          >
            {scanState === 'scanning' ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Camera className="w-4 h-4" aria-hidden="true" />
            )}
            {scanState === 'scanning' ? 'Escaneando...' : isConnected ? 'Reconectar' : 'Escanear QR Host'}
          </button>
          {fullscreenSupported && (
            <button
              type="button"
              onClick={toggleFullscreen}
              className="px-3.5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-xs border border-zinc-700 flex items-center gap-2 transition"
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" /> : <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />}
              {isFullscreen ? 'Salir' : 'Pantalla completa'}
            </button>
          )}
        </div>
      </div>

      <div aria-live="polite">
        {scanState === 'scanning' && (
          <div className="rounded-2xl bg-zinc-900 border border-blue-500/50 p-8 text-center flex flex-col items-center gap-4">
            <div className="w-24 h-24 rounded-3xl bg-blue-500/10 border-2 border-dashed border-blue-400 flex items-center justify-center text-blue-400 relative">
              <Camera className="w-10 h-10" aria-hidden="true" />
              <div className="absolute inset-0 border-2 border-blue-400 rounded-3xl animate-ping opacity-25" />
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-bold text-white">Buscando código QR del Host...</h2>
              <p className="text-xs text-zinc-400">Apunta la cámara del segundo iPad hacia la pantalla del Host</p>
            </div>
          </div>
        )}

        {scanState === 'success' && (
          <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/40 p-5 flex items-center justify-center gap-2 text-center">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
            <p className="text-sm font-bold text-emerald-300">Conectado a la sesión Host.</p>
          </div>
        )}
      </div>

      {panels.length === 0 ? (
        <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-12 text-center flex flex-col items-center gap-4">
          <span className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
            {isConnected ? <ArrowLeftRight className="w-8 h-8" aria-hidden="true" /> : <QrCode className="w-8 h-8" aria-hidden="true" />}
          </span>
          <div className="flex flex-col gap-1">
            <h2 className="text-base font-bold text-white">
              {isConnected ? 'Sin paneles asignados' : 'Receptor esperando conexión'}
            </h2>
            <p className="text-sm text-zinc-400 max-w-md text-pretty">
              {isConnected
                ? 'Envía paneles desde la Estación Host y aparecerán aquí al instante.'
                : 'Escanea el código QR de la Estación Host para sincronizar y recibir paneles en tiempo real.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {panels.map((panel) => (
            <article key={panel.id} className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 md:p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 shrink-0 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center">
                    <PanelIcon name={panel.icon} className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-white truncate">{panel.title}</h3>
                    <p className="text-xs text-zinc-400">{panel.appModule}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => panelManager.movePanel(panel.id, 'host')}
                  className="p-2.5 shrink-0 rounded-lg bg-zinc-800 hover:bg-emerald-500 hover:text-zinc-950 text-zinc-300 transition"
                  aria-label={`Devolver al Host: ${panel.title}`}
                  title="Devolver al Host"
                >
                  <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="bg-zinc-950 rounded-xl p-4 border border-zinc-800">
                <PanelBody panel={panel} />
              </div>

              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Respuesta táctil habilitada</span>
                <span className="text-emerald-400 font-medium">{'< 15ms'}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
