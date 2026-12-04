/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface LoopaNode {
  id: string;
  type: 'noise' | 'voronoi' | 'color-ramp' | 'emission' | 'material-output' | 'uv';
  title: string;
  x: number;
  y: number;
  params: {
    scale?: number;
    roughness?: number;
    color1?: string;
    color2?: string;
    emissionStrength?: number;
    detail?: number;
  };
  inputs: { name: string; connectedTo?: string }[];
  outputs: { name: string }[];
}

export interface LoopaLink {
  id: string;
  fromNodeId: string;
  fromSocket: string;
  toNodeId: string;
  toSocket: string;
}

export interface ProjectState {
  projectName: string;
  nodes: LoopaNode[];
  links: LoopaLink[];
  material: {
    baseColor: string;
    roughness: number;
    metalness: number;
    emission: string;
    emissionStrength: number;
    activeTexture: 'noise' | 'voronoi' | 'none';
  };
  camera: {
    orbitX: number;
    orbitY: number;
    zoom: number;
    autoRotate: boolean;
  };
}

class LoopaNodesEngine {
  private state: ProjectState = {
    projectName: 'Material PBR Orgánico v3.2',
    nodes: [
      {
        id: 'node-1',
        type: 'noise',
        title: 'Textura Noise 3D',
        x: 50,
        y: 80,
        params: { scale: 5.4, roughness: 0.65, detail: 4 },
        inputs: [{ name: 'Vector' }],
        outputs: [{ name: 'Color' }, { name: 'Fac' }]
      },
      {
        id: 'node-2',
        type: 'color-ramp',
        title: 'Color Ramp',
        x: 320,
        y: 80,
        params: { color1: '#10b981', color2: '#3b82f6' },
        inputs: [{ name: 'Fac', connectedTo: 'node-1:Color' }],
        outputs: [{ name: 'Color' }]
      },
      {
        id: 'node-3',
        type: 'emission',
        title: 'Shader Emisión',
        x: 590,
        y: 80,
        params: { emissionStrength: 2.5 },
        inputs: [{ name: 'Color', connectedTo: 'node-2:Color' }],
        outputs: [{ name: 'Shader' }]
      },
      {
        id: 'node-4',
        type: 'material-output',
        title: 'Salida de Material PBR',
        x: 860,
        y: 80,
        params: {},
        inputs: [{ name: 'Surface', connectedTo: 'node-3:Shader' }],
        outputs: []
      }
    ],
    links: [
      { id: 'l1', fromNodeId: 'node-1', fromSocket: 'Color', toNodeId: 'node-2', toSocket: 'Fac' },
      { id: 'l2', fromNodeId: 'node-2', fromSocket: 'Color', toNodeId: 'node-3', toSocket: 'Color' },
      { id: 'l3', fromNodeId: 'node-3', fromSocket: 'Shader', toNodeId: 'node-4', toSocket: 'Surface' }
    ],
    material: {
      baseColor: '#10b981',
      roughness: 0.25,
      metalness: 0.8,
      emission: '#3b82f6',
      emissionStrength: 2.5,
      activeTexture: 'noise'
    },
    camera: {
      orbitX: 30,
      orbitY: 45,
      zoom: 2.5,
      autoRotate: true
    }
  };

  private listeners: ((state: ProjectState) => void)[] = [];

  public getState(): ProjectState {
    return JSON.parse(JSON.stringify(this.state));
  }

  public updateNodeParams(nodeId: string, partialParams: any) {
    const node = this.state.nodes.find(n => n.id === nodeId);
    if (node) {
      node.params = { ...node.params, ...partialParams };
      // Sync with material state preview
      if (node.type === 'color-ramp' && partialParams.color1) {
        this.state.material.baseColor = partialParams.color1;
      }
      if (node.type === 'emission' && partialParams.emissionStrength !== undefined) {
        this.state.material.emissionStrength = partialParams.emissionStrength;
      }
      if (node.type === 'noise' && partialParams.scale !== undefined) {
        this.state.material.roughness = partialParams.roughness ?? this.state.material.roughness;
      }
      this.notify();
    }
  }

  public addNode(type: LoopaNode['type'], title: string) {
    const id = `node-${Date.now()}`;
    const newNode: LoopaNode = {
      id,
      type,
      title,
      x: 200 + Math.random() * 100,
      y: 150 + Math.random() * 100,
      params: { scale: 4.0, roughness: 0.5, color1: '#8b5cf6', emissionStrength: 1.0 },
      inputs: [{ name: 'In' }],
      outputs: [{ name: 'Out' }]
    };
    this.state.nodes.push(newNode);
    this.notify();
  }

  public removeNode(nodeId: string) {
    this.state.nodes = this.state.nodes.filter(n => n.id !== nodeId);
    this.state.links = this.state.links.filter(l => l.fromNodeId !== nodeId && l.toNodeId !== nodeId);
    this.notify();
  }

  public updateCamera(cameraPartial: Partial<ProjectState['camera']>) {
    this.state.camera = { ...this.state.camera, ...cameraPartial };
    this.notify();
  }

  public setState(newState: ProjectState) {
    this.state = newState;
    this.notify();
  }

  public subscribe(listener: (state: ProjectState) => void) {
    this.listeners.push(listener);
    listener(this.getState());
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    const snapshot = this.getState();
    if (window.BroadcastChannel) {
      try {
        const bc = new BroadcastChannel('loopa-project-sync');
        bc.postMessage(snapshot);
        bc.close();
      } catch (e) {}
    }
    this.listeners.forEach(l => l(snapshot));
  }
}

export const loopaNodesEngine = new LoopaNodesEngine();
