/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppMode, ConnectionStatus, DeviceInfo, SessionConfig } from '../types/loopa';
import { 
  Tablet, 
  Monitor, 
  Share2, 
  QrCode, 
  Wifi, 
  Battery, 
  Activity, 
  CheckCircle2, 
  Plus, 
  ArrowRight, 
  Sliders, 
  ShieldCheck,
  SplitSquareVertical,
  Cpu,
  RefreshCw,
  Zap
} from 'lucide-react';

import { SessionQR } from './SessionQR';
import { STATUS_META, copyToClipboard } from '../lib/ui';

interface DashboardProps {
  onSelectMode: (mode: AppMode) => void;
  sessionConfig: SessionConfig;
  connectedDevices: DeviceInfo[];
  connectionStatus: ConnectionStatus;
  onOpenPairing: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  onSelectMode,
  sessionConfig,
  connectedDevices,
  connectionStatus,
  onOpenPairing
}) => {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');

  const handleCopyCode = async () => {
    const ok = await copyToClipboard(sessionConfig.pairingCode);
    setCopyState(ok ? 'copied' : 'error');
    setTimeout(() => setCopyState('idle'), 2000);
  };

  const status = STATUS_META[connectionStatus];

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 flex flex-col gap-8">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-zinc-900 via-zinc-900/90 to-emerald-950/40 border border-zinc-800 p-6 md:p-10 shadow-2xl">
        <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex flex-col gap-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
              <Zap className="w-3.5 h-3.5" />
              <span>Ecosistema LOOPA Suite v3.4</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight">
              Estación de Trabajo <span className="text-emerald-400">Doble Pantalla</span>
            </h1>
            <p className="text-zinc-400 text-sm md:text-base leading-relaxed">
              Convierte tu segundo iPad en una pantalla de trabajo independiente y sincronizada en tiempo real. Transfiere paneles como el Editor de Nodos, Diseño UV y Materiales al instante mientras mantienes el Visor 3D en tu iPad principal.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <button
              onClick={() => onSelectMode('host')}
              className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 transition transform active:scale-95"
            >
              <Tablet className="w-4 h-4" />
              <span>Iniciar Estación Host</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onSelectMode('simulator')}
              className="px-6 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-sm border border-zinc-700 flex items-center justify-center gap-2 transition"
            >
              <SplitSquareVertical className="w-4 h-4" />
              <span>Abrir Simulador Dual</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Mode Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Mode 1: Host / Dual */}
        <button
          type="button"
          onClick={() => onSelectMode('host')}
          className="group text-left w-full rounded-2xl bg-zinc-900/80 hover:bg-zinc-900 border border-zinc-800 hover:border-emerald-500/50 p-6 transition-all duration-300 shadow-lg hover:shadow-emerald-950/30 flex flex-col justify-between"
        >
          <div className="flex flex-col gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
              <Tablet className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors">
                Estación LOOPA Dual
              </h3>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                Modo Host principal. Administra los iPad conectados, transfiere paneles entre pantallas y ejecuta operaciones de modelado 3D sincronizadas.
              </p>
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-zinc-800 flex items-center justify-between text-xs font-semibold text-emerald-400">
            <span>Host y Gestor de Paneles</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
          </div>
        </button>

        {/* Mode 2: Display Receiver */}
        <button
          type="button"
          onClick={() => onSelectMode('display')}
          className="group text-left w-full rounded-2xl bg-zinc-900/80 hover:bg-zinc-900 border border-zinc-800 hover:border-emerald-500/50 p-6 transition-all duration-300 shadow-lg hover:shadow-emerald-950/30 flex flex-col justify-between"
        >
          <div className="flex flex-col gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
              <Monitor className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors">
                Receptor de Pantalla Secundaria
              </h3>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                Conecta tu segundo iPad para recibir paneles en vivo, interacción táctil y vistas de edición de nodos con latencia inferior a 15ms.
              </p>
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-zinc-800 flex items-center justify-between text-xs font-semibold text-blue-400">
            <span>Vista Cliente Display</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
          </div>
        </button>

        {/* Mode 3: Universal Mirroring */}
        <button
          type="button"
          onClick={() => onSelectMode('universal')}
          className="group text-left w-full rounded-2xl bg-zinc-900/80 hover:bg-zinc-900 border border-zinc-800 hover:border-emerald-500/50 p-6 transition-all duration-300 shadow-lg hover:shadow-emerald-950/30 flex flex-col justify-between"
        >
          <div className="flex flex-col gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
              <Share2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white group-hover:text-purple-400 transition-colors">
                Duplicación Remota Universal
              </h3>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                Transmite pantallas de otras aplicaciones de iPadOS mediante protocolos compatibles con ReplayKit y controles remotos en tiempo real.
              </p>
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-zinc-800 flex items-center justify-between text-xs font-semibold text-purple-400">
            <span>Transmisor ReplayKit</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
          </div>
        </button>
      </div>

      {/* Session Details & Paired Devices Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Session Status & QR Card */}
        <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <QrCode className="w-5 h-5 text-emerald-400" />
              <span>QR de Sesión Activa</span>
            </h2>
            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border ${status.badge}`}>
              {status.label}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center bg-zinc-950 p-6 rounded-2xl border border-zinc-800 text-center gap-4">
            <SessionQR pairingCode={sessionConfig.pairingCode} size={136} />
            <div className="flex flex-col gap-1">
              <p className="text-xs text-zinc-400">Código de Emparejamiento</p>
              <div className="flex items-center gap-2 justify-center">
                <span className="text-xl font-mono font-bold tracking-widest text-emerald-400">
                  {sessionConfig.pairingCode}
                </span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  aria-live="polite"
                  className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-xs rounded text-zinc-300 transition"
                >
                  {copyState === 'copied' ? '¡Copiado!' : copyState === 'error' ? 'No disponible' : 'Copiar'}
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={onOpenPairing}
            className="w-full py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-xs border border-zinc-700 transition flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span>Escanear QR / Conectar Nuevo iPad</span>
          </button>
        </div>

        {/* Connected Devices List */}
        <div className="lg:col-span-2 rounded-2xl bg-zinc-900 border border-zinc-800 p-6 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Tablet className="w-5 h-5 text-emerald-400" />
              <span>Pantallas iPad Conectadas ({connectedDevices.length})</span>
            </h2>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span>Red Wi-Fi Local Activa</span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {connectedDevices.map((device) => (
              <div
                key={device.id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-zinc-700 transition gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    device.isPaired ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'bg-zinc-800 text-zinc-400'
                  }`}>
                    <Tablet className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-white">{device.name}</span>
                      {device.isPaired && (
                        <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 font-semibold">
                          Pantalla Activa
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400 mt-1">
                      <span>IP: {device.ipAddress}</span>
                      <span>•</span>
                      <span>Latencia: {device.latencyMs}ms</span>
                      <span>•</span>
                      <span>{device.resolution}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                  {device.batteryLevel && (
                    <div className="flex items-center gap-1 text-xs text-zinc-400 bg-zinc-900 px-2.5 py-1 rounded-lg border border-zinc-800">
                      <Battery className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{device.batteryLevel}%</span>
                    </div>
                  )}
                  <button
                    onClick={() => onSelectMode('host')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                      device.isPaired
                        ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30'
                        : 'bg-zinc-800 hover:bg-zinc-700 text-white'
                    }`}
                  >
                    {device.isPaired ? 'Gestionar Paneles' : 'Emparejar y Conectar'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Hardware Reference Note */}
          <div className="p-4 rounded-xl bg-zinc-950/60 border border-zinc-800/80 flex items-start gap-3 text-xs text-zinc-400">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-zinc-200">Optimización para Ecosistema iPad:</span> Probado para iPad A16 (11.ª gen.) como Host e iPad Air como pantalla secundaria. Utiliza WebRTC DataChannels para sincronización de estado con latencia menor a 15ms por Wi-Fi local.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
