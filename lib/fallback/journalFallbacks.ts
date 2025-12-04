type EmotionKey = 'calm' | 'reflective' | 'adventurous' | 'nostalgic';
type SeasonKey = 'winter' | 'spring' | 'summer' | 'autumn';

interface PromptThemes {
  calm: string[];
  reflective: string[];
  adventurous: string[];
  nostalgic: string[];
  seasonal: Record<SeasonKey, string[]>;
}

const PROMPT_THEMES: PromptThemes = {
  calm: [
    "Describe a place where you feel completely at peace. What sounds, smells, and textures surround you?",
    "Reflect on a moment of unexpected kindness you experienced or witnessed recently.",
    "What does 'home' mean to you beyond just a physical location?"
  ],
  reflective: [
    "What journey taught you something unexpected about yourself?",
    "If you could send a message to your younger traveler self, what would it say?",
    "Describe a cultural tradition you encountered that changed your perspective."
  ],
  adventurous: [
    "Tell the story of your most spontaneous travel decision and its outcome.",
    "Describe a moment when you felt completely out of your comfort zone while traveling.",
    "What's the most breathtaking natural wonder you've witnessed, and how did it make you feel?"
  ],
  nostalgic: [
    "Which destination lives most vividly in your memory, and what small detail makes it special?",
    "Describe a meal you had while traveling that connected you to a place's essence.",
    "What travel companion (human or object) has been most meaningful to you, and why?"
  ],
  seasonal: {
    winter: [
      "Describe how winter transforms a place you've visited. How did the cold change your experience?",
      "What's your most cherished memory of warmth during cold travels?"
    ],
    spring: [
      "Recall a moment of unexpected beauty encountered during spring travels.",
      "How does the reawakening of nature mirror your own feelings of renewal?"
    ],
    summer: [
      "Describe your perfect summer travel day from dawn to dusk.",
      "What does 'freedom' feel like during summer travels?"
    ],
    autumn: [
      "How does the changing of seasons reflect transitions in your own journey?",
      "Describe a moment of perfect stillness during autumn travels."
    ]
  }
};

const MONTH_TO_SEASON: Record<number, SeasonKey> = {
  0: 'winter', 1: 'winter', 2: 'spring',
  3: 'spring', 4: 'spring', 5: 'summer',
  6: 'summer', 7: 'summer', 8: 'autumn',
  9: 'autumn', 10: 'autumn', 11: 'winter'
};

export const generateFallbackPrompt = (resonanceVector: number[]): string => {
  try {
    // Determine primary emotional tone
    const emotions: EmotionKey[] = ['calm', 'reflective', 'adventurous', 'nostalgic'];
    const primaryEmotion = emotions[
      resonanceVector.indexOf(Math.max(...resonanceVector.slice(0, 4)))
    ];

    // Seasonal component
    const now = new Date();
    const season = MONTH_TO_SEASON[now.getMonth()];
    const seasonalPrompts = PROMPT_THEMES.seasonal[season];

    // Emotional + seasonal prompt pool
    const promptPool = [
      ...PROMPT_THEMES[primaryEmotion],
      ...seasonalPrompts
    ];

    if (promptPool.length === 0) {
      return "Reflect on a journey that changed your perspective in a subtle but meaningful way.";
    }

    return promptPool[Math.floor(Math.random() * promptPool.length)];
  } catch (error) {
    console.error('Prompt generation failed', error);
    return "Describe a moment during your travels when you felt truly present.";
  }
};
