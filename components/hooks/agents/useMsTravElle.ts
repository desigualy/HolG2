import { useState, useEffect, useCallback, useRef } from 'react';
import { useEmotionalResonanceContext } from '@/context/EmotionalResonanceContext';
import { useSoulprint } from '@/context/SoulprintContext';
import { useSession } from '@/context/SessionContext';
import {
  designItinerary,
  activateDarkWebTrawling,
  generatePoeticDescription,
  resonateWithOracle,
  Itinerary,
  TravelMood,
  DarkWebSignal,
  ResonanceFactors,
} from '@/services/agents/msTravElleService';

// Local emotional resonance shape used by Ms Trav-Elle
interface MsTravElleEmotionalState {
  valence: number;
  arousal: number;
  emotionalLabels: string[];
}

interface MsTravElleState {
  status: 'idle' | 'designing' | 'ready' | 'refining' | 'error';
  currentItinerary: Itinerary | null;
  itineraryCache: Itinerary[];
  travelMood: TravelMood;
  resonanceFactors: ResonanceFactors | null;
  isDesigning: boolean;
  darkWebMode: boolean;
  darkWebSignals: DarkWebSignal[];
  poeticDescription: string;
  lastResonanceCheck: number;
  designCount: number;
}

// Constants
const DESIGN_DELAY = 1800; // ms (simulate thoughtful design)
const RESONANCE_REFRESH = 30000; // ms
const MAX_ITINERARIES = 5; // Cache size

// Default state
const initialState: MsTravElleState = {
  status: 'idle',
  currentItinerary: null,
  itineraryCache: [],
  travelMood: 'calm',
  resonanceFactors: null,
  isDesigning: false,
  darkWebMode: false,
  darkWebSignals: [],
  poeticDescription: '',
  lastResonanceCheck: 0,
  designCount: 0,
};

function mapResonanceToEmotionalState(
  resonance: number | null | undefined,
): MsTravElleEmotionalState {
  const r = typeof resonance === 'number' ? Math.min(Math.max(resonance, 0), 1) : 0.5;

  const emotionalLabels: string[] = [];
  if (r > 0.6) emotionalLabels.push('curious');
  if (r > 0.8) emotionalLabels.push('excited');
  if (r < 0.3) emotionalLabels.push('fatigued');

  return {
    valence: r * 2 - 1, // map 0–1 → -1–1
    arousal: 0.3 + 0.4 * r,
    emotionalLabels,
  };
}

/**
 * Custom hook for Ms Trav-Elle journey sculptor agent
 *
 * Features:
 * - Emotionally resonant trip design
 * - Oracle seasonal tone integration
 * - Poetic itinerary descriptions
 * - Dark Web Trawling Mode
 * - Mood-based trip curation
 * - Resonance-aligned suggestions
 * - Cognitive load management
 * - Never overwhelming design pace
 *
 * @returns {Object} Hook API
 */
