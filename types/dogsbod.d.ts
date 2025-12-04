export type DogsBodStatus = 
    | 'dormant' 
    | 'idle' 
    | 'active' 
    | 'paused' 
    | 'processing' 
    | 'error';

export type DogsBodTask = {
    id: string;
    type: string;
    payload: any;
    createdAt: number;
    status: 'queued' | 'processing' | 'completed' | 'failed';
    error?: string;
};

export type EmotionalState = 
    | 'calm'
    | 'awakening'
    | 'queuing'
    | 'preparing'
    | 'working'
    | 'retrying'
    | 'resting'
    | 'resuming'
    | 'concerned';