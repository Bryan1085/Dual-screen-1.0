/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LoopaPanel, LoopaPanelId, PanelScreenLocation } from '../../types/loopa';
import { connectionManager } from '../connection/connectionManager';

const LAYOUT_STORAGE_KEY = 'loopa_panel_layout';

const DEFAULT_PANELS: LoopaPanel[] = [
  { id: 'viewport-3d', title: 'Visor 3D (Viewport)', category: 'Modeler', location: 'host', appModule: 'LOOPA Modeler', icon: 'Box', order: 1, isExpanded: true },
  { id: 'node-editor', title: 'Editor de Nodos', category: 'Nodes', location: 'display', appModule: 'LOOPA Nodes', icon: 'Network', order: 2, isExpanded: true },
  { id: 'materials', title: 'Biblioteca de Materiales', category: 'Materials', location: 'display', appModule: 'LOOPA Materials', icon: 'Palette', order: 3, isExpanded: true },
  { id: 'sculpt-tools', title: 'Herramientas de Esculpido y Pinceles', category: 'Sculpt', location: 'host', appModule: 'LOOPA Sculpt', icon: 'Wand2', order: 4, isExpanded: false },
  { id: 'uv-editor', title: 'Despliegue y Diseño UV', category: 'UVs', location: 'display', appModule: 'LOOPA UVs', icon: 'Scissors', order: 5, isExpanded: false },
  { id: 'hierarchy', title: 'Jerarquía de Escena', category: 'Modeler', location: 'host', appModule: 'LOOPA Modeler', icon: 'ListTree', order: 6, isExpanded: true },
  { id: 'properties', title: 'Propiedades del Objeto', category: 'Modeler', location: 'host', appModule: 'LOOPA Modeler', icon: 'Sliders', order: 7, isExpanded: true },
  { id: 'references', title: 'Referencias y Moodboard', category: 'System', location: 'display', appModule: 'LOOPA Modeler', icon: 'Image', order: 8, isExpanded: false }
];

const isLocation = (value: unknown): value is PanelScreenLocation =>
  value === 'host' || value === 'display' || value === 'minimized';

class PanelManager {
  private panels: LoopaPanel[] = this.loadLayout();
  private listeners: ((panels: LoopaPanel[]) => void)[] = [];

  constructor() {
    connectionManager.subscribeMessages((msg) => {
      if (connectionManager.isOwnMessage(msg)) return;
      if (msg.type === 'panel-move') {
        this.applyLocation(msg.payload?.panelId, msg.payload?.newLocation);
      }
      if (msg.type === 'state-update' && msg.payload?.action === 'layout-reset') {
        this.panels = DEFAULT_PANELS.map((p) => ({ ...p }));
        this.persistAndNotify();
      }
    });
  }

  private loadLayout(): LoopaPanel[] {
    const panels = DEFAULT_PANELS.map((p) => ({ ...p }));
    try {
      const saved = JSON.parse(localStorage.getItem(LAYOUT_STORAGE_KEY) || '{}');
      panels.forEach((p) => {
        if (isLocation(saved[p.id])) p.location = saved[p.id];
      });
    } catch {
      // Corrupt or unavailable storage: fall back to defaults.
    }
    return panels;
  }

  private persistAndNotify() {
    try {
      const layout = Object.fromEntries(this.panels.map((p) => [p.id, p.location]));
      localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(layout));
    } catch {
      // ignore
    }
    const snapshot = this.getPanels();
    this.listeners.forEach((l) => l(snapshot));
  }

  private applyLocation(panelId: LoopaPanelId, newLocation: PanelScreenLocation): boolean {
    const panel = this.panels.find((p) => p.id === panelId);
    if (!panel || !isLocation(newLocation) || panel.location === newLocation) return false;
    panel.location = newLocation;
    this.persistAndNotify();
    return true;
  }

  public getPanels(): LoopaPanel[] {
    return this.panels.map((p) => ({ ...p }));
  }

  public getPanelsByLocation(location: PanelScreenLocation): LoopaPanel[] {
    return this.getPanels().filter((p) => p.location === location);
  }

  /** Moves a panel locally and broadcasts the change to every connected screen. */
  public movePanel(panelId: LoopaPanelId, newLocation: PanelScreenLocation) {
    if (this.applyLocation(panelId, newLocation)) {
      connectionManager.sendMessage('panel-move', { panelId, newLocation });
    }
  }

  public togglePanel(panelId: LoopaPanelId) {
    const panel = this.panels.find((p) => p.id === panelId);
    if (panel) this.movePanel(panelId, panel.location === 'host' ? 'display' : 'host');
  }

  public resetLayout() {
    this.panels = DEFAULT_PANELS.map((p) => ({ ...p }));
    this.persistAndNotify();
    connectionManager.sendMessage('state-update', { action: 'layout-reset' });
  }

  public toggleExpand(panelId: LoopaPanelId) {
    const panel = this.panels.find((p) => p.id === panelId);
    if (panel) {
      panel.isExpanded = !panel.isExpanded;
      this.persistAndNotify();
    }
  }

  public subscribe(listener: (panels: LoopaPanel[]) => void) {
    this.listeners.push(listener);
    listener(this.getPanels());
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }
}

export const panelManager = new PanelManager();
