/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { connectionManager } from '../modules/connection/connectionManager';

/** Real, scannable QR that opens this app in Display mode with the pairing code pre-filled. */
export const SessionQR: React.FC<{ pairingCode: string; size?: number }> = ({ pairingCode, size = 148 }) => (
  <div className="bg-white p-3 rounded-xl shadow-xl">
    <QRCodeSVG
      value={connectionManager.getPairingLink()}
      size={size}
      level="M"
      bgColor="#ffffff"
      fgColor="#09090b"
      title={`Código QR de emparejamiento ${pairingCode}`}
    />
  </div>
);
