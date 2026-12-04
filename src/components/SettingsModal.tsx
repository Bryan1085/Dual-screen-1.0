/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { SessionConfig, StreamQuality, ResolutionMode } from '../types/loopa';
import { connectionManager } from '../modules/connection/connectionManager';
import { Settings } from 'lucide-react';
import { Modal } from './Modal';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  sessionConfig: SessionConfig;
}

const QUALITY_OPTIONS: { id: StreamQuality; label: string }[] = [
  { id: 'low', label: 'Baja' },
  { id: 'medium', label: 'Media' },
  { id: 'high', label: 'Alta' },
  { id: 'ultra', label: 'Ultra' }
];

const RESOLUTION_OPTIONS: { id: ResolutionMode; label: string; hint: string }[] = [
  { id: 'native', label: 'Retina nativa', hint: '1:1, máxima nitidez' },
  { id: '1080p', label: '1080p Full HD', hint: 'Equilibrada' },
  { id: '720p', label: '720p HD', hint: 'Menor latencia' },
  { id: 'balanced', label: 'Adaptativa', hint: 'Ajuste automático' }
];

const FPS_OPTIONS = [30, 60, 120];

const segmentClass = (active: boolean) =>
  `py-2.5 rounded-xl text-xs font-bold transition border ${
    active
      ? 'bg-emerald-500 text-zinc-950 border-emerald-400'
      : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-600 hover:text-zinc-200'
  }`;

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, sessionConfig }) => {
  const [quality, setQuality] = useState<StreamQuality>(sessionConfig.quality);
  const [resolution, setResolution] = useState<ResolutionMode>(sessionConfig.resolution);
  const [fps, setFps] = useState<number>(sessionConfig.fps);
  const [hwAccel, setHwAccel] = useState<boolean>(sessionConfig.hardwareAcceleration);

  // Discard unsaved edits every time the dialog is reopened.
  useEffect(() => {
    if (isOpen) {
      setQuality(sessionConfig.quality);
      setResolution(sessionConfig.resolution);
      setFps(sessionConfig.fps);
      setHwAccel(sessionConfig.hardwareAcceleration);
    }
  }, [isOpen, sessionConfig]);

  const handleSave = () => {
    connectionManager.updateSessionConfig({ quality, resolution, fps, hardwareAcceleration: hwAccel });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} titleId="settings-title" className="max-w-lg">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 pr-10">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Settings className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 id="settings-title" className="text-xl font-black text-white text-balance">
            Configuración de sesión y transmisión
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Ajusta resolución, calidad y frecuencia de actualización. Los cambios se sincronizan con todas las pantallas conectadas.
          </p>
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="text-xs text-zinc-300 font-medium mb-2">Calidad de transmisión</legend>
          <div className="grid grid-cols-4 gap-2">
            {QUALITY_OPTIONS.map((q) => (
              <button key={q.id} type="button" aria-pressed={quality === q.id} onClick={() => setQuality(q.id)} className={segmentClass(quality === q.id)}>
                {q.label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-2">
          <legend className="text-xs text-zinc-300 font-medium mb-2">Preajuste de resolución</legend>
          <div className="grid grid-cols-2 gap-2">
            {RESOLUTION_OPTIONS.map((res) => {
              const active = resolution === res.id;
              return (
                <button
                  key={res.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setResolution(res.id)}
                  className={`p-3 rounded-xl text-left transition border flex flex-col gap-0.5 ${
                    active
                      ? 'bg-emerald-500/10 border-emerald-500/50'
                      : 'bg-zinc-950 border-zinc-800 hover:border-zinc-600'
                  }`}
                >
                  <span className={`text-xs font-bold ${active ? 'text-emerald-300' : 'text-zinc-200'}`}>{res.label}</span>
                  <span className="text-[11px] text-zinc-500">{res.hint}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-2">
          <legend className="text-xs text-zinc-300 font-medium mb-2">Frecuencia de actualización</legend>
          <div className="grid grid-cols-3 gap-2">
            {FPS_OPTIONS.map((f) => (
              <button key={f} type="button" aria-pressed={fps === f} onClick={() => setFps(f)} className={segmentClass(fps === f)}>
                {f} FPS
              </button>
            ))}
          </div>
        </fieldset>

        <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-zinc-950 border border-zinc-800">
          <div className="flex flex-col gap-0.5">
            <span id="hw-accel-label" className="text-sm font-bold text-white">Aceleración por hardware</span>
            <p className="text-xs text-zinc-400">Usar GPU Metal para la codificación</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={hwAccel}
            aria-labelledby="hw-accel-label"
            onClick={() => setHwAccel(!hwAccel)}
            className={`w-12 h-7 shrink-0 rounded-full transition-colors relative p-1 ${hwAccel ? 'bg-emerald-500' : 'bg-zinc-700'}`}
          >
            <span className={`block w-5 h-5 rounded-full bg-white transition-transform ${hwAccel ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={onClose} className="py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-sm transition">
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm transition shadow-lg shadow-emerald-500/20"
          >
            Guardar cambios
          </button>
        </div>
      </div>
    </Modal>
  );
};
