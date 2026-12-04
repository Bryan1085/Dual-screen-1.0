/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LoopaPanel, LoopaPanelId, PanelScreenLocation } from '../../types/loopa';

export type WorkspaceLayoutPreset = 'nodes-viewport' | 'modeler-props' | 'uv-model' | 'materials-preview' | 'sculpt-refs';

class PanelManager {
  private panels: LoopaPanel[] = [
    {
      id: 'node-editor',
      title: 'Editor de Nodos (Host A16)',
      category: 'Nodes',
      location: 'host',
      appModule: 'LOOPA Nodes',
      icon: 'Network',
      order: 1,
      isExpanded: true
    },
    {
      id: 'viewport-3d',
      title: 'Visor 3D en Tiempo Real (Display Air)',
      category: 'Modeler',
      location: 'display',
      appModule: 'LOOPA Modeler',
      icon: 'Box',
      order: 2,
      isExpanded: true
    },
    {
      id: 'materials',
      title: 'Biblioteca de Materiales',
      category: 'Materials',
      location: 'display',
      appModule: 'LOOPA Materials',
      icon: 'Palette',
      order: 3,
      isExpanded: true
    },
    {
      id: 'sculpt-tools',
      title: 'Herramientas de Esculpido y Pinceles',
      category: 'Sculpt',
      location: 'host',
      appModule: 'LOOPA Sculpt',
      icon: 'Wand2',
      order: 4,
      isExpanded: false
    },
    {
      id: 'uv-editor',
      title: 'Despliegue y Diseño UV',
      category: 'UVs',
      location: 'display',
      appModule: 'LOOPA UVs',
      icon: 'Scissors',
      order: 5,
      isExpanded: false
    },
    {
      id: 'hierarchy',
      title: 'Jerarquía de Escena',
      category: 'Modeler',
      location: 'host',
      appModule: 'LOOPA Modeler',
      icon: 'ListTree',
      order: 6,
      isExpanded: true
    },
    {
      id: 'properties',
      title: 'Propiedades del Objeto',
      category: 'Modeler',
      location: 'host',
      appModule: 'LOOPA Modeler',
      icon: 'Sliders',
      order: 7,
      isExpanded: true
    },
    {
      id: 'references',
      title: 'Referencias y Moodboard',
      category: 'System',
      location: 'display',
      appModule: 'LOOPA Modeler',
      icon: 'Image',
      order: 8,
      isExpanded: false
    }
  ];

  private listeners: ((panels: LoopaPanel[]) => void)[] = [];

  public getPanels(): LoopaPanel[] {
    return [...this.panels];
  }

  public getPanelsByLocation(location: PanelScreenLocation): LoopaPanel[] {
    return this.panels.filter(p => p.location === location);
  }

  public movePanel(panelId: LoopaPanelId, newLocation: PanelScreenLocation) {
    const panel = this.panels.find(p => p.id === panelId);
    if (panel) {
      panel.location = newLocation;
      this.notifyListeners();
    }
  }

  public toggleExpand(panelId: LoopaPanelId) {
    const panel = this.panels.find(p => p.id === panelId);
    if (panel) {
      panel.isExpanded = !panel.isExpanded;
      this.notifyListeners();
    }
  }

  public applyLayoutPreset(preset: WorkspaceLayoutPreset) {
    if (preset === 'nodes-viewport') {
      this.panels.forEach(p => {
        if (p.id === 'node-editor' || p.id === 'properties') p.location = 'host';
        else if (p.id === 'viewport-3d' || p.id === 'materials') p.location = 'display';
      });
    } else if (preset === 'modeler-props') {
      this.panels.forEach(p => {
        if (p.id === 'viewport-3d' || p.id === 'hierarchy') p.location = 'host';
        else if (p.id === 'properties' || p.id === 'materials') p.location = 'display';
      });
    } else if (preset === 'uv-model') {
      this.panels.forEach(p => {
        if (p.id === 'viewport-3d') p.location = 'host';
        else if (p.id === 'uv-editor' || p.id === 'hierarchy') p.location = 'display';
      });
    }
    this.notifyListeners();
  }

  public subscribe(listener: (panels: LoopaPanel[]) => void) {
    this.listeners.push(listener);
    listener(this.panels);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    const snapshot = [...this.panels];
    this.listeners.forEach(l => l(snapshot));
  }
}

export const panelManager = new PanelManager();
