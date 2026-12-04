/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { LoopaPanel, SessionConfig } from '../types/loopa';
import { panelManager } from '../modules/panel-manager/panelManager';
import { connectionManager } from '../modules/connection/connectionManager';
import { loopaNodesEngine, ProjectState } from '../modules/loopa-nodes/loopaNodesEngine';
import { 
  Monitor, 
  Wifi, 
  Battery, 
  Activity, 
  Box, 
  Camera, 
  Maximize2, 
  RotateCw,
  Sun,
  Sliders,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

interface DisplayReceiverProps {
  sessionConfig: SessionConfig;
}

export const DisplayReceiver: React.FC<DisplayReceiverProps> = ({ sessionConfig }) => {
  const [panels, setPanels] = useState<LoopaPanel[]>(panelManager.getPanelsByLocation('display'));
  const [projectState, setProjectState] = useState<ProjectState>(loopaNodesEngine.getState());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isAutoRotating, setIsAutoRotating] = useState(true);

  useEffect(() => {
    const unsubPanels = panelManager.subscribe(() => {
      setPanels(panelManager.getPanelsByLocation('display'));
    });
    const unsubProject = loopaNodesEngine.subscribe((state) => {
      setProjectState(state);
    });
    return () => {
      unsubPanels();
      unsubProject();
    };
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      setIsFullscreen(false);
    }
  };

  const handleRotateChange = (delta: number) => {
    loopaNodesEngine.updateCamera({ orbitY: projectState.camera.orbitY + delta });
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-6">
      {/* Display Receiver Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-zinc-900 border border-zinc-800 rounded-2xl p-4 gap-4 shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold">
            <Monitor className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-base font-bold text-white">Pantalla Secundaria — iPad Air (Visor 3D en Tiempo Real)</h1>
              <span className="px-2 py-0.5 rounded text-[10px] bg-blue-500/20 text-blue-400 font-semibold">
                Sincronizado con Host Nodos
              </span>
            </div>
            <p className="text-xs text-zinc-400">Renderizado PBR independiente basado en el estado compartido de LOOPA Nodes.</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 bg-zinc-950 px-3 py-1.5 rounded-xl border border-zinc-800 text-xs text-zinc-300">
            <Wifi className="w-3.5 h-3.5 text-blue-400" />
            <span>Latencia &lt; 12ms</span>
          </div>
          <button
            onClick={toggleFullscreen}
            className="px-3.5 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-xs border border-zinc-700 flex items-center space-x-2 transition"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>{isFullscreen ? 'Salir' : 'Pantalla Completa'}</span>
          </button>
        </div>
      </div>

      {/* Main Real-Time 3D Viewport (Display Side) */}
      <div className="rounded-3xl bg-zinc-900 border border-blue-500/30 p-6 space-y-6 shadow-2xl relative overflow-hidden">
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <div className="flex items-center space-x-2">
            <Box className="w-5 h-5 text-blue-400" />
            <h2 className="font-bold text-sm text-white">Visor 3D PBR — Resultado del Sistema de Nodos</h2>
          </div>
          <div className="flex items-center space-x-3 text-xs text-zinc-400">
            <span>Rotación: {projectState.camera.orbitY}°</span>
            <button
              onClick={() => handleRotateChange(15)}
              className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white flex items-center space-x-1"
            >
              <RotateCw className="w-3 h-3" />
              <span>Girar</span>
            </button>
          </div>
        </div>

        {/* 3D Viewport Simulated Render Canvas */}
        <div className="bg-zinc-950 rounded-2xl border border-zinc-800 h-96 flex flex-col items-center justify-center relative overflow-hidden p-6 shadow-inner">
          <div className="absolute inset-0 bg-[radial-gradient(#3f3f46_1px,transparent_1px)] [background-size:20px_20px] opacity-20" />
          
          {/* Dynamic 3D Preview Sphere reacting to Node Editor Parameters */}
          <div 
            className="w-48 h-48 rounded-full shadow-2xl transition-all duration-300 relative flex items-center justify-center transform hover:scale-105"
            style={{
              background: `radial-gradient(circle at 35% 35%, ${projectState.material.baseColor}, #09090b)`,
              boxShadow: `0 0 ${projectState.material.emissionStrength * 25}px ${projectState.material.emission}, inset -15px -15px 40px rgba(0,0,0,0.8), inset 15px 15px 30px rgba(255,255,255,0.2)`
            }}
          >
            <div className="text-center z-10 p-4 bg-zinc-950/80 backdrop-blur rounded-xl border border-zinc-800 shadow-xl">
              <span className="text-[10px] text-zinc-400 uppercase tracking-widest block font-mono">Shader Activo</span>
              <span className="text-xs font-bold text-emerald-400">PBR + Ruido</span>
              <div className="text-[10px] text-zinc-400 mt-1">Color: {projectState.material.baseColor}</div>
              <div className="text-[10px] text-blue-400 font-mono mt-0.5">Emisión: {projectState.material.emissionStrength}x</div>
            </div>
          </div>

          <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center text-xs text-zinc-400 bg-zinc-900/90 backdrop-blur px-4 py-2.5 rounded-xl border border-zinc-800">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              <span>Cámara Interactiva (iPad Air)</span>
            </div>
            <div className="flex items-center space-x-3 font-mono text-[11px]">
              <span>Roughness: {projectState.material.roughness}</span>
              <span>•</span>
              <span>FPS: 60</span>
            </div>
          </div>
        </div>

        {/* Display Active Panels List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {panels.map((panel) => (
            <div key={panel.id} className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-white">{panel.title}</h3>
                <p className="text-[10px] text-zinc-400">{panel.appModule} • Renderizado Independiente</p>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] bg-blue-500/20 text-blue-300 font-semibold">
                Activo en Display
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
