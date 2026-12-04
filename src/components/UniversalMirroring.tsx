/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { universalManager, UniversalStreamState } from '../modules/universal-mode/universalManager';
import { 
  Share2, 
  Play, 
  Square, 
  ShieldAlert, 
  Sliders, 
  Tablet, 
  Wifi, 
  Activity, 
  Maximize2,
  CheckCircle2,
  Lock
} from 'lucide-react';

const STREAM_PRESETS = [
  { id: '1080p', label: '1080p 60FPS', resolution: '1920 x 1080 (Retina)', bitrateMbps: 15.5, frameRate: 60 },
  { id: '720p', label: '720p 60FPS', resolution: '1280 x 720 (HD)', bitrateMbps: 8, frameRate: 60 },
  { id: 'retina', label: 'Retina Máx', resolution: '2360 x 1640 (Nativa)', bitrateMbps: 28, frameRate: 60 }
];

export const UniversalMirroring: React.FC = () => {
  const [streamState, setStreamState] = useState<UniversalStreamState>(universalManager.getState());
  const [selectedApp, setSelectedApp] = useState('LOOPA Sculpt Suite');

  useEffect(() => {
    const unsubscribe = universalManager.subscribe((state) => {
      setStreamState(state);
    });
    return unsubscribe;
  }, []);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-zinc-900 border border-zinc-800 rounded-2xl p-4 gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 font-bold">
            <Share2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-base font-bold text-white">Duplicación Remota Universal</h1>
              <span className="px-2 py-0.5 rounded text-[10px] bg-purple-500/20 text-purple-400 font-semibold">
                Protocolo ReplayKit
              </span>
            </div>
            <p className="text-xs text-zinc-400">Transmite pantallas de aplicaciones compatibles de iPadOS a la pantalla secundaria de forma segura.</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 bg-zinc-950 px-3 py-1.5 rounded-xl border border-zinc-800 text-xs text-zinc-300">
            <Lock className="w-3.5 h-3.5 text-purple-400" />
            <span>Transmisión H.264 Cifrada</span>
          </div>
        </div>
      </div>

      {/* Notice about iPadOS limitations */}
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start space-x-3 text-xs text-amber-200">
        <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Aviso Importante sobre Limitaciones de iPadOS:</span> Este modo ofrece duplicación remota de alto rendimiento de aplicaciones compatibles. No convierte al segundo iPad en un escritorio extendido universal de iPadOS, ya que esa función no está disponible de forma nativa entre dos iPad.
        </div>
      </div>

      {/* Main Stream Control Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls Panel */}
        <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6 space-y-6">
          <h2 className="text-sm font-bold text-white flex items-center space-x-2">
            <Sliders className="w-4 h-4 text-purple-400" />
            <span>Origen y Configuración de Transmisión</span>
          </h2>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="source-app" className="text-xs text-zinc-400 font-medium">Seleccionar Aplicación de Origen</label>
              <select
                id="source-app"
                value={selectedApp}
                onChange={(e) => setSelectedApp(e.target.value)}
                disabled={streamState.isStreaming}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
              >
                <option value="LOOPA Sculpt Suite">LOOPA Sculpt Suite</option>
                <option value="LOOPA Modeler Pro">LOOPA Modeler Pro</option>
                <option value="LOOPA UV Unwrapper">LOOPA UV Unwrapper</option>
                <option value="Aplicación CAD Externa">Aplicación CAD / Diseño Externa</option>
              </select>
            </div>

            <fieldset className="flex flex-col gap-1.5">
              <legend className="text-xs text-zinc-400 font-medium mb-1.5">Calidad de Transmisión</legend>
              <div className="grid grid-cols-3 gap-2">
                {STREAM_PRESETS.map((preset) => {
                  const active = streamState.resolution === preset.resolution;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        universalManager.updateSettings({
                          resolution: preset.resolution,
                          bitrateMbps: preset.bitrateMbps,
                          frameRate: preset.frameRate
                        })
                      }
                      className={`py-2.5 rounded-xl bg-zinc-950 border text-xs transition ${
                        active
                          ? 'border-purple-500/60 text-purple-300 font-bold'
                          : 'border-zinc-800 text-zinc-400 font-semibold hover:border-zinc-600'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="pt-4 border-t border-zinc-800 space-y-3">
              {!streamState.isStreaming ? (
                <button
                  onClick={() => universalManager.startUniversalStream(selectedApp)}
                  className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg shadow-purple-950/50 flex items-center justify-center space-x-2 transition"
                >
                  <Play className="w-4 h-4" />
                  <span>Iniciar Duplicación ReplayKit</span>
                </button>
              ) : (
                <button
                  onClick={() => universalManager.stopUniversalStream()}
                  className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg shadow-rose-950/50 flex items-center justify-center space-x-2 transition"
                >
                  <Square className="w-4 h-4" />
                  <span>Detener Duplicación ({formatTime(streamState.recordingDurationSeconds)})</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Stream Live Preview Canvas */}
        <div className="lg:col-span-2 rounded-2xl bg-zinc-900 border border-zinc-800 p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <div className="flex items-center space-x-2">
              <span className={`w-2.5 h-2.5 rounded-full ${streamState.isStreaming ? 'bg-emerald-500 animate-ping' : 'bg-zinc-600'}`} />
              <h2 className="text-sm font-bold text-white">Vista Previa de Duplicación ReplayKit</h2>
            </div>
            {streamState.isStreaming && (
              <span className="text-xs font-mono text-purple-400 bg-purple-500/10 px-2.5 py-1 rounded-lg border border-purple-500/20">
                EN VIVO {formatTime(streamState.recordingDurationSeconds)} • {streamState.bitrateMbps} Mbps
              </span>
            )}
          </div>

          <div className="bg-zinc-950 rounded-2xl border border-zinc-800 h-80 flex flex-col items-center justify-center relative overflow-hidden text-center p-6">
            {streamState.isStreaming ? (
              <div className="space-y-4 z-10">
                <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 mx-auto animate-pulse">
                  <Share2 className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-white">Transmitiendo: {streamState.sourceApp}</h3>
                  <p className="text-xs text-zinc-400">Emisión ReplayKit activa hacia el receptor iPad secundario</p>
                </div>
                <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs font-mono text-zinc-400 pt-2">
                  <span>FPS: {streamState.frameRate}</span>
                  <span aria-hidden="true">•</span>
                  <span>{streamState.resolution}</span>
                  <span aria-hidden="true">•</span>
                  <span>Tasa de bits: {streamState.bitrateMbps} Mbps</span>
                  <span>•</span>
                  <span>Latencia: 14ms</span>
                </div>
              </div>
            ) : (
              <div className="space-y-3 z-10">
                <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 mx-auto">
                  <Play className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-zinc-300">Transmisión Inactiva</h3>
                  <p className="text-xs text-zinc-500">Haz clic en iniciar para comenzar la duplicación segura con ReplayKit</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
