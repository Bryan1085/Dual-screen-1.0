/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { LoopaPanel, SessionConfig } from '../types/loopa';
import { panelManager } from '../modules/panel-manager/panelManager';
import { connectionManager } from '../modules/connection/connectionManager';
import { 
  Monitor, 
  Wifi, 
  Battery, 
  Activity, 
  Network, 
  Palette, 
  Scissors, 
  Image as ImageIcon, 
  Maximize2, 
  QrCode,
  Camera,
  CheckCircle2,
  Sliders,
  Sparkles,
  RefreshCw
} from 'lucide-react';

interface DisplayReceiverProps {
  sessionConfig: SessionConfig;
}

export const DisplayReceiver: React.FC<DisplayReceiverProps> = ({ sessionConfig }) => {
  const [panels, setPanels] = useState<LoopaPanel[]>(panelManager.getPanelsByLocation('display'));
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanSuccess, setScanSuccess] = useState(false);
  const [manualCode, setManualCode] = useState('');

  useEffect(() => {
    const unsubscribe = panelManager.subscribe(() => {
      setPanels(panelManager.getPanelsByLocation('display'));
    });
    return unsubscribe;
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      setIsFullscreen(false);
    }
  };

  const handleScanQR = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setScanSuccess(true);
      connectionManager.simulateHandshake(sessionConfig.pairingCode);
      setTimeout(() => setScanSuccess(false), 2000);
    }, 1500);
  };

  const getPanelIcon = (iconName: string) => {
    switch (iconName) {
      case 'Network': return <Network className="w-5 h-5 text-blue-400" />;
      case 'Palette': return <Palette className="w-5 h-5 text-purple-400" />;
      case 'Scissors': return <Scissors className="w-5 h-5 text-rose-400" />;
      default: return <ImageIcon className="w-5 h-5 text-zinc-400" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-6">
      {/* Display Receiver Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-zinc-900 border border-zinc-800 rounded-2xl p-4 gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold">
            <Monitor className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-base font-bold text-white">Receptor de Pantalla Secundaria (iPad Dispositivo)</h1>
              <span className="px-2 py-0.5 rounded text-[10px] bg-blue-500/20 text-blue-400 font-semibold">
                Modo Lector QR Activo
              </span>
            </div>
            <p className="text-xs text-zinc-400">Escanea el QR del dispositivo Host para conectar al instante.</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleScanQR}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center space-x-2 transition shadow-lg shadow-blue-950/50"
          >
            <Camera className="w-4 h-4" />
            <span>{isScanning ? 'Escaneando Cámara...' : 'Escanear QR Host'}</span>
          </button>
          <button
            onClick={toggleFullscreen}
            className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-xs border border-zinc-700 flex items-center space-x-2 transition"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>{isFullscreen ? 'Salir' : 'Pantalla Completa'}</span>
          </button>
        </div>
      </div>

      {/* QR Scanner Viewfinder Modal / Card */}
      {isScanning && (
        <div className="rounded-2xl bg-zinc-900 border border-blue-500/50 p-8 text-center space-y-6 shadow-2xl animate-pulse">
          <div className="w-24 h-24 rounded-3xl bg-blue-500/10 border-2 border-dashed border-blue-400 flex items-center justify-center text-blue-400 mx-auto relative">
            <Camera className="w-10 h-10 animate-bounce" />
            <div className="absolute inset-0 border-2 border-blue-400 rounded-3xl animate-ping opacity-25" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">Buscando Código QR del Host...</h3>
            <p className="text-xs text-zinc-400">Apunta la cámara del segundo iPad hacia la pantalla del Host</p>
          </div>
        </div>
      )}

      {scanSuccess && (
        <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/40 p-6 text-center space-y-2">
          <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
          <h3 className="text-sm font-bold text-emerald-300">¡QR Escaneado con Éxito! Conectado a la Sesión Host.</h3>
        </div>
      )}

      {/* Display Panels Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {panels.length === 0 ? (
          <div className="col-span-2 rounded-2xl bg-zinc-900 border border-zinc-800 p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 mx-auto">
              <QrCode className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white">Receptor Esperando Conexión QR</h3>
              <p className="text-xs text-zinc-400 max-w-md mx-auto">
                Escanea el código QR que se muestra en la Estación Host para sincronizar y recibir paneles en tiempo real.
              </p>
            </div>
          </div>
        ) : (
          panels.map((panel) => (
            <div
              key={panel.id}
              className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6 space-y-4 shadow-lg flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center">
                    {getPanelIcon(panel.icon)}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">{panel.title}</h3>
                    <p className="text-xs text-zinc-400">{panel.appModule}</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  Display Activo
                </span>
              </div>

              {/* Interactive Panel Content */}
              <div className="bg-zinc-950 rounded-xl p-5 border border-zinc-800 space-y-3">
                {panel.id === 'node-editor' && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-zinc-400">
                      <span>Gráfico de Nodos Shader</span>
                      <span className="text-blue-400">Auto-Sincronización ACTIVA</span>
                    </div>
                    <div className="h-32 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center relative overflow-hidden">
                      <div className="absolute inset-0 bg-[radial-gradient(#3f3f46_1px,transparent_1px)] [background-size:16px_16px] opacity-30" />
                      <div className="px-4 py-2 rounded-lg bg-blue-500/20 border border-blue-500/40 text-blue-300 text-xs font-bold z-10 shadow">
                        Nodo de Salida de Material PBR
                      </div>
                    </div>
                  </div>
                )}

                {panel.id === 'materials' && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-zinc-400">
                      <span>Biblioteca PBR</span>
                      <span className="text-purple-400">8 Materiales</span>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      <div className="h-16 rounded-lg bg-emerald-600/30 border border-emerald-500/50 flex items-center justify-center text-[10px] font-bold text-emerald-300 cursor-pointer">Metal</div>
                      <div className="h-16 rounded-lg bg-blue-600/30 border border-blue-500/50 flex items-center justify-center text-[10px] font-bold text-blue-300 cursor-pointer">Vidrio</div>
                      <div className="h-16 rounded-lg bg-amber-600/30 border border-amber-500/50 flex items-center justify-center text-[10px] font-bold text-amber-300 cursor-pointer">Madera</div>
                      <div className="h-16 rounded-lg bg-purple-600/30 border border-purple-500/50 flex items-center justify-center text-[10px] font-bold text-purple-300 cursor-pointer">Carbono</div>
                    </div>
                  </div>
                )}

                {panel.id !== 'node-editor' && panel.id !== 'materials' && (
                  <div className="h-32 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-xs text-zinc-400">
                    Interfaz Táctil Interactiva Lista
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 text-xs text-zinc-400">
                <span>Respuesta Táctil Habilitada</span>
                <span className="text-emerald-400 font-medium">&lt; 15ms</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
