/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { LoopaPanel, SessionConfig } from '../types/loopa';
import { panelManager } from '../modules/panel-manager/panelManager';
import { Tablet, Monitor, ArrowLeftRight, SplitSquareVertical, Wifi, Inbox } from 'lucide-react';
import { PanelIcon } from '../lib/ui';

interface SplitSimulatorProps {
  sessionConfig: SessionConfig;
}

const DeviceFrame: React.FC<{
  side: 'host' | 'display';
  title: string;
  subtitle: string;
  footer: string;
  panels: LoopaPanel[];
}> = ({ side, title, subtitle, footer, panels }) => {
  const isHost = side === 'host';
  const Icon = isHost ? Tablet : Monitor;
  const accent = isHost ? 'text-emerald-400' : 'text-blue-400';

  return (
    <section
      aria-label={title}
      className={`rounded-[1.75rem] bg-zinc-900 border p-2 shadow-xl ${isHost ? 'border-emerald-500/30 shadow-emerald-950/20' : 'border-blue-500/30 shadow-blue-950/20'}`}
    >
      <div className="rounded-[1.4rem] bg-zinc-900 border border-zinc-800 p-4 flex flex-col gap-4 h-full">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-zinc-800">
          <div className="flex items-center gap-2 min-w-0">
            <Icon className={`w-5 h-5 shrink-0 ${accent}`} aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="font-bold text-sm text-white truncate">{title}</h2>
              <p className="text-xs text-zinc-500 truncate">{subtitle}</p>
            </div>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-semibold border shrink-0 ${
              isHost ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' : 'bg-blue-500/15 text-blue-300 border-blue-500/30'
            }`}
          >
            {panels.length} {panels.length === 1 ? 'panel' : 'paneles'}
          </span>
        </div>

        <ul className="flex flex-col gap-2.5 min-h-80 flex-1">
          {panels.length === 0 && (
            <li className="flex-1 flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-800 p-6 text-center">
              <Inbox className="w-6 h-6 text-zinc-600" aria-hidden="true" />
              <p className="text-xs text-zinc-400">Pantalla libre</p>
            </li>
          )}
          {panels.map((panel) => (
            <li
              key={panel.id}
              className={`flex items-center justify-between gap-3 p-3 rounded-xl bg-zinc-950 border border-zinc-800 transition ${
                isHost ? 'hover:border-emerald-500/40' : 'hover:border-blue-500/40'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-8 h-8 shrink-0 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                  <PanelIcon name={panel.icon} />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-white truncate">{panel.title}</h3>
                  <p className="text-xs text-zinc-500">{panel.appModule}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => panelManager.togglePanel(panel.id)}
                aria-label={`${isHost ? 'Enviar al Display' : 'Traer al Host'}: ${panel.title}`}
                className={`shrink-0 px-2.5 py-2 rounded-lg bg-zinc-800 text-zinc-300 text-xs transition flex items-center gap-1.5 ${
                  isHost ? 'hover:bg-blue-500 hover:text-zinc-950' : 'hover:bg-emerald-500 hover:text-zinc-950'
                }`}
              >
                <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{isHost ? 'Enviar al Display' : 'Traer al Host'}</span>
              </button>
            </li>
          ))}
        </ul>

        <p className="pt-3 border-t border-zinc-800 text-center text-xs text-zinc-500">{footer}</p>
      </div>
    </section>
  );
};

export const SplitSimulator: React.FC<SplitSimulatorProps> = ({ sessionConfig }) => {
  const [panels, setPanels] = useState<LoopaPanel[]>(panelManager.getPanels());

  useEffect(() => panelManager.subscribe(setPanels), []);

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-zinc-900 border border-zinc-800 rounded-2xl p-4 gap-4">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 shrink-0 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <SplitSquareVertical className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-base font-bold text-white">Simulador Dual Lado a Lado</h1>
            <p className="text-xs text-zinc-400 text-pretty">
              Prueba el Host y el Display a la vez. Abre esta app en otra pestaña para ver la sincronización en vivo.
            </p>
          </div>
        </div>
        <span className="flex items-center gap-2 bg-zinc-950 px-3 py-1.5 rounded-xl border border-zinc-800 text-xs text-zinc-300">
          <Wifi className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
          Canal de datos activo (12ms)
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DeviceFrame
          side="host"
          title="iPad A16 (Estación Host)"
          subtitle={`Sesión ${sessionConfig.sessionId}`}
          footer="Visor 3D principal y controles de esculpido"
          panels={panels.filter((p) => p.location === 'host')}
        />
        <DeviceFrame
          side="display"
          title="iPad Air (Pantalla Secundaria)"
          subtitle="IP 192.168.1.105"
          footer="Editores de nodos, materiales y referencias"
          panels={panels.filter((p) => p.location === 'display')}
        />
      </div>
    </div>
  );
};
