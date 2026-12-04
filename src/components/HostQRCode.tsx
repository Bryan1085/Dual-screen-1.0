/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface HostQRCodeProps {
  pairingCode: string;
}

export const HostQRCode: React.FC<HostQRCodeProps> = ({ pairingCode }) => {
  const [qrImageUrl, setQrImageUrl] = useState<string>('');

  useEffect(() => {
    const url = `${window.location.origin}${window.location.pathname}?pair=${pairingCode}`;
    QRCode.toDataURL(url, { width: 250, margin: 2, color: { dark: '#10b981', light: '#ffffff' } }, (err, dataUrl) => {
      if (!err && dataUrl) {
        setQrImageUrl(dataUrl);
      } else {
        console.error('QR generation error', err);
      }
    });
  }, [pairingCode]);

  return (
    <div className="flex flex-col items-center justify-center bg-zinc-950 p-6 rounded-2xl border border-zinc-800 space-y-4">
      <div className="w-48 h-48 bg-white p-2 rounded-2xl flex items-center justify-center shadow-xl border border-zinc-800 overflow-hidden">
        {qrImageUrl ? (
          <img src={qrImageUrl} alt="LOOPA 2.3 QR Code" className="w-full h-full object-contain rounded-xl" />
        ) : (
          <div className="w-full h-full bg-zinc-800 animate-pulse rounded-xl flex items-center justify-center text-xs text-zinc-400">
            Generando QR LOOPA 2.3...
          </div>
        )}
      </div>

      <div className="text-center space-y-1">
        <span className="text-xs text-zinc-400">Código de Emparejamiento LOOPA 2.3</span>
        <div className="text-2xl font-mono font-bold tracking-widest text-emerald-400">
          {pairingCode}
        </div>
      </div>
    </div>
  );
};
