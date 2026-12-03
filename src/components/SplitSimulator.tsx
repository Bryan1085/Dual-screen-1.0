/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { LoopaPanel, PanelScreenLocation, SessionConfig } from '../types/loopa';
import { panelManager } from '../modules/panel-manager/panelManager';
import { connectionManager } from '../modules/connection/connectionManager';
import { 
  Tablet, 
  Monitor, 
  ArrowLeftRight, 
  SplitSquareVertical, 
  Box, 
  Network, 
  Palette, 
  Wand2, 
  Wifi, 
  Activity, 
  Maximize2 
} from 'lucide-react';

interface SplitSimulatorProps {
  sessionConfig: SessionConfig;
}

export const SplitSimulator: React.FC<SplitSimulatorProps> = ({ sessionConfig }) => {
  const [panels, setPanels] = useState<LoopaPanel[]>(panelManager.getPanels());

  useEffect(() => {
    const unsubscribe = panelManager.subscribe((updated) => {
      setPanels(updated);
    });
    return unsubscribe;
  }, []);

  const handleTransfer = (panelId: any, currentLocation: PanelScreenLocation) => {
    const newLocation: PanelScreenLocation = currentLocation === 'host' ? 'display' : 'host';
    panelManager.movePanel(panelId, newLocation);
    connectionManager.sendMessage('panel-move', { panelId, newLocation });
  };

  const hostPanels = panels.filter(p => p.location === 'host');
  const displayPanels = panels.filter(p => p.location === 'display');

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-zinc-900 border border-zinc-800 rounded-2xl p-4 gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold">
            <SplitSquareVertical className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white">Simulador Dual Lado a Lado</h1>
            <p className="text-xs text-zinc-400">Prueba el Host (iPad A16) y el Display (iPad Air) simultáneamente en tiempo real.</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 bg-zinc-950 px-3 py-1.5 rounded-xl border border-zinc-800 text-xs text-zinc-300">
            <Wifi className="w-3.5 h-3.5 text-emerald-400" />
            <span>Canal de Datos WebRTC Activo (12ms)</span>
          </div>
        </div>
      </div>

      {/* Side by Side Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Host Device */}
        <div className="rounded-2xl bg-zinc-900 border border-emerald-500/30 p-5 space-y-4 shadow-xl shadow-emerald-950/20 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <div className="flex items-center space-x-2">
              <Tablet className="w-5 h-5 text-emerald-400" />
              <div>
                <h2 className="font-bold text-sm text-white">iPad A16 (Estación Host)</h2>
                <p className="text-[10px] text-zinc-400">ID de Sesión: {sessionConfig.sessionId}</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              {hostPanels.length} Paneles
            </span>
          </div>

          <div className="space-y-3 min-h-[360px]">
            {hostPanels.map((panel) => (
              <div
                key={panel.id}
                className="flex items-center justify-between p-3 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-emerald-500/40 transition"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-7 h-7 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-emerald-400 font-bold text-xs">
                    {panel.title[0]}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white">{panel.title}</h3>
                    <p className="text-[10px] text-zinc-400">{panel.appModule}</p>
                  </div>
                </div>

                <button
                  onClick={() => handleTransfer(panel.id, panel.location)}
                  className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-emerald-500 hover:text-zinc-950 text-zinc-300 text-xs transition flex items-center space-x-1"
                >
                  <span>Enviar al Display</span>
                  <ArrowLeftRight className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-zinc-800 text-center text-xs text-zinc-400">
            Visor 3D Principal y Controles de Esculpido
          </div>
        </div>

        {/* Right: Display Device */}
        <div className="rounded-2xl bg-zinc-900 border border-blue-500/30 p-5 space-y-4 shadow-xl shadow-blue-950/20 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <div className="flex items-center space-x-2">
              <Monitor className="w-5 h-5 text-blue-400" />
              <div>
                <h2 className="font-bold text-sm text-white">iPad Air (Pantalla Secundaria)</h2>
                <p className="text-[10px] text-zinc-400">IP: 192.168.1.105</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
              {displayPanels.length} Paneles
            </span>
          </div>

          <div className="space-y-3 min-h-[360px]">
            {displayPanels.map((panel) => (
              <div
                key={panel.id}
                className="flex items-center justify-between p-3 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-blue-500/40 transition"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-7 h-7 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-blue-400 font-bold text-xs">
                    {panel.title[0]}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white">{panel.title}</h3>
                    <p className="text-[10px] text-zinc-400">{panel.appModule}</p>
                  </div>
                </div>

                <button
                  onClick={() => handleTransfer(panel.id, panel.location)}
                  className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-blue-500 hover:text-zinc-950 text-zinc-300 text-xs transition flex items-center space-x-1"
                >
                  <ArrowLeftRight className="w-3 h-3" />
                  <span>Traer al Host</span>
                </button>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-zinc-800 text-center text-xs text-zinc-400">
            Editores de Nodos, Materiales y Referencias
          </div>
        </div>
      </div>
    </div>
  );
};
