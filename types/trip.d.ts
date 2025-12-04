export type TripDraft = {
    destination: string;
    dates: { start: Date; end?: Date };
    travelers: number;
    preferences: string[];
    notes?: string;
    emotionalContext?: Record<string, any>;
};

export type Trip = TripDraft & {
    id: string;
    status: 'draft' | 'synced' | 'failed';
    savedAt: number;
    lastSyncAttempt?: number;
};

export type EmotionalState = 
    | 'calm'
    | 'retrieving'
    | 'prepared'
    | 'preserving'
    | 'secured'
    | 'composing'
    | 'connecting'
    | 'partially-connected'
    | 'synchronized'
    | 'concerned';