export type ForumThread = {
    id: string;
    title: string;
    content: string;
    tags: string[];
    category: string;
    timestamp: number;
    emotionalContext?: Record<string, any>;
};

export type TrollScanResult = {
    level: number; // 0.0 - 1.0
    triggers: string[];
    suggestedAlternatives?: string[];
};

export type EmotionalState = 
    | 'contemplating'
    | 'composing'
    | 'refining'
    | 'satisfied'
    | 'concerned'
    | 'calm';

export type ForumTopic = {
    id: string;
    title: string;
    preview: string;
    category: string;
    tags: string[];
    timestamp: number;
    resonanceScore?: number;
};

export type TopicFetchParams = {
    category?: string;
    tags?: string[];
    sort?: 'recent' | 'popular' | 'resonance';
    limit?: number;
    offset?: number;
    emotionalContext?: Record<string, any>;
};

export type EmotionalState = 
    | 'browsing'
    | 'searching'
    | 'engaged'
    | 'reflective'
    | 'reassured'
    | 'discovering'
    | 'refreshing'
    | 'concerned';