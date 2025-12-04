// lib/emotional/tagGenerator.ts

// Core emotional + content tag categories
type EmotionalCategory =
  | 'calm'
  | 'reflective'
  | 'energetic'
  | 'contemplative'
  | 'overwhelmed';

type ContentCategory = 'nature' | 'culture' | 'activity';
type Season = 'winter' | 'spring' | 'summer' | 'autumn';

const EMOTIONAL_TAG_CATEGORIES: Record<
  EmotionalCategory | ContentCategory,
  string[]
> = {
  calm: ['serene', 'peaceful', 'tranquil', 'relaxed', 'meditative'],
  reflective: ['nostalgic', 'thoughtful', 'memories', 'sentimental', 'remembrance'],
  energetic: ['adventure', 'excitement', 'thrilling', 'vibrant', 'dynamic'],
  contemplative: ['insight', 'understanding', 'perspective', 'clarity', 'realization'],
  overwhelmed: ['stress', 'chaos', 'confusion', 'frustration', 'anxiety'],
  nature: ['forest', 'ocean', 'mountains', 'wildlife', 'sunset', 'beach', 'river'],
  culture: ['local', 'tradition', 'heritage', 'custom', 'art', 'music', 'food'],
  activity: ['hiking', 'swimming', 'dining', 'exploring', 'sightseeing', 'reading', 'writing'],
};

const SEASONAL_TAGS: Record<Season, string[]> = {
  winter: ['snow', 'cozy', 'fireplace', 'warmth', 'silence'],
  spring: ['bloom', 'renewal', 'flowers', 'rain', 'awakening'],
  summer: ['sunshine', 'freedom', 'longdays', 'warmnights', 'vacation'],
  autumn: ['leaves', 'change', 'harvest', 'crisp', 'transition'],
};

const EMOTION_KEYS: EmotionalCategory[] = [
  'calm',
  'reflective',
  'energetic',
  'contemplative',
  'overwhelmed',
];

const CONTENT_KEYS: ContentCategory[] = ['nature', 'culture', 'activity'];

/**
 * Generate emotionally-aware tags for journal / content entries.
 * Uses resonance vector, content text, season, and location hints.
 */
export const generateEmotionalTags = (
  content: string,
  resonanceVector: number[]
): string[] => {
  try {
    const tags = new Set<string>();
    const contentLower = content.toLowerCase();

    // 1. Emotional tags from resonance vector
    const slice = resonanceVector.slice(0, EMOTION_KEYS.length);
    const maxValue = slice.length ? Math.max(...slice) : 0;
    const maxIndex = slice.length ? slice.indexOf(maxValue) : 0;
    const primaryEmotion: EmotionalCategory = EMOTION_KEYS[maxIndex] ?? 'calm';

    EMOTIONAL_TAG_CATEGORIES[primaryEmotion]
      .slice(0, 3)
      .forEach((tag: string) => tags.add(tag));

    // 2. Content-based tags (nature / culture / activity)
    for (const category of CONTENT_KEYS) {
      EMOTIONAL_TAG_CATEGORIES[category].forEach((tag: string) => {
        if (contentLower.includes(tag)) {
          tags.add(tag);
        }
      });
    }

    // 3. Seasonal tags based on current month
    const month = new Date().getMonth();
    const season: Season =
      month < 2 ? 'winter' :
      month < 5 ? 'spring' :
      month < 8 ? 'summer' :
      'autumn';

    SEASONAL_TAGS[season].slice(0, 2).forEach((tag: string) => tags.add(tag));

    // 4. Location-flavoured tags from generic travel words
    const locationWords = ['beach', 'mountain', 'city', 'village', 'forest'];
    locationWords.forEach((word: string) => {
      if (contentLower.includes(word)) {
        tags.add(word);
      }
    });

    // 5. Ensure core journal context tags are always present
    tags.add('journal');
    tags.add('reflection');

    // Hard cap to keep UI tidy
    return Array.from(tags).slice(0, 8);
  } catch (error) {
    console.error('Tag generation failed', error);
    return ['journal', 'reflection'];
  }
};
