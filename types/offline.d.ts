export type SyncOperation = {
    id: string;
    type: string;
    data: any;
    attempts: number;
    lastAttempt?: number;
    emotionalContext?: Record<string, any>;
};

export type EmotionalState = 
    | 'patient'
    | 'attentive'
    | 'persisting'
    | 'satisfied'
    | 'concerned'
    | 'waiting'
    | 'resting'
    | 'calm';