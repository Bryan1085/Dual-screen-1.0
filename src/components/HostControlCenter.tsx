/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { LoopaPanel, PanelScreenLocation, SessionConfig, DeviceInfo } from '../types/loopa';
import { panelManager, WorkspaceLayoutPreset } from '../modules/panel-manager/panelManager';
import { connectionManager } from '../modules/connection/connectionManager';
import { loopaNodesEngine, ProjectState, LoopaNode } from '../modules/loopa-nodes/loopaNodesEngine';
import { 
  Box, 
  Network, 
  Palette, 
  Wand2, 
  Scissors, 
  ListTree, 
  Sliders, 
  Image as ImageIcon, 
  ArrowLeftRight, 
  Tablet, 
  Monitor, 
  Wifi, 
  Activity, 
  Settings, 
  Layers,
  Plus,
  Trash2,
  SlidersHorizontal,
  Zap,
  LayoutGrid
} from 'lucide-react';

interface HostControlCenterProps {
  sessionConfig: SessionConfig;
  connectedDevices: DeviceInfo[];
}

export const HostControlCenter: React.FC<HostControlCenterProps> = ({
  sessionConfig,
  connectedDevices
}) => {
  const [panels, setPanels] = useState<LoopaPanel[]>(panelManager.getPanels());
  const [projectState, setProjectState] = useState<ProjectState>(loopaNodesEngine.getState());
  const [activeTab, setActiveTab] = useState<'nodes' | 'materials' | 'layout'>('nodes');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('node-1');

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
    connectionManager.sendMessage('state-update', { action: 'node-param-change', nodeId, paramKey, value });
  };

  const handleAddNode = (type: LoopaNode['type'], title: string) => {
    loopaNodesEngine.addNode(type, title);
    connectionManager.sendMessage('state-update', { action: 'node-added', type, title });
  };

  const hostPanels = panels.filter(p => p.location === 'host');
  const displayPanels = panels.filter(p => p.location === 'display');
  const selectedNode = projectState.nodes.find(n => n.id === selectedNodeId);

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-6">
      {/* Top Bar Status */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-zinc-900 border border-zinc-800 rounded-2xl p-4 gap-4 shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold">
            <Tablet className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-base font-bold text-white">Estación Host — iPad A16 (Editor de Nodos)</h1>
              <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-400 font-semibold">
                Proyecto: {projectState.projectName}
              </span>
            </div>
            <p className="text-xs text-zinc-400">Código de Sesión: <span className="text-emerald-400 font-mono font-bold">{sessionConfig.pairingCode}</span></p>
          </div>
        </div>

        {/* Live Metrics & Layout Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => panelManager.applyLayoutPreset('nodes-viewport')}
            className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 border border-zinc-700 flex items-center space-x-1 transition"
            title="Aplicar distribución Nodos en Host + Visor en Display"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-emerald-400" />
            <span>Preset: Nodos + Visor</span>
          </button>
          <div className="flex items-center space-x-2 bg-zinc-950 px-3 py-1.5 rounded-xl border border-zinc-800 text-xs text-zinc-300">
            <Wifi className="w-3.5 h-3.5 text-emerald-400" />
            <span>Sincronizado (12ms)</span>
          </div>
        </div>
      </div>

      {/* Main Dual Screen Layout Manager */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Host Screen Panels */}
        <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 space-y-4 flex flex-col justify-between shadow-lg">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <div className="flex items-center space-x-2">
              <Tablet className="w-5 h-5 text-emerald-400" />
              <h2 className="font-bold text-sm text-white">Pantalla Principal (Host - {hostPanels.length} Paneles)</h2>
            </div>
            <span className="text-xs text-emerald-400 font-medium">Controles Activos</span>
          </div>

          <div className="space-y-3 min-h-[220px]">
            {hostPanels.map((panel) => (
              <div
                key={panel.id}
                className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-emerald-500/40 transition group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-emerald-400">
                    <Network className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white">{panel.title}</h3>
                    <p className="text-[10px] text-zinc-400">{panel.appModule}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    Host
                  </span>
                  <button
                    onClick={() => handleTransfer(panel.id, panel.location)}
                    className="p-1.5 rounded-lg bg-zinc-800 hover:bg-emerald-500 hover:text-zinc-950 text-zinc-300 transition"
                    title="Mover a Pantalla Secundaria"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Display Screen Panels */}
        <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 space-y-4 flex flex-col justify-between shadow-lg">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <div className="flex items-center space-x-2">
              <Monitor className="w-5 h-5 text-blue-400" />
              <h2 className="font-bold text-sm text-white">Pantalla Secundaria (Display - {displayPanels.length} Paneles)</h2>
            </div>
            <span className="text-xs text-blue-400 font-medium">Visor 3D en Vivo</span>
          </div>

          <div className="space-y-3 min-h-[220px]">
            {displayPanels.map((panel) => (
              <div
                key={panel.id}
                className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-blue-500/40 transition group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-blue-400">
                    <Box className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white">{panel.title}</h3>
                    <p className="text-[10px] text-zinc-400">{panel.appModule}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 rounded text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    Display
                  </span>
                  <button
                    onClick={() => handleTransfer(panel.id, panel.location)}
                    className="p-1.5 rounded-lg bg-zinc-800 hover:bg-blue-500 hover:text-zinc-950 text-zinc-300 transition"
                    title="Traer a Pantalla Host"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* LOOPA Nodes Editor Workspace (Host Side) */}
      <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6 space-y-6 shadow-xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-zinc-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Network className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">LOOPA Nodes & Shader Editor</h3>
              <p className="text-xs text-zinc-400">Los cambios realizados aquí actualizan el Visor 3D en el segundo iPad en tiempo real.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleAddNode('noise', 'Ruido Perlin')}
              className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs text-white border border-zinc-700 flex items-center space-x-1.5 transition"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-400" />
              <span>+ Ruido</span>
            </button>
            <button
              onClick={() => handleAddNode('color-ramp', 'Rampa de Color')}
              className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs text-white border border-zinc-700 flex items-center space-x-1.5 transition"
            >
              <Plus className="w-3.5 h-3.5 text-blue-400" />
              <span>+ Color Ramp</span>
            </button>
            <button
              onClick={() => handleAddNode('emission', 'Emisión PBR')}
              className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs text-white border border-zinc-700 flex items-center space-x-1.5 transition"
            >
              <Plus className="w-3.5 h-3.5 text-purple-400" />
              <span>+ Emisión</span>
            </button>
          </div>
        </div>

        {/* Nodes Canvas Grid & Parameters Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Node Graph Cards */}
          <div className="lg:col-span-2 bg-zinc-950 rounded-2xl p-6 border border-zinc-800 min-h-[340px] relative overflow-hidden flex flex-col justify-between">
            <div className="absolute inset-0 bg-[radial-gradient(#3f3f46_1.5px,transparent_1.5px)] [background-size:24px_24px] opacity-25 pointer-events-none" />
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 z-10">
              {projectState.nodes.map((node) => (
                <div
                  key={node.id}
                  onClick={() => setSelectedNodeId(node.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer bg-zinc-900/90 backdrop-blur shadow-lg ${
                    selectedNodeId === node.id 
                      ? 'border-emerald-500 shadow-emerald-950/50 ring-1 ring-emerald-500/50' 
                      : 'border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between pb-2 mb-3 border-b border-zinc-800">
                    <span className="text-xs font-bold text-white flex items-center space-x-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      <span>{node.title}</span>
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        loopaNodesEngine.removeNode(node.id);
                      }}
                      className="text-zinc-500 hover:text-rose-400 p-1 transition"
                      title="Eliminar nodo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Node Specific Controls */}
                  <div className="space-y-3 text-xs">
                    {node.type === 'noise' && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-zinc-400">
                          <span>Escala: {node.params.scale}</span>
                        </div>
                        <input
                          type="range"
                          min="1"
                          max="20"
                          step="0.5"
                          value={node.params.scale || 5}
                          onChange={(e) => handleParamChange(node.id, 'scale', parseFloat(e.target.value))}
                          className="w-full accent-emerald-500"
                        />
                      </div>
                    )}

                    {node.type === 'color-ramp' && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-zinc-400">
                          <span>Color Base PBR</span>
                          <input
                            type="color"
                            value={node.params.color1 || '#10b981'}
                            onChange={(e) => handleParamChange(node.id, 'color1', e.target.value)}
                            className="w-6 h-6 rounded bg-transparent cursor-pointer border-0"
                          />
                        </div>
                        <div className="flex space-x-1">
                          <div className="h-4 flex-1 rounded bg-emerald-500" />
                          <div className="h-4 flex-1 rounded bg-blue-500" />
                        </div>
                      </div>
                    )}

                    {node.type === 'emission' && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-zinc-400">
                          <span>Intensidad Emisión: {node.params.emissionStrength}x</span>
                        </div>
                        <input
                          type="range"
                          min="0.1"
                          max="10"
                          step="0.1"
                          value={node.params.emissionStrength || 1.0}
                          onChange={(e) => handleParamChange(node.id, 'emissionStrength', parseFloat(e.target.value))}
                          className="w-full accent-emerald-500"
                        />
                      </div>
                    )}

                    {node.type === 'material-output' && (
                      <div className="text-zinc-400 text-center py-1">
                        Salida de Superficie PBR
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="z-10 pt-4 flex items-center justify-between text-xs text-zinc-400 border-t border-zinc-800 mt-4">
              <span>Sincronización Bidireccional WebRTC Activa</span>
              <span className="text-emerald-400 font-semibold">Envíos automáticos al Visor 3D</span>
            </div>
          </div>

          {/* Selected Node Inspector */}
          <div className="bg-zinc-950 rounded-2xl p-5 border border-zinc-800 space-y-4 flex flex-col justify-between">
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4 pb-2 border-b border-zinc-800 flex items-center space-x-2">
                <SlidersHorizontal className="w-4 h-4 text-emerald-400" />
                <span>Inspector de Parámetros</span>
              </h4>

              {selectedNode ? (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs text-zinc-400">Nodo Seleccionado</span>
                    <p className="text-sm font-bold text-white">{selectedNode.title}</p>
                  </div>

                  <div className="space-y-3 pt-2">
                    {selectedNode.type === 'noise' && (
                      <>
                        <div className="space-y-1">
                          <label className="text-xs text-zinc-400">Escala del Ruido</label>
                          <input
                            type="number"
                            value={selectedNode.params.scale || 5}
                            onChange={(e) => handleParamChange(selectedNode.id, 'scale', parseFloat(e.target.value))}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs text-zinc-400">Rugosidad (Roughness)</label>
                          <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.05"
                            value={selectedNode.params.roughness || 0.5}
                            onChange={(e) => handleParamChange(selectedNode.id, 'roughness', parseFloat(e.target.value))}
                            className="w-full accent-emerald-500"
                          />
                        </div>
                      </>
                    )}

                    {selectedNode.type === 'color-ramp' && (
                      <div className="space-y-1">
                        <label className="text-xs text-zinc-400">Color Principal</label>
                        <input
                          type="color"
                          value={selectedNode.params.color1 || '#10b981'}
                          onChange={(e) => handleParamChange(selectedNode.id, 'color1', e.target.value)}
                          className="w-full h-10 rounded-xl bg-zinc-900 border border-zinc-800 cursor-pointer"
                        />
                      </div>
                    )}

                    {selectedNode.type === 'emission' && (
                      <div className="space-y-1">
                        <label className="text-xs text-zinc-400">Fuerza de Brillo</label>
                        <input
                          type="number"
                          step="0.1"
                          value={selectedNode.params.emissionStrength || 2.5}
                          onChange={(e) => handleParamChange(selectedNode.id, 'emissionStrength', parseFloat(e.target.value))}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-zinc-500">Selecciona un nodo para inspeccionar y modificar sus propiedades.</p>
              )}
            </div>

            <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-400">
              💡 <span className="text-emerald-400 font-semibold">Consejo:</span> Abre el <span className="text-white font-bold">Simulador Dual</span> o el <span className="text-white font-bold">Receptor Display</span> para ver cómo el objeto 3D reza y cambia de color en tiempo real.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
