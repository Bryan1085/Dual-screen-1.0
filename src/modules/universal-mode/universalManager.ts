/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UniversalStreamState {
  isActive: boolean;
  isStreaming: boolean;
  frameRate: number;
  bitrateMbps: number;
  resolution: string;
  sourceApp: string;
  allowTouchControl: boolean;
  recordingDurationSeconds: number;
}

class UniversalManager {
  private state: UniversalStreamState = {
    isActive: false,
    isStreaming: false,
    frameRate: 60,
    bitrateMbps: 15.5,
    resolution: '1920 x 1080 (Retina)',
    sourceApp: 'LOOPA Modeler Suite',
    allowTouchControl: true,
    recordingDurationSeconds: 0
  };

  private timer: any = null;
  private listeners: ((state: UniversalStreamState) => void)[] = [];

  public getState(): UniversalStreamState {
    return { ...this.state };
  }

  public startUniversalStream(appName: string) {
    this.state.isActive = true;
    this.state.isStreaming = true;
    this.state.sourceApp = appName;
    this.state.recordingDurationSeconds = 0;

    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => {
      this.state.recordingDurationSeconds++;
      this.notify();
    }, 1000);

    this.notify();
  }

  public stopUniversalStream() {
    this.state.isActive = false;
    this.state.isStreaming = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.notify();
  }

  public updateSettings(partial: Partial<UniversalStreamState>) {
    this.state = { ...this.state, ...partial };
    this.notify();
  }

  public subscribe(listener: (state: UniversalStreamState) => void) {
    this.listeners.push(listener);
    listener(this.state);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    const snapshot = { ...this.state };
    this.listeners.forEach(l => l(snapshot));
  }
}

export const universalManager = new UniversalManager();
