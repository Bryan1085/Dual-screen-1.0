/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { connectionManager } from '../modules/connection/connectionManager';
import { SessionConfig } from '../types/loopa';
import { HostQRCode } from './HostQRCode';
import { QRCodeScanner } from './QRCodeScanner';
import { QrCode, X, Tablet, Camera, CheckCircle2 } from 'lucide-react';

interface PairingModalProps {
  isOpen: boolean;
  onClose: () => void;
  sessionConfig: SessionConfig;
  onLaunchLoopaApp: (mode: 'host' | 'display') => void;
}

export const PairingModal: React.FC<PairingModalProps> = ({ 
  isOpen, 
  onClose, 
  sessionConfig,
  onLaunchLoopaApp 
}) => {
  const [pairingCodeInput, setPairingCodeInput] = useState('');
  const [pairingStatus, setPairingStatus] = useState<'idle' | 'pairing' | 'success'>('idle');
  const [showScanner, setShowScanner] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handlePair = (code: string) => {
    setErrorMessage(null);
    setPairingStatus('pairing');
    const success = connectionManager.simulateHandshake(code);
    setTimeout(() => {
      if (success) {
        setPairingStatus('success');
        setTimeout(() => {
          setPairingStatus('idle');
          onClose();
          // Automatically open LOOPA 2.3 app on connection
          const isHost = window.location.search.includes('host') || !window.location.search.includes('display');
          onLaunchLoopaApp(isHost ? 'host' : 'display');
        }, 1000);
      } else {
        setPairingStatus('idle');
        setErrorMessage('Código de emparejamiento inválido. Inténtalo de nuevo.');
      }
    }, 800);
  };

  return (
    <>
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
            <h2 className="text-xl font-black text-white">Sincronización LOOPA 2.3</h2>
            <p className="text-xs text-zinc-400">
              Muestra este código QR en el iPad Host o usa el lector de cámara en el iPad receptor para abrir la app automáticamente.
            </p>
          </div>

          {/* Real QR Code Generator Component */}
          <HostQRCode pairingCode={sessionConfig.pairingCode} />

          {/* Camera Scanner Button for Receiver iPad */}
          <button
            type="button"
            onClick={() => setShowScanner(true)}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-lg shadow-blue-950/50 transition"
          >
            <Camera className="w-4 h-4" />
            <span>Abrir Lector QR en Cámara (iPad Receptor)</span>
          </button>

          {/* Manual Pairing Form */}
          <form onSubmit={(e) => { e.preventDefault(); handlePair(pairingCodeInput); }} className="space-y-4 pt-2 border-t border-zinc-800">
            <div className="space-y-1.5">
              <label className="text-xs text-zinc-400 font-medium">O introducir código manual</label>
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
                <span>Conectando LOOPA 2.3...</span>
              ) : pairingStatus === 'success' ? (
                <span className="flex items-center space-x-1 text-zinc-950">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>¡Conectado! Abriendo App...</span>
                </span>
              ) : (
                <span className="flex items-center space-x-1">
                  <Tablet className="w-4 h-4" />
                  <span>Conectar y Abrir LOOPA 2.3</span>
                </span>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* QR Scanner Modal */}
      {showScanner && (
        <QRCodeScanner
          onScanSuccess={(code) => {
            setShowScanner(false);
            handlePair(code);
          }}
          onClose={() => setShowScanner(false)}
        />
      )}
    </>
  );
};
