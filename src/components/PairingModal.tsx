/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { connectionManager } from '../modules/connection/connectionManager';
import { SessionConfig } from '../types/loopa';
import { QrCode, X, Tablet, Wifi, CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';

interface PairingModalProps {
  isOpen: boolean;
  onClose: () => void;
  sessionConfig: SessionConfig;
}

export const PairingModal: React.FC<PairingModalProps> = ({ isOpen, onClose, sessionConfig }) => {
  const [pairingCodeInput, setPairingCodeInput] = useState('');
  const [pairingStatus, setPairingStatus] = useState<'idle' | 'pairing' | 'success'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handlePair = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setPairingStatus('pairing');
    const success = connectionManager.simulateHandshake(pairingCodeInput);
    setTimeout(() => {
      if (success) {
        setPairingStatus('success');
        setTimeout(() => {
          setPairingStatus('idle');
          onClose();
        }, 1200);
      } else {
        setPairingStatus('idle');
        setErrorMessage('Código de emparejamiento inválido. Por favor, inténtalo de nuevo.');
      }
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <QrCode className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-black text-white">Emparejar iPad Secundario</h2>
          <p className="text-xs text-zinc-400">
            Escanea el código QR con la cámara de tu iPad secundario o introduce manualmente el código de emparejamiento.
          </p>
        </div>

        {/* QR Code Graphic */}
        <div className="flex flex-col items-center justify-center bg-zinc-950 p-6 rounded-2xl border border-zinc-800 space-y-3">
          <div className="w-32 h-32 bg-white p-2.5 rounded-xl flex items-center justify-center shadow-lg">
            <div className="w-full h-full bg-zinc-900 grid grid-cols-6 gap-1 p-2 rounded">
              {Array.from({ length: 36 }).map((_, i) => (
                <div 
                  key={i} 
                  className={`${(i % 2 === 0 || i % 3 === 0) ? 'bg-white' : 'bg-emerald-600'} rounded-xs`}
                />
              ))}
            </div>
          </div>
          <span className="text-xs font-mono text-emerald-400 font-bold">
            Código: {sessionConfig.pairingCode}
          </span>
          <button
            type="button"
            onClick={() => {
              const link = `${window.location.origin}${window.location.pathname}?pair=${sessionConfig.pairingCode}`;
              navigator.clipboard.writeText(link);
              alert('¡Enlace de sincronización copiado al portapapeles! Ábrelo en tu segundo iPad para conectar al instante.');
            }}
            className="text-[11px] text-emerald-400 hover:underline font-medium pt-1"
          >
            🔗 Copiar Enlace Directo para el 2º iPad
          </button>
        </div>

        {/* Manual Pairing Form */}
        <form onSubmit={handlePair} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs text-zinc-400 font-medium">Introducir Código de Emparejamiento</label>
            <input
              type="text"
              placeholder="ej. 7492-LP"
              value={pairingCodeInput}
              onChange={(e) => {
                setPairingCodeInput(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white font-mono placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500"
            />
            {errorMessage && (
              <p className="text-xs text-rose-400 font-medium">{errorMessage}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={pairingStatus !== 'idle'}
            className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs shadow-lg shadow-emerald-500/20 flex items-center justify-center space-x-2 transition"
          >
            {pairingStatus === 'pairing' ? (
              <span>Estableciendo conexión WebRTC local...</span>
            ) : pairingStatus === 'success' ? (
              <span className="flex items-center space-x-1 text-zinc-950">
                <CheckCircle2 className="w-4 h-4" />
                <span>¡Emparejado con Éxito!</span>
              </span>
            ) : (
              <span className="flex items-center space-x-1">
                <Tablet className="w-4 h-4" />
                <span>Autorizar Conexión</span>
              </span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
