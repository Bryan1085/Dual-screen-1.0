/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppMode, ConnectionStatus } from '../types/loopa';
import { Layers, Settings, Wifi, Tablet } from 'lucide-react';
import { NAV_ITEMS, STATUS_META } from '../lib/ui';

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
  const status = STATUS_META[connectionStatus];

  return (
    <header className="h-16 border-b border-zinc-800 bg-zinc-900/90 backdrop-blur sticky top-0 z-50 px-4 flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={() => onSelectMode('dashboard')}
        className="flex items-center gap-3 rounded-xl text-left min-w-0"
        aria-label="LOOPA Dual Screen, ir al panel principal"
      >
        <span className="w-10 h-10 shrink-0 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
          <Layers className="w-5 h-5" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="flex items-center gap-2">
            <span className="font-black text-lg tracking-wider text-white">LOOPA</span>
            <span className="hidden xs:inline sm:inline text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-semibold border border-emerald-500/30 whitespace-nowrap">
              DUAL SCREEN
            </span>
          </span>
          <span className="hidden lg:block text-xs text-zinc-400 truncate">Estación Profesional de Doble iPad</span>
        </span>
      </button>

      <nav aria-label="Modos de la aplicación" className="hidden md:flex items-center gap-1 bg-zinc-950/60 p-1.5 rounded-xl border border-zinc-800">
        {NAV_ITEMS.map(({ mode, label, shortLabel, icon: Icon }) => {
          const active = currentMode === mode;
          return (
            <button
              key={mode}
              type="button"
              onClick={() => onSelectMode(mode)}
              aria-current={active ? 'page' : undefined}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 transition-all whitespace-nowrap ${
                active
                  ? 'bg-emerald-500 text-zinc-950 font-bold shadow-md shadow-emerald-500/20'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="xl:hidden">{shortLabel}</span>
              <span className="hidden xl:inline">{label}</span>
            </button>
          );
        })}
      </nav>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenPairing}
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-800/80 hover:bg-zinc-800 border border-zinc-700 text-xs transition"
          aria-label={`Estado de conexión: ${status.label}`}
        >
          <span className={`w-2 h-2 rounded-full ${status.dot}`} aria-hidden="true" />
          <Wifi className="w-3.5 h-3.5 text-zinc-400" aria-hidden="true" />
          <span className="font-medium text-zinc-200">{status.label}</span>
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          className="p-2 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 hover:text-white border border-zinc-700 transition"
          aria-label="Configuración de sesión y transmisión"
          title="Configuración de sesión y transmisión"
        >
          <Settings className="w-4 h-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onOpenPairing}
          className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 p-2 sm:px-3.5 sm:py-1.5 rounded-lg text-xs font-bold transition shadow-lg shadow-emerald-500/20 flex items-center gap-1.5"
        >
          <Tablet className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Vincular iPad</span>
        </button>
      </div>
    </header>
  );
};
