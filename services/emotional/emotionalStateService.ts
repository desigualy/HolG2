// services/emotional/emotionalStateService.ts
// Centralised emotional state service used by voice, agents and soulprint logic.

import { EventEmitter } from 'events';

export type ResonanceLevel =
  | 'calm'
  | 'engaged'
  | 'stressed'
  | 'overwhelmed'
  | (string & {});

export interface EmotionalState {
  resonanceLevel: ResonanceLevel;
  cognitiveLoad: number; // 0–1
  lastShift?: string;
  tags?: string[];
}

export interface EmotionalTrigger {
  type: string;
  source: string;
  impact: number; // -1.0 .. 1.0
  timestamp: string;
}

export class EmotionalStateService extends EventEmitter {
  private state: EmotionalState;

  constructor() {
    super();
    this.state = {
      resonanceLevel: 'calm',
      cognitiveLoad: 0.2,
      lastShift: new Date().toISOString(),
      tags: [],
    };
  }

  async initialize(): Promise<void> {
    // No async bootstrapping required yet — hook point for future persistence.
    return;
  }

  getState(): EmotionalState {
    return this.state;
  }

  updateState(patch: Partial<EmotionalState>): void {
    this.state = {
      ...this.state,
      ...patch,
      lastShift: new Date().toISOString(),
    };
    this.emit('stateChange', this.state);
  }

  addTrigger(trigger: EmotionalTrigger): void {
    const impact = Math.max(-1, Math.min(1, trigger.impact));
    let nextLoad = this.state.cognitiveLoad + impact * 0.1;
    nextLoad = Math.max(0, Math.min(1, nextLoad));

    let nextLevel: ResonanceLevel;
    if (nextLoad < 0.3) {
      nextLevel = 'calm';
    } else if (nextLoad < 0.6) {
      nextLevel = 'engaged';
    } else if (nextLoad < 0.8) {
      nextLevel = 'stressed';
    } else {
      nextLevel = 'overwhelmed';
    }

    const tags = [...(this.state.tags ?? []), trigger.type];

    this.updateState({
      cognitiveLoad: nextLoad,
      resonanceLevel: nextLevel,
      tags,
    });
  }
}
