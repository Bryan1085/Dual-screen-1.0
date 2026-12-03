/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppMode, ConnectionStatus } from '../types/loopa';
import { 
  Monitor, 
  Tablet, 
  Share2, 
  Layers, 
  Settings, 
  Wifi, 
  Radio, 
  SplitSquareVertical,
  ShieldAlert
} from 'lucide-react';

interface NavbarProps {
  currentMode: AppMode;
  onSelectMode: (mode: AppMode) => void;
  connectionStatus: ConnectionStatus;
  onOpenSettings: () => void;
  onOpenPairing: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentMode,
  onSelectMode,
  connectionStatus,
  onOpenSettings,
  onOpenPairing
}) => {
  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected': return 'bg-emerald-500 text-emerald-950';
      case 'connecting': return 'bg-amber-500 text-amber-950 animate-pulse';
      case 'reconnecting': return 'bg-amber-500 text-amber-950 animate-pulse';
      default: return 'bg-zinc-700 text-zinc-300';
    }
  };

  const getStatusLabel = () => {
    switch (connectionStatus) {
      case 'connected': return 'Conectado';
      case 'connecting': return 'Conectando';
      case 'reconnecting': return 'Reconectando';
      case 'failed': return 'Error';
      default: return 'Desconectado';
    }
  };

  return (
    <header className="h-16 border-b border-zinc-800 bg-zinc-900/90 backdrop-blur sticky top-0 z-50 px-4 flex items-center justify-between">
      {/* Brand & Logo */}
      <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onSelectMode('dashboard')}>
        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold shadow-lg shadow-emerald-950/50">
          <Layers className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <span className="font-black text-lg tracking-wider text-white">LOOPA</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-semibold border border-emerald-500/30">
              DUAL SCREEN
            </span>
          </div>
          <p className="text-xs text-zinc-400">Estación Profesional de Doble iPad</p>
        </div>
      </div>

      {/* Mode Navigation Tabs */}
      <nav className="hidden md:flex items-center space-x-1 bg-zinc-950/60 p-1.5 rounded-xl border border-zinc-800">
        <button
          onClick={() => onSelectMode('dashboard')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center space-x-2 transition-all ${
            currentMode === 'dashboard'
              ? 'bg-emerald-500 text-zinc-950 font-bold shadow-md shadow-emerald-500/20'
              : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
          }`}
        >
          <Monitor className="w-3.5 h-3.5" />
          <span>Panel Principal</span>
        </button>

        <button
          onClick={() => onSelectMode('host')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center space-x-2 transition-all ${
            currentMode === 'host'
              ? 'bg-emerald-500 text-zinc-950 font-bold shadow-md shadow-emerald-500/20'
              : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
          }`}
        >
          <Tablet className="w-3.5 h-3.5" />
          <span>Estación Host</span>
        </button>

        <button
          onClick={() => onSelectMode('display')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center space-x-2 transition-all ${
            currentMode === 'display'
              ? 'bg-emerald-500 text-zinc-950 font-bold shadow-md shadow-emerald-500/20'
              : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
          }`}
        >
          <Radio className="w-3.5 h-3.5" />
          <span>Receptor Display</span>
        </button>

        <button
          onClick={() => onSelectMode('universal')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center space-x-2 transition-all ${
            currentMode === 'universal'
              ? 'bg-emerald-500 text-zinc-950 font-bold shadow-md shadow-emerald-500/20'
              : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
          }`}
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>Duplicación Universal</span>
        </button>

        <button
          onClick={() => onSelectMode('simulator')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center space-x-2 transition-all ${
            currentMode === 'simulator'
              ? 'bg-indigo-500 text-white font-bold shadow-md shadow-indigo-500/20'
              : 'text-indigo-300 hover:text-white hover:bg-zinc-800/50'
          }`}
        >
          <SplitSquareVertical className="w-3.5 h-3.5" />
          <span>Simulador Dual</span>
        </button>
      </nav>

      {/* Right Actions & Status */}
      <div className="flex items-center space-x-3">
        {/* Connection Badge */}
        <button
          onClick={onOpenPairing}
          className="hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-zinc-800/80 hover:bg-zinc-800 border border-zinc-700 text-xs transition"
        >
          <div className={`w-2 h-2 rounded-full ${getStatusColor()}`} />
          <Wifi className="w-3.5 h-3.5 text-zinc-400" />
          <span className="font-medium text-zinc-200">{getStatusLabel()}</span>
        </button>

        {/* Settings button */}
        <button
          onClick={onOpenSettings}
          className="p-2 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 hover:text-white border border-zinc-700 transition"
          title="Configuración de Sesión y Transmisión"
        >
          <Settings className="w-4 h-4" />
        </button>

        {/* Pairing button */}
        <button
          onClick={onOpenPairing}
          className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 px-3.5 py-1.5 rounded-lg text-xs font-bold transition shadow-lg shadow-emerald-500/20 flex items-center space-x-1.5"
        >
          <Tablet className="w-3.5 h-3.5" />
          <span>Vincular iPad</span>
        </button>
      </div>
    </header>
  );
};
