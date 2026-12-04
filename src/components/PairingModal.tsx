/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { connectionManager } from '../modules/connection/connectionManager';
import { SessionConfig } from '../types/loopa';
import { HostQRCode } from './HostQRCode';
import { QRCodeScanner } from './QRCodeScanner';
import { QrCode, X, Tablet, Monitor, Camera, CheckCircle2, ArrowRight } from 'lucide-react';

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
  const [role, setRole] = useState<'select' | 'host' | 'display'>('select');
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
          onLaunchLoopaApp(role === 'host' ? 'host' : 'display');
        }, 1000);
      } else {
        setPairingStatus('idle');
        setErrorMessage('Código de emparejamiento inválido. Inténtalo de nuevo.');
      }
    }, 800);
  };

  const handleReset = () => {
    setRole('select');
    setShowScanner(false);
    setPairingStatus('idle');
    setErrorMessage(null);
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/85 backdrop-blur-md p-4">
        <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl relative">
          <button
            onClick={() => { handleReset(); onClose(); }}
            className="absolute top-5 right-5 p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Step 0: Role Selection */}
          {role === 'select' && (
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <QrCode className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-black text-white">Configurar LOOPA 2.3</h2>
                <p className="text-xs text-zinc-400">
                  Selecciona el rol de este iPad para mostrar el código QR o activar el lector de cámara.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <button
                  onClick={() => setRole('host')}
                  className="p-4 rounded-2xl bg-zinc-950 border border-emerald-500/40 hover:border-emerald-500 text-left transition group flex items-center justify-between"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                      <Tablet className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">
                        Soy el iPad Principal (Host)
                      </h3>
                      <p className="text-[11px] text-zinc-400">Mostrar código QR para escanear</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-emerald-400 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => {
                    setRole('display');
                    setShowScanner(true);
                  }}
                  className="p-4 rounded-2xl bg-zinc-950 border border-blue-500/40 hover:border-blue-500 text-left transition group flex items-center justify-between"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
                      <Monitor className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors">
                        Soy el iPad Secundario (Receptor)
                      </h3>
                      <p className="text-[11px] text-zinc-400">Abrir cámara para leer código QR</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-blue-400 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          )}

          {/* Step 1: Host Mode (Shows QR Code) */}
          {role === 'host' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <span className="px-2.5 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-400 font-semibold">
                    Dispositivo Principal (Host)
                  </span>
                  <h2 className="text-lg font-black text-white">Escanea este QR con tu 2º iPad</h2>
                </div>
                <button
                  onClick={handleReset}
                  className="text-xs text-zinc-400 hover:text-white underline"
                >
                  Cambiar rol
                </button>
              </div>

              {/* QR Code Generator */}
              <HostQRCode pairingCode={sessionConfig.pairingCode} />

              <div className="pt-2">
                <button
                  onClick={() => {
                    onClose();
                    onLaunchLoopaApp('host');
                  }}
                  className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs shadow-lg shadow-emerald-500/20 flex items-center justify-center space-x-2 transition"
                >
                  <Tablet className="w-4 h-4" />
                  <span>Abrir LOOPA 2.3 Host</span>
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Display Mode (Shows Camera Scanner & Manual Input) */}
          {role === 'display' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <span className="px-2.5 py-0.5 rounded text-[10px] bg-blue-500/20 text-blue-400 font-semibold">
                    Dispositivo Secundario (Receptor)
                  </span>
                  <h2 className="text-lg font-black text-white">Lector de Código QR</h2>
                </div>
                <button
                  onClick={handleReset}
                  className="text-xs text-zinc-400 hover:text-white underline"
                >
                  Cambiar rol
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowScanner(true)}
                className="w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-xl shadow-blue-950/50 transition"
              >
                <Camera className="w-5 h-5" />
                <span>Activar Cámara / Lector QR</span>
              </button>

              <form onSubmit={(e) => { e.preventDefault(); handlePair(pairingCodeInput); }} className="space-y-4 pt-2 border-t border-zinc-800">
                <div className="space-y-1.5">
                  <label className="text-xs text-zinc-400 font-medium">O introduce el código manual del Host</label>
                  <input
                    type="text"
                    placeholder="ej. 7492-LP"
                    value={pairingCodeInput}
                    onChange={(e) => {
                      setPairingCodeInput(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white font-mono placeholder:text-zinc-600 focus:outline-none focus:border-blue-500"
                  />
                  {errorMessage && (
                    <p className="text-xs text-rose-400 font-medium">{errorMessage}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={pairingStatus !== 'idle'}
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-950/20 flex items-center justify-center space-x-2 transition"
                >
                  {pairingStatus === 'pairing' ? (
                    <span>Conectando LOOPA 2.3...</span>
                  ) : pairingStatus === 'success' ? (
                    <span className="flex items-center space-x-1 text-white">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>¡Conectado! Abriendo App...</span>
                    </span>
                  ) : (
                    <span className="flex items-center space-x-1">
                      <Monitor className="w-4 h-4" />
                      <span>Conectar y Abrir LOOPA 2.3 Display</span>
                    </span>
                  )}
                </button>
              </form>
            </div>
          )}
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