const useMsTravElle = () => {
  const { currentResonance } = useEmotionalResonanceContext();
  const soulprintContext = useSoulprint();
  const { state: session } = useSession();
  const [state, setState] = useState<MsTravElleState>(initialState);
  const emotionalState: MsTravElleEmotionalState = mapResonanceToEmotionalState(
    currentResonance,
  );
  const resonanceTimer = useRef<NodeJS.Timeout | null>(null);
  const isMounted = useRef(true);

  // Initialize Oracle resonance sync
  useEffect(() => {
    syncWithOracle();
    resonanceTimer.current = setInterval(syncWithOracle, RESONANCE_REFRESH);

    return () => {
      if (resonanceTimer.current) {
        clearInterval(resonanceTimer.current);
      }
      isMounted.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync with Oracle resonance
  const syncWithOracle = useCallback(async () => {
    try {
      const factors = await resonateWithOracle();
      setState((prev: MsTravElleState) => ({
        ...prev,
        resonanceFactors: factors,
        lastResonanceCheck: Date.now(),
      }));
    } catch (error) {
      console.error('Oracle resonance sync failed:', error);
      AgentActions.triggerCaptainFailsafe('ORACLE_SYNC_FAILURE');
    }
  }, []);

  // Determine travel mood from emotional state
  const determineTravelMood = useCallback(
    (state: MsTravElleEmotionalState): TravelMood => {
      if (state.valence < -0.4) return 'solace';
      if (state.arousal > 0.6) return 'adventurous';
      if (state.valence > 0.5 && state.arousal < 0.3) return 'blissful';
      if (state.emotionalLabels.includes('curious')) return 'discovery';
      return 'calm';
    },
    [],
  );

  // Capture emotional context changes
  useEffect(() => {
    if (emotionalState) {
      const newMood = determineTravelMood(emotionalState);
      setState((prev: MsTravElleState) => ({
        ...prev,
        travelMood: newMood,
      }));
    }
  }, [emotionalState, determineTravelMood]);

  /**
   * Design a new itinerary based on current state
   *
   * @param {boolean} useDarkWeb - Whether to activate dark web trawling
   */
  const designJourney = useCallback(
    async (useDarkWeb: boolean = false) => {
      if (state.isDesigning) return;

      setState((prev: MsTravElleState) => ({
        ...prev,
        isDesigning: true,
        status: 'designing',
        darkWebMode: useDarkWeb,
      }));

      try {
        // Activate dark web trawling if requested
        let signals: DarkWebSignal[] = [];
        if (useDarkWeb) {
          signals = await activateDarkWebTrawling(
            soulprintContext.state.id,
            state.travelMood,
            state.resonanceFactors,
          );
        }

        // Design the itinerary
        const itinerary = await designItinerary({
          mood: state.travelMood,
          resonance: state.resonanceFactors,
          emotionalState: state.travelMood.toUpperCase(),
        });

        // Generate poetic description
        const description = await generatePoeticDescription(
          itinerary,
          state.travelMood,
        );

        // Update state
        setState((prev: MsTravElleState) => {
          const newCache = [
            itinerary,
            ...prev.itineraryCache.slice(0, MAX_ITINERARIES - 1),
          ];
          return {
            ...prev,
            currentItinerary: itinerary,
            itineraryCache: newCache,
            poeticDescription: description,
            darkWebSignals: signals,
            isDesigning: false,
            status: 'ready',
            designCount: prev.designCount + 1,
          };
        });
      } catch (error) {
        console.error('Journey design failed:', error);
        setState((prev: MsTravElleState) => ({
          ...prev,
          isDesigning: false,
          status: 'error',
        }));
        AgentActions.triggerMissTrivFallback('ITINERARY_DESIGN_FAILURE');
      }
    },
    [
      state.isDesigning,
      state.travelMood,
      state.resonanceFactors,
      state.designCount,
      soulprintContext.state.id,
    ],
  );

  /**
   * Get suggested itineraries based on current context
   *
   * @param {number} limit - Number of suggestions to return
   * @returns {Itinerary[]} Suggested itineraries
   */
  const getSuggestions = useCallback(
    async (limit: number = 3): Promise<Itinerary[]> => {
      // Return cached itineraries if available
      if (state.itineraryCache.length > 0) {
        return state.itineraryCache.slice(0, limit);
      }

      // Design new journey if cache is empty
      await designJourney();
      return state.itineraryCache.slice(0, limit);
    },
    [state.itineraryCache, designJourney],
  );

  /**
   * Refine existing itinerary based on new parameters
   *
   * @param {Partial<Itinerary>} modifications - Itinerary modifications
   */
  const refineJourney = useCallback(
    async (modifications: Partial<Itinerary>) => {
      if (!state.currentItinerary || state.isDesigning) return;

      setState((prev: MsTravElleState) => ({
        ...prev,
        status: 'refining',
      }));

      try {
        const updated: Itinerary = {
          ...state.currentItinerary,
          ...modifications,
          id: `${state.currentItinerary.id}-r${Date.now()}`,
        };

        // Regenerate description for modified itinerary
        const description = await generatePoeticDescription(
          updated,
          state.travelMood,
        );

        setState((prev: MsTravElleState) => ({
          ...prev,
          currentItinerary: updated,
          poeticDescription: description,
          status: 'ready',
        }));
      } catch (error) {
        console.error('Itinerary refinement failed:', error);
        setState((prev: MsTravElleState) => ({
          ...prev,
          status: 'error',
        }));
      }
    },
    [state.currentItinerary, state.travelMood, state.isDesigning],
  );

  /**
   * Reset to initial state
   */
  const resetDesigner = useCallback(() => {
    setState(initialState);
    AgentActions.triggerCaptainFailsafe('DESIGNER_RESET');
  }, []);

  // Public API
  return {
    state,
    designJourney,
    refineJourney,
    getSuggestions,
    resetDesigner,
    activateDarkWeb: () => designJourney(true),
    applyOracleTones: async () => {
      await syncWithOracle();
      if (state.currentItinerary) {
        await refineJourney({});
      }
    },
  };
};

export default useMsTravElle;

// Oracle integration
export namespace Oracle {
  export const getSeasonalTones = (): ResonanceFactors => {
    const seasons = ['SPRING', 'SUMMER', 'AUTUMN', 'WINTER'] as const;
    const currentSeason =
      seasons[Math.floor((new Date().getMonth() / 12) * 4)];

    const baseToneShift = currentSeason === 'WINTER' ? -0.2 : 0.1;
    const safetyScore =
      currentSeason === 'WINTER' ? 0.9 : currentSeason === 'SUMMER' ? 0.7 : 0.8;
    const authenticityScore =
      currentSeason === 'AUTUMN' || currentSeason === 'SPRING' ? 0.85 : 0.8;
    const patternClarity =
      currentSeason === 'SPRING' || currentSeason === 'WINTER' ? 0.75 : 0.8;
    const travelRisk =
      currentSeason === 'WINTER' ? 0.4 : currentSeason === 'SUMMER' ? 0.6 : 0.5;

    const factors: ResonanceFactors = {
      season: currentSeason,
      thematicElements:
        seasonThemes[currentSeason as keyof typeof seasonThemes],
      toneShift: baseToneShift,
      safetyScore,
      authenticityScore,
      patternClarity,
      travelRisk,
    };

    return factors;
  };
}

const seasonThemes = {
  SPRING: ['renewal', 'blossoms', 'awakening'],
  SUMMER: ['vibrance', 'long days', 'warmth'],
  AUTUMN: ['transition', 'harvest', 'golden light'],
  WINTER: ['introspection', 'stillness', 'renewal'],
};

// Captain F@il-Safe integration
export namespace AgentActions {
  export const triggerCaptainFailsafe = (errorCode: string) => {
    console.warn(`[Captain F@il-Safe] MsTravElle intervention: ${errorCode}`);
    return {
      type: 'DESIGNER_RESET',
      payload: initialState,
    };
  };

  export const triggerMissTrivFallback = (errorCode: string) => {
    console.warn(`[Miss Triv] Journey design fallback: ${errorCode}`);
    return {
      type: 'FALLBACK_ACTIVATION',
      payload: errorCode,
    };
  };
}

// Dreamweaver LLM helpers
export function applyDreamweaverMagic(
  itinerary: Itinerary,
  emotionalState: MsTravElleEmotionalState,
): Itinerary {
  return {
    ...itinerary,
    description: enhanceWithEmotion(itinerary.description, emotionalState),
    mood: [...itinerary.mood, ...getAdditionalMoods(emotionalState)],
  };
}

function enhanceWithEmotion(
  description: string,
  state: MsTravElleEmotionalState,
): string {
  if (state.valence < -0.4) {
    return description.replace(/(\.)/g, ', offering space for reflection$1');
  }
  if (state.arousal > 0.6) {
    return description.replace(/journey/g, 'adventure');
  }
  return description;
}

function getAdditionalMoods(
  state: MsTravElleEmotionalState,
): TravelMood[] {
  const moods: TravelMood[] = [];
  if (state.valence > 0.5) moods.push('blissful');
  if (state.arousal < 0.3) moods.push('calm');
  if (state.emotionalLabels.includes('curious')) moods.push('discovery');
  return moods;
}

// Dark Web simulation helpers
export function simulateDarkWebTrawling(
  soulprintId: string,
  mood: TravelMood,
): DarkWebSignal[] {
  const signals: Record<TravelMood, string[]> = {
    calm: ['Hidden beach ceremony', 'Moonlit meditation spot'],
    adventurous: ['Underground urban exploration', 'Secret mountain trail'],
    blissful: ['Private flower field', 'Sunrise yoga cliff'],
    solace: ['Deserted forest cabin', 'Silent mountain retreat'],
    discovery: ['Abandoned observatory', 'Forgotten library'],
  };

  return signals[mood].map((signal) => {
    const base = {
      id: `${soulprintId}-${Date.now()}`,
      signal,
      relevance: 0.85,
      source: 'simulated',
      level: 'medium',
      description: signal,
      tags: [mood, 'dark-web', 'simulated'],
      detectedAt: Date.now(),
    } as unknown as DarkWebSignal;

    return base;
  });
}
