/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { SessionConfig, StreamQuality, ResolutionMode } from '../types/loopa';
import { connectionManager } from '../modules/connection/connectionManager';
import { Settings, X, Sliders, Cpu, Zap, Check } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  sessionConfig: SessionConfig;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, sessionConfig }) => {
  const [quality, setQuality] = useState<StreamQuality>(sessionConfig.quality);
  const [resolution, setResolution] = useState<ResolutionMode>(sessionConfig.resolution);
  const [fps, setFps] = useState<number>(sessionConfig.fps);
  const [hwAccel, setHwAccel] = useState<boolean>(sessionConfig.hardwareAcceleration);

  if (!isOpen) return null;

  const handleSave = () => {
    connectionManager.updateSessionConfig({
      quality,
      resolution,
      fps,
      hardwareAcceleration: hwAccel
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Settings className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-black text-white">Configuración de Sesión y Transmisión</h2>
          <p className="text-xs text-zinc-400">
            Configura la resolución, calidad de transmisión y frecuencia de actualización para las pantallas iPad secundarias.
          </p>
        </div>

        <div className="space-y-4">
          {/* Quality Selector */}
          <div className="space-y-2">
            <label className="text-xs text-zinc-300 font-medium">Calidad de Transmisión</label>
            <div className="grid grid-cols-4 gap-2">
              {([
                { id: 'low', label: 'Baja' },
                { id: 'medium', label: 'Media' },
                { id: 'high', label: 'Alta' },
                { id: 'ultra', label: 'Ultra' }
              ] as { id: StreamQuality; label: string }[]).map((q) => (
                <button
                  key={q.id}
                  onClick={() => setQuality(q.id)}
                  className={`py-2 rounded-xl text-xs font-bold uppercase transition border ${
                    quality === q.id
                      ? 'bg-emerald-500 text-zinc-950 border-emerald-400'
                      : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>

          {/* Resolution Selector */}
          <div className="space-y-2">
            <label className="text-xs text-zinc-300 font-medium">Preajuste de Resolución</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'native', label: 'Retina Nativa (Retina 1:1)' },
                { id: '1080p', label: '1080p Full HD (Equilibrada)' },
                { id: '720p', label: '720p HD (Baja Latencia)' },
                { id: 'balanced', label: 'Adaptativa Automática' },
              ].map((res) => (
                <button
                  key={res.id}
                  onClick={() => setResolution(res.id as ResolutionMode)}
                  className={`p-3 rounded-xl text-left text-xs transition border ${
                    resolution === res.id
                      ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/40 font-bold'
                      : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700 font-medium'
                  }`}
                >
                  {res.label}
                </button>
              ))}
            </div>
          </div>

          {/* FPS Selector */}
          <div className="space-y-2">
            <label className="text-xs text-zinc-300 font-medium">Frecuencia de Actualización (FPS)</label>
            <div className="grid grid-cols-3 gap-2">
              {[30, 60, 120].map((f) => (
                <button
                  key={f}
                  onClick={() => setFps(f)}
                  className={`py-2 rounded-xl text-xs font-bold transition border ${
                    fps === f
                      ? 'bg-emerald-500 text-zinc-950 border-emerald-400'
                      : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  {f} FPS
                </button>
              ))}
            </div>
          </div>

          {/* Hardware Acceleration Toggle */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-zinc-950 border border-zinc-800">
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-white">Aceleración por Hardware</span>
              <p className="text-[10px] text-zinc-400">Usar aceleración GPU Metal para la codificación</p>
            </div>
            <button
              onClick={() => setHwAccel(!hwAccel)}
              className={`w-12 h-6 rounded-full transition-colors relative p-1 ${
                hwAccel ? 'bg-emerald-500' : 'bg-zinc-800'
              }`}
            >
              <div className={`w-4 h-4 rounded-full bg-white transition-transform ${
                hwAccel ? 'translate-x-6' : 'translate-x-0'
              }`} />
            </button>
          </div>
        </div>

        <div className="pt-2 flex space-x-3">
          <button
            onClick={onClose}
            className="w-1/2 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-xs transition"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            className="w-1/2 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs transition shadow-lg shadow-emerald-500/20"
          >
            Guardar Cambios
          </button>
        </div>
      </div>
    </div>
  );
};
