const TRAIT_WEIGHTS: Record<string, number> = {
  calm: 0.15,
  reflective: 0.12,
  energetic: 0.18,
  contemplative: 0.10,
  empathetic: 0.20,
  technical: 0.25,
  organized: 0.10,
  creative: 0.15
};

const RESONANCE_MAP: Record<string, number> = {
  calm: 0,
  reflective: 1,
  energetic: 2,
  contemplative: 3,
  empathetic: 4,
  technical: 5,
  organized: 3, // Maps to contemplative
  creative: 2  // Maps to energetic
};

export const calculateResonanceMatch = (
  jobTraits: string[],
  userResonance: number[]
): number => {
  try {
    if (jobTraits.length === 0) return 0.5; // Neutral match
    
    let totalScore = 0;
    let totalWeight = 0;
    
    jobTraits.forEach(trait => {
      const resonanceIndex = RESONANCE_MAP[trait];
      const weight = TRAIT_WEIGHTS[trait] || 0.1;
      
      if (resonanceIndex !== undefined && userResonance.length > resonanceIndex) {
        // Cap user resonance at 1.0 in case of outliers
        const userScore = Math.min(userResonance[resonanceIndex], 1.0);
        totalScore += userScore * weight;
        totalWeight += weight;
      }
    });
    
    // Normalize score
    if (totalWeight === 0) return 0;
    const rawScore = totalScore / totalWeight;
    
    // Apply logistic curve to make mid-range scores more meaningful
    return 1 / (1 + Math.exp(-12 * (rawScore - 0.5)));
  } catch (error) {
    console.error('Resonance calculation failed', error);
    return 0.5; // Fallback to neutral match
  }
};