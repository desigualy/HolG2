export type CognitiveLoadState = {
    level: 'calm' | 'balanced' | 'moderate' | 'high' | 'critical' | 'recovering';
    percentage: number;
    factors: CognitiveFactor[];
    lastIntervention: 'heal' | 'oracle' | null;
};

export type CognitiveFactor = {
    type: string;
    intensity: number;
    source: string;
    lastOccurrence: number;
};

export type CognitiveEvent = {
    type: string;
    intensity: number;
    source?: string;
};