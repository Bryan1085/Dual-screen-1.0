/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { LoopaPanel, PanelScreenLocation, SessionConfig, DeviceInfo } from '../types/loopa';
import { panelManager } from '../modules/panel-manager/panelManager';
import { connectionManager } from '../modules/connection/connectionManager';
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
  Maximize2, 
  Settings, 
  Layers,
  ChevronRight,
  RefreshCw,
  Zap,
  Play,
  CheckCircle2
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
  const [activeTab, setActiveTab] = useState<'panels' | 'viewport' | 'nodes' | 'materials'>('panels');
  const [selectedDevice, setSelectedDevice] = useState<string>(connectedDevices[0]?.id || 'dev-ipad-air-1');

  useEffect(() => {
    const unsubscribe = panelManager.subscribe((updated) => {
      setPanels(updated);
    });
    return unsubscribe;
  }, []);

  const getPanelIcon = (iconName: string) => {
    switch (iconName) {
      case 'Box': return <Box className="w-4 h-4 text-emerald-400" />;
      case 'Network': return <Network className="w-4 h-4 text-blue-400" />;
      case 'Palette': return <Palette className="w-4 h-4 text-purple-400" />;
      case 'Wand2': return <Wand2 className="w-4 h-4 text-amber-400" />;
      case 'Scissors': return <Scissors className="w-4 h-4 text-rose-400" />;
      case 'ListTree': return <ListTree className="w-4 h-4 text-emerald-400" />;
      case 'Sliders': return <Sliders className="w-4 h-4 text-cyan-400" />;
      default: return <ImageIcon className="w-4 h-4 text-zinc-400" />;
    }
  };

  const handleTransfer = (panelId: any, currentLocation: PanelScreenLocation) => {
    const newLocation: PanelScreenLocation = currentLocation === 'host' ? 'display' : 'host';
    panelManager.movePanel(panelId, newLocation);
    connectionManager.sendMessage('panel-move', { panelId, newLocation });
  };

  const hostPanels = panels.filter(p => p.location === 'host');
  const displayPanels = panels.filter(p => p.location === 'display');

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-6">
      {/* Top Bar Status */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-zinc-900 border border-zinc-800 rounded-2xl p-4 gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold">
            <Tablet className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-base font-bold text-white">Estación Host (iPad A16)</h1>
              <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-400 font-semibold">
                Sesión Activa
              </span>
            </div>
            <p className="text-xs text-zinc-400">Código de Emparejamiento: <span className="text-emerald-400 font-mono font-bold">{sessionConfig.pairingCode}</span></p>
          </div>
        </div>

        {/* Live Metrics */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-2 bg-zinc-950 px-3 py-1.5 rounded-xl border border-zinc-800 text-xs text-zinc-300">
            <Wifi className="w-3.5 h-3.5 text-emerald-400" />
            <span>Wi-Fi Local (12ms)</span>
          </div>
          <div className="flex items-center space-x-2 bg-zinc-950 px-3 py-1.5 rounded-xl border border-zinc-800 text-xs text-zinc-300">
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            <span>{sessionConfig.fps} FPS ({sessionConfig.quality.toUpperCase()})</span>
          </div>
          <div className="flex items-center space-x-2 bg-zinc-950 px-3 py-1.5 rounded-xl border border-zinc-800 text-xs text-zinc-300">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>Sincronización &lt; 15ms</span>
          </div>
        </div>
      </div>

      {/* Main Dual Screen Layout Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Host Screen Representation */}
        <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <div className="flex items-center space-x-2">
              <Tablet className="w-5 h-5 text-emerald-400" />
              <h2 className="font-bold text-sm text-white">Pantalla Principal (iPad A16 Host)</h2>
            </div>
            <span className="text-xs text-zinc-400">{hostPanels.length} Paneles Activos</span>
          </div>

          {/* Panels List on Host */}
          <div className="space-y-3 min-h-[320px]">
            {hostPanels.map((panel) => (
              <div
                key={panel.id}
                className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-emerald-500/40 transition group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                    {getPanelIcon(panel.icon)}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white">{panel.title}</h3>
                    <p className="text-[10px] text-zinc-400">{panel.appModule}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    Pantalla Host
                  </span>
                  <button
                    onClick={() => handleTransfer(panel.id, panel.location)}
                    className="p-1.5 rounded-lg bg-zinc-800 hover:bg-emerald-500 hover:text-zinc-950 text-zinc-300 transition"
                    title="Enviar a Pantalla Secundaria"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-400">
            <span>Visor 3D y Esculpido Activos</span>
            <span className="text-emerald-400 font-medium">Listo</span>
          </div>
        </div>

        {/* Display Screen Representation */}
        <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <div className="flex items-center space-x-2">
              <Monitor className="w-5 h-5 text-blue-400" />
              <h2 className="font-bold text-sm text-white">Pantalla Secundaria (iPad Air Display)</h2>
            </div>
            <span className="text-xs text-blue-400 font-medium">{displayPanels.length} Paneles Activos</span>
          </div>

          {/* Panels List on Display */}
          <div className="space-y-3 min-h-[320px]">
            {displayPanels.map((panel) => (
              <div
                key={panel.id}
                className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-blue-500/40 transition group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                    {getPanelIcon(panel.icon)}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white">{panel.title}</h3>
                    <p className="text-[10px] text-zinc-400">{panel.appModule}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 rounded text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    Pantalla Display
                  </span>
                  <button
                    onClick={() => handleTransfer(panel.id, panel.location)}
                    className="p-1.5 rounded-lg bg-zinc-800 hover:bg-blue-500 hover:text-zinc-950 text-zinc-300 transition"
                    title="Devolver a Pantalla Host"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-400">
            <span>Editor de Nodos y Materiales Activos</span>
            <span className="text-blue-400 font-medium">Sincronizado</span>
          </div>
        </div>
      </div>

      {/* Interactive 3D Viewport / Node Preview Simulation */}
      <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Layers className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-sm text-white">Integración LOOPA Suite Modeler y Nodos</h3>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setActiveTab('panels')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition ${activeTab === 'panels' ? 'bg-emerald-500 text-zinc-950 font-bold' : 'bg-zinc-800 text-zinc-300'}`}
            >
              Todos los Paneles
            </button>
            <button
              onClick={() => setActiveTab('viewport')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition ${activeTab === 'viewport' ? 'bg-emerald-500 text-zinc-950 font-bold' : 'bg-zinc-800 text-zinc-300'}`}
            >
              Visor 3D
            </button>
            <button
              onClick={() => setActiveTab('nodes')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition ${activeTab === 'nodes' ? 'bg-emerald-500 text-zinc-950 font-bold' : 'bg-zinc-800 text-zinc-300'}`}
            >
              Editor de Nodos
            </button>
          </div>
        </div>

        <div className="bg-zinc-950 rounded-xl p-6 border border-zinc-800 min-h-[220px] flex flex-col items-center justify-center text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-lg">
            <Box className="w-6 h-6 animate-pulse" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-white">Núcleo LOOPA Modeler v3 Activo</h4>
            <p className="text-xs text-zinc-400 max-w-md">
              Los paneles están distribuidos entre el Host (iPad A16) y el Display (iPad Air). Los cambios realizados en materiales o gráficos de nodos se sincronizan al instante mediante canales de datos WebRTC.
            </p>
          </div>
          <div className="flex space-x-3 pt-2">
            <span className="px-3 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-emerald-400 font-mono">
              Polígonos: 48,290
            </span>
            <span className="px-3 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-blue-400 font-mono">
              Nodos Shader: 14 Conectados
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
