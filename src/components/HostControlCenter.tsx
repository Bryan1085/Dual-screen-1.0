/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ConnectionStatus, LoopaPanel, LoopaPanelId, PanelScreenLocation, SessionConfig } from '../types/loopa';
import { panelManager } from '../modules/panel-manager/panelManager';
import { ArrowLeftRight, Tablet, Monitor, Wifi, Activity, Layers, RotateCcw, Zap, Inbox } from 'lucide-react';
import { PanelIcon, STATUS_META } from '../lib/ui';

interface HostControlCenterProps {
  sessionConfig: SessionConfig;
  connectionStatus: ConnectionStatus;
  onOpenPairing: () => void;
}

type InsightTab = 'panels' | 'viewport' | 'nodes';

const SCREEN_META = {
  host: {
    title: 'Pantalla Principal',
    device: 'iPad A16 Host',
    icon: Tablet,
    accent: 'text-emerald-400',
    hoverBorder: 'hover:border-emerald-500/40',
    moveBtn: 'hover:bg-blue-500 hover:text-zinc-950',
    moveLabel: 'Enviar a pantalla secundaria',
    empty: 'Todos los paneles están en la pantalla secundaria.'
  },
  display: {
    title: 'Pantalla Secundaria',
    device: 'iPad Air Display',
    icon: Monitor,
    accent: 'text-blue-400',
    hoverBorder: 'hover:border-blue-500/40',
    moveBtn: 'hover:bg-emerald-500 hover:text-zinc-950',
    moveLabel: 'Devolver a pantalla Host',
    empty: 'Envía paneles desde el Host para usarlos en el segundo iPad.'
  }
} as const;

