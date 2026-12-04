/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CheckCircle2, X, RefreshCw, AlertCircle } from 'lucide-react';

interface QRCodeScannerProps {
  onScanSuccess: (pairingCode: string) => void;
  onClose: () => void;
}

export const QRCodeScanner: React.FC<QRCodeScannerProps> = ({ onScanSuccess, onClose }) => {
  const [scannerActive, setScannerActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const elementId = 'loopa-qr-reader-container';

  useEffect(() => {
    let html5QrCode: Html5Qrcode | null = null;

    const startScanner = async () => {
      try {
        setErrorMsg(null);
        html5QrCode = new Html5Qrcode(elementId);
        scannerRef.current = html5QrCode;

        await html5QrCode.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 }
          },
          (decodedText) => {
            // Success callback
            try {
              let code = decodedText;
              if (decodedText.includes('pair=')) {
                const url = new URL(decodedText);
                code = url.searchParams.get('pair') || decodedText;
              }
              html5QrCode?.stop().catch(() => {});
              setScannerActive(false);
              onScanSuccess(code);
            } catch (e) {
              onScanSuccess(decodedText);
            }
          },
          (errorMessage) => {
            // scanning framing frame warnings, ignore
          }
        );
        setScannerActive(true);
      } catch (err: any) {
        console.warn('Camera permission or start failed', err);
        setErrorMsg('No se pudo acceder a la cámara del iPad. Asegúrate de permitir el acceso en tu navegador o usa el código manual.');
        setScannerActive(false);
      }
    };

    startScanner();

    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, [onScanSuccess]);

  const handleStop = () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      scannerRef.current.stop().catch(() => {});
    }
    setScannerActive(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/90 backdrop-blur-md p-4">
      <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl relative">
        <button
          onClick={handleStop}
          className="absolute top-5 right-5 p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition z-20"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-2 text-center">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 mx-auto">
            <Camera className="w-6 h-6 animate-pulse" />
          </div>
          <h2 className="text-xl font-black text-white">Lector de Código QR (iPad Receptor)</h2>
          <p className="text-xs text-zinc-400">
            Apunta la cámara de este iPad hacia el código QR mostrado en el iPad Principal (Host) para conectar LOOPA 2.3 al instante.
          </p>
        </div>

        {/* QR Scanner Container */}
        <div className="bg-zinc-950 rounded-2xl p-4 border border-zinc-800 overflow-hidden flex flex-col items-center justify-center min-h-[280px] relative">
          <div id={elementId} className="w-full max-w-sm overflow-hidden rounded-xl" />
          
          {errorMsg && (
            <div className="absolute inset-0 bg-zinc-950/95 flex flex-col items-center justify-center p-6 text-center space-y-4">
              <AlertCircle className="w-10 h-10 text-amber-400" />
              <p className="text-xs text-zinc-300 leading-relaxed">{errorMsg}</p>
              <button
                onClick={() => {
                  setErrorMsg(null);
                  window.location.reload();
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
              >
                Reintentar Cámara
              </button>
            </div>
          )}
        </div>

        <div className="text-center">
          <button
            onClick={handleStop}
            className="px-6 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold transition"
          >
            Cerrar Lector
          </button>
        </div>
      </div>
    </div>
  );
};
