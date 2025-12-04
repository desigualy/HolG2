export type PricePrediction = {
    bestPrice: number;
    confidence: number;
    predictedRange: { low: number; high: number };
    confidenceBand?: [number, number];
    historicalTrend?: number[];
    timestamp: number;
};

export type PricePredictionParams = {
    origin: string;
    destination: string;
    dates: { start: Date; end?: Date };
    travelers: number;
    cabinClass: 'economy' | 'premium' | 'business' | 'first';
    emotionalContext?: Record<string, any>;
    cognitiveLoad?: number;
};