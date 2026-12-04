/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { connectionManager } from '../modules/connection/connectionManager';
import { SessionConfig } from '../types/loopa';
import { QrCode, Tablet, CheckCircle2, Link2, Check, Loader2 } from 'lucide-react';
import { Modal } from './Modal';
import { SessionQR } from './SessionQR';
import { copyToClipboard } from '../lib/ui';

interface PairingModalProps {
  isOpen: boolean;
  onClose: () => void;
  sessionConfig: SessionConfig;
  onPaired?: () => void;
}

export const PairingModal: React.FC<PairingModalProps> = ({ isOpen, onClose, sessionConfig, onPaired }) => {
  const [pairingCodeInput, setPairingCodeInput] = useState('');
  const [pairingStatus, setPairingStatus] = useState<'idle' | 'pairing' | 'success'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [linkState, setLinkState] = useState<'idle' | 'copied' | 'error'>('idle');
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    if (isOpen) {
      setPairingCodeInput('');
      setPairingStatus('idle');
      setErrorMessage(null);
      setLinkState('idle');
    }
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, [isOpen]);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };

  const handlePair = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pairingCodeInput.trim()) {
      setErrorMessage('Introduce el código que aparece en la Estación Host.');
      return;
    }
    setErrorMessage(null);
    setPairingStatus('pairing');
    const success = connectionManager.simulateHandshake(pairingCodeInput);
    later(() => {
      if (success) {
        setPairingStatus('success');
        later(() => {
          onClose();
          onPaired?.();
        }, 1000);
      } else {
        setPairingStatus('idle');
        setErrorMessage('Código de emparejamiento inválido. Revisa el código en la Estación Host.');
      }
    }, 900);
  };

  const handleCopyLink = async () => {
    const ok = await copyToClipboard(connectionManager.getPairingLink());
    setLinkState(ok ? 'copied' : 'error');
    later(() => setLinkState('idle'), 2500);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} titleId="pairing-title">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 pr-10">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <QrCode className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 id="pairing-title" className="text-xl font-black text-white text-balance">
            Emparejar iPad Secundario
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Escanea este QR con la cámara del segundo iPad: se abrirá directamente en modo Display. También puedes introducir el código manualmente.
          </p>
        </div>

        <div className="flex flex-col items-center gap-3 bg-zinc-950 p-6 rounded-2xl border border-zinc-800">
          <SessionQR pairingCode={sessionConfig.pairingCode} size={140} />
          <span className="text-sm font-mono text-emerald-400 font-bold tracking-widest">{sessionConfig.pairingCode}</span>
          <button
            type="button"
            onClick={handleCopyLink}
            className="flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 font-medium px-2 py-1 rounded-md"
          >
            {linkState === 'copied' ? (
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span aria-live="polite">
              {linkState === 'copied'
                ? 'Enlace copiado'
                : linkState === 'error'
                  ? 'No se pudo copiar el enlace'
                  : 'Copiar enlace directo para el 2.º iPad'}
            </span>
          </button>
        </div>

        <form onSubmit={handlePair} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="pairing-code" className="text-xs text-zinc-300 font-medium">
              Código de emparejamiento
            </label>
            <input
              id="pairing-code"
              type="text"
              inputMode="text"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              placeholder="ej. 7492-LP"
              value={pairingCodeInput}
              aria-invalid={!!errorMessage}
              aria-describedby={errorMessage ? 'pairing-error' : undefined}
              onChange={(e) => {
                setPairingCodeInput(e.target.value.toUpperCase());
                if (errorMessage) setErrorMessage(null);
              }}
              className={`w-full bg-zinc-950 border rounded-xl px-4 py-3 text-base text-white font-mono tracking-widest placeholder:text-zinc-600 placeholder:tracking-normal focus:outline-none focus:border-emerald-500 ${
                errorMessage ? 'border-rose-500/70' : 'border-zinc-800'
              }`}
            />
            {errorMessage && (
              <p id="pairing-error" role="alert" className="text-xs text-rose-400 font-medium">
                {errorMessage}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={pairingStatus !== 'idle'}
            className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition"
          >
            {pairingStatus === 'pairing' ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Estableciendo conexión local...</span>
              </>
            ) : pairingStatus === 'success' ? (
              <>
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>¡Emparejado con éxito!</span>
              </>
            ) : (
              <>
                <Tablet className="w-4 h-4" aria-hidden="true" />
                <span>Autorizar conexión</span>
              </>
            )}
          </button>
        </form>
      </div>
    </Modal>
  );
};
