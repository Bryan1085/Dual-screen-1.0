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
  const [qrSvg, setQrSvg] = useState<string>('');

  useEffect(() => {
    const url = `${window.location.origin}${window.location.pathname}?pair=${pairingCode}`;
    QRCode.toString(url, { type: 'svg', margin: 1, color: { dark: '#10b981', light: '#09090b' } }, (err, svgString) => {
      if (!err && svgString) {
        setQrSvg(svgString);
      }
    });
  }, [pairingCode]);

  return (
    <div className="flex flex-col items-center justify-center bg-zinc-950 p-6 rounded-2xl border border-zinc-800 space-y-4">
      <div className="w-48 h-48 bg-zinc-900 p-3 rounded-2xl flex items-center justify-center shadow-xl border border-zinc-800 overflow-hidden">
        {qrSvg ? (
          <div dangerouslySetInnerHTML={{ __html: qrSvg }} className="w-full h-full flex items-center justify-center" />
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
