/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { LoopaPanel, PanelScreenLocation, SessionConfig } from '../types/loopa';
import { panelManager } from '../modules/panel-manager/panelManager';
import { connectionManager } from '../modules/connection/connectionManager';
import { loopaNodesEngine, ProjectState } from '../modules/loopa-nodes/loopaNodesEngine';
import { 
  Tablet, 
  Monitor, 
  ArrowLeftRight, 
  SplitSquareVertical, 
  Box, 
  Network, 
  Palette, 
  Wifi, 
  Activity,
  Sliders,
  Sparkles,
  Plus,
  Trash2
} from 'lucide-react';

interface SplitSimulatorProps {
  sessionConfig: SessionConfig;
}

export const SplitSimulator: React.FC<SplitSimulatorProps> = ({ sessionConfig }) => {
  const [panels, setPanels] = useState<LoopaPanel[]>(panelManager.getPanels());
  const [projectState, setProjectState] = useState<ProjectState>(loopaNodesEngine.getState());

  useEffect(() => {
    const unsubPanels = panelManager.subscribe((updated) => {
      setPanels(updated);
    });
    const unsubProject = loopaNodesEngine.subscribe((state) => {
      setProjectState(state);
    });
    return () => {
      unsubPanels();
      unsubProject();
    };
  }, []);

  const handleTransfer = (panelId: any, currentLocation: PanelScreenLocation) => {
    const newLocation: PanelScreenLocation = currentLocation === 'host' ? 'display' : 'host';
    panelManager.movePanel(panelId, newLocation);
    connectionManager.sendMessage('panel-move', { panelId, newLocation });
  };

  const handleParamChange = (nodeId: string, paramKey: string, value: any) => {
    loopaNodesEngine.updateNodeParams(nodeId, { [paramKey]: value });
  };

  const hostPanels = panels.filter(p => p.location === 'host');
  const displayPanels = panels.filter(p => p.location === 'display');

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-zinc-900 border border-zinc-800 rounded-2xl p-4 gap-4 shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold">
            <SplitSquareVertical className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white">Simulador Dual LOOPA Nodes + Visor 3D</h1>
            <p className="text-xs text-zinc-400">Modifica los nodos en el Host (izq) y observa el renderizado 3D en tiempo real en el Display (der).</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 bg-zinc-950 px-3 py-1.5 rounded-xl border border-zinc-800 text-xs text-zinc-300">
            <Wifi className="w-3.5 h-3.5 text-emerald-400" />
            <span>Sincronización Bidireccional Activa (12ms)</span>
          </div>
        </div>
      </div>

      {/* Side by Side Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Host (Node Editor) */}
        <div className="rounded-3xl bg-zinc-900 border border-emerald-500/30 p-5 space-y-4 shadow-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <div className="flex items-center space-x-2">
              <Tablet className="w-5 h-5 text-emerald-400" />
              <div>
                <h2 className="font-bold text-sm text-white">iPad A16 (Editor de Nodos)</h2>
                <p className="text-[10px] text-zinc-400">Host Workstation • {projectState.projectName}</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Host
            </span>
          </div>

          <div className="space-y-3 bg-zinc-950 p-4 rounded-2xl border border-zinc-800 min-h-[380px]">
            <div className="text-xs font-bold text-zinc-400 pb-2 border-b border-zinc-800 flex justify-between">
              <span>Nodos Activos</span>
              <span className="text-emerald-400">Edición en Vivo</span>
            </div>

            {projectState.nodes.map((node) => (
              <div key={node.id} className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-white">
                  <span>{node.title}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">{node.type}</span>
                </div>

                {node.type === 'color-ramp' && (
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Color Base:</span>
                    <input
                      type="color"
                      value={node.params.color1 || '#10b981'}
                      onChange={(e) => handleParamChange(node.id, 'color1', e.target.value)}
                      className="w-8 h-6 rounded bg-transparent cursor-pointer border-0"
                    />
                  </div>
                )}

                {node.type === 'emission' && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-zinc-400">
                      <span>Emisión: {node.params.emissionStrength}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.1"
                      max="10"
                      step="0.1"
                      value={node.params.emissionStrength || 2.5}
                      onChange={(e) => handleParamChange(node.id, 'emissionStrength', parseFloat(e.target.value))}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right: Display (Real-Time 3D Viewport) */}
        <div className="rounded-3xl bg-zinc-900 border border-blue-500/30 p-5 space-y-4 shadow-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <div className="flex items-center space-x-2">
              <Monitor className="w-5 h-5 text-blue-400" />
              <div>
                <h2 className="font-bold text-sm text-white">iPad Air (Visor 3D en Tiempo Real)</h2>
                <p className="text-[10px] text-zinc-400">Pantalla Secundaria • Render PBR</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
              Display
            </span>
          </div>

          <div className="bg-zinc-950 p-6 rounded-2xl border border-zinc-800 min-h-[380px] flex flex-col items-center justify-center relative overflow-hidden text-center">
            <div className="absolute inset-0 bg-[radial-gradient(#3f3f46_1px,transparent_1px)] [background-size:16px_16px] opacity-20" />
            
            {/* Live 3D Object reacting instantly */}
            <div 
              className="w-40 h-40 rounded-full shadow-2xl transition-all duration-300 relative flex items-center justify-center"
              style={{
                background: `radial-gradient(circle at 35% 35%, ${projectState.material.baseColor}, #09090b)`,
                boxShadow: `0 0 ${projectState.material.emissionStrength * 20}px ${projectState.material.emission}, inset -10px -10px 30px rgba(0,0,0,0.8)`
              }}
            >
              <div className="bg-zinc-950/90 backdrop-blur px-3 py-1.5 rounded-lg border border-zinc-800 text-[10px] font-bold text-white shadow">
                Render PBR Activo
              </div>
            </div>

            <div className="mt-6 text-xs text-zinc-400 z-10">
              Color: <span className="text-emerald-400 font-mono">{projectState.material.baseColor}</span> | Brillo: <span className="text-blue-400 font-mono">{projectState.material.emissionStrength}x</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