const ScreenColumn: React.FC<{
  location: 'host' | 'display';
  panels: LoopaPanel[];
  onTransfer: (panel: LoopaPanel) => void;
}> = ({ location, panels, onTransfer }) => {
  const meta = SCREEN_META[location];
  const Icon = meta.icon;

  return (
    <section aria-labelledby={`screen-${location}`} className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-zinc-800">
        <div className="flex items-center gap-2 min-w-0">
          <Icon className={`w-5 h-5 shrink-0 ${meta.accent}`} aria-hidden="true" />
          <h2 id={`screen-${location}`} className="font-bold text-sm text-white truncate">
            {meta.title} <span className="text-zinc-500 font-medium">· {meta.device}</span>
          </h2>
        </div>
        <span className={`text-xs font-medium shrink-0 ${meta.accent}`}>
          {panels.length} {panels.length === 1 ? 'panel' : 'paneles'}
        </span>
      </div>

      <ul className="flex flex-col gap-2.5 min-h-64">
        {panels.length === 0 && (
          <li className="flex-1 flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-800 p-6 text-center">
            <Inbox className="w-6 h-6 text-zinc-600" aria-hidden="true" />
            <p className="text-xs text-zinc-400 max-w-56 text-pretty">{meta.empty}</p>
          </li>
        )}
        {panels.map((panel) => (
          <li
            key={panel.id}
            className={`flex items-center justify-between gap-3 p-3 rounded-xl bg-zinc-950 border border-zinc-800 transition ${meta.hoverBorder}`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 shrink-0 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                <PanelIcon name={panel.icon} />
              </span>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-white truncate">{panel.title}</h3>
                <p className="text-xs text-zinc-500">{panel.appModule}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onTransfer(panel)}
              className={`p-2.5 shrink-0 rounded-lg bg-zinc-800 text-zinc-300 transition ${meta.moveBtn}`}
              aria-label={`${meta.moveLabel}: ${panel.title}`}
              title={meta.moveLabel}
            >
              <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};

const locationLabel = (location: PanelScreenLocation) =>
  location === 'host' ? 'Pantalla Host' : location === 'display' ? 'Pantalla Display' : 'Minimizado';

export const HostControlCenter: React.FC<HostControlCenterProps> = ({ sessionConfig, connectionStatus, onOpenPairing }) => {
  const [panels, setPanels] = useState<LoopaPanel[]>(panelManager.getPanels());
  const [activeTab, setActiveTab] = useState<InsightTab>('panels');

  useEffect(() => panelManager.subscribe(setPanels), []);

  const handleTransfer = (panel: LoopaPanel) => panelManager.togglePanel(panel.id);

  const hostPanels = panels.filter((p) => p.location === 'host');
  const displayPanels = panels.filter((p) => p.location === 'display');
  const status = STATUS_META[connectionStatus];
  const hostShare = panels.length ? Math.round((hostPanels.length / panels.length) * 100) : 0;

  const focusPanel = (id: LoopaPanelId) => panels.find((p) => p.id === id);
  const tabs: { id: InsightTab; label: string }[] = [
    { id: 'panels', label: 'Distribución' },
    { id: 'viewport', label: 'Visor 3D' },
    { id: 'nodes', label: 'Editor de Nodos' }
  ];

  const renderFocus = (id: LoopaPanelId, stat: string, description: string) => {
    const panel = focusPanel(id);
    if (!panel) return null;
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center">
          <PanelIcon name={panel.icon} className="w-6 h-6" />
        </span>
        <div className="flex flex-col gap-1">
          <h4 className="text-sm font-bold text-white">{panel.title}</h4>
          <p className="text-xs text-zinc-400 max-w-md leading-relaxed text-pretty">{description}</p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="px-3 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 font-mono">{stat}</span>
          <span className="px-3 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-300">
            Ubicación: <span className={panel.location === 'host' ? 'text-emerald-400' : 'text-blue-400'}>{locationLabel(panel.location)}</span>
          </span>
        </div>
        <button
          type="button"
          onClick={() => handleTransfer(panel)}
          className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs font-semibold text-white flex items-center gap-2 transition"
        >
          <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
          {panel.location === 'host' ? 'Mover a la pantalla secundaria' : 'Traer a la pantalla Host'}
        </button>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-zinc-900 border border-zinc-800 rounded-2xl p-4 gap-4">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Tablet className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base font-bold text-white">Estación Host (iPad A16)</h1>
              <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${status.badge}`}>{status.label}</span>
            </div>
            <p className="text-xs text-zinc-400">
              Código de emparejamiento: <span className="text-emerald-400 font-mono font-bold">{sessionConfig.pairingCode}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-2 bg-zinc-950 px-3 py-1.5 rounded-xl border border-zinc-800 text-xs text-zinc-300">
            <Wifi className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
            Wi-Fi local (12ms)
          </span>
          <span className="flex items-center gap-2 bg-zinc-950 px-3 py-1.5 rounded-xl border border-zinc-800 text-xs text-zinc-300">
            <Activity className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
            {sessionConfig.fps} FPS · {sessionConfig.quality.toUpperCase()}
          </span>
          <span className="flex items-center gap-2 bg-zinc-950 px-3 py-1.5 rounded-xl border border-zinc-800 text-xs text-zinc-300">
            <Zap className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
            {'Sincronización < 15ms'}
          </span>
          {connectionStatus !== 'connected' && (
            <button
              type="button"
              onClick={onOpenPairing}
              className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold transition"
            >
              Vincular iPad
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-zinc-400 text-pretty">
          Pulsa <ArrowLeftRight className="inline w-3.5 h-3.5 -mt-0.5" aria-label="transferir" /> para mover un panel entre pantallas. La distribución se guarda y se sincroniza con las demás pestañas o dispositivos.
        </p>
        <button
          type="button"
          onClick={() => panelManager.resetLayout()}
          className="shrink-0 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-300 flex items-center gap-1.5 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Restablecer
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ScreenColumn location="host" panels={hostPanels} onTransfer={handleTransfer} />
        <ScreenColumn location="display" panels={displayPanels} onTransfer={handleTransfer} />
      </div>

      <section aria-labelledby="suite-title" className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 md:p-6 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            <h3 id="suite-title" className="font-bold text-sm text-white">Integración LOOPA Suite</h3>
          </div>
          <div role="tablist" aria-label="Vista de integración" className="flex gap-1 bg-zinc-950 p-1 rounded-xl border border-zinc-800 self-start">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                aria-controls="suite-panel"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  activeTab === tab.id ? 'bg-emerald-500 text-zinc-950 font-bold' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div id="suite-panel" role="tabpanel" className="bg-zinc-950 rounded-xl p-6 border border-zinc-800 min-h-56 flex flex-col justify-center">
          {activeTab === 'panels' && (
            <div className="flex flex-col gap-4">
              <div className="flex justify-between text-xs">
                <span className="text-emerald-400 font-semibold">Host · {hostPanels.length}</span>
                <span className="text-blue-400 font-semibold">Display · {displayPanels.length}</span>
              </div>
              <div
                className="h-3 rounded-full bg-blue-500/30 overflow-hidden"
                role="img"
                aria-label={`${hostShare}% de los paneles en el Host`}
              >
                <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${hostShare}%` }} />
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed text-pretty">
                {displayPanels.length === 0
                  ? 'El segundo iPad no tiene paneles asignados. Envía el Editor de Nodos o Materiales para liberar espacio en el Visor 3D.'
                  : hostPanels.length === 0
                    ? 'Todos los paneles están en el segundo iPad. Considera traer el Visor 3D de vuelta al Host.'
                    : 'Los cambios en materiales o gráficos de nodos se sincronizan al instante entre ambas pantallas.'}
              </p>
            </div>
          )}
          {activeTab === 'viewport' &&
            renderFocus('viewport-3d', 'Polígonos: 48.290', 'Renderizado en tiempo real del modelo activo. Mantenerlo en el Host deja la pantalla secundaria libre para herramientas.')}
          {activeTab === 'nodes' &&
            renderFocus('node-editor', 'Nodos shader: 14 conectados', 'Edita gráficos de materiales con toque directo. Funciona mejor en la pantalla secundaria junto a la Biblioteca de Materiales.')}
        </div>
      </section>
    </div>
  );
};
