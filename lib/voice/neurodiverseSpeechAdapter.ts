import { type ResonanceMapping } from '@/types/resonance';
import { type SpeechProfile } from '@/types/voice';

const SPEECH_PROFILES: Record<string, SpeechProfile> = {
  dyslexia: {
    rate: 0.85,
    pitch: 1.1,
    volume: 1.0,
    wordComplexity: 'low',
    sentenceLength: 'short'
  },
  adhd: {
    rate: 1.1,
    pitch: 1.0,
    volume: 1.05,
    wordComplexity: 'medium',
    sentenceLength: 'medium'
  },
  autism: {
    rate: 0.95,
    pitch: 0.95,
    volume: 1.0,
    wordComplexity: 'high',
    sentenceLength: 'long'
  },
  elderly: {
    rate: 0.8,
    pitch: 1.05,
    volume: 1.1,
    wordComplexity: 'low',
    sentenceLength: 'short'
  },
  stressed: {
    rate: 0.75,
    pitch: 1.0,
    volume: 0.95,
    wordComplexity: 'low',
    sentenceLength: 'short'
  }
};

export class NeurodiverseSpeechAdapter {
  private static profilesLoaded = false;

  public static loadProfiles(): void {
    // Load from localStorage if available
    const savedProfiles = localStorage.getItem('neurodiverseSpeechProfiles');
    if (savedProfiles) {
      try {
        Object.assign(SPEECH_PROFILES, JSON.parse(savedProfiles));
      } catch (error) {
        console.error('Error loading speech profiles', error);
      }
    }
    this.profilesLoaded = true;
  }

  public static applySettings(
    utterance: SpeechSynthesisUtterance,
    mapping: ResonanceMapping
  ): void {
    if (!this.profilesLoaded) this.loadProfiles();
    
    // Apply resonance mapping first
    utterance.rate = mapping.voicePacing === 'slower' ? 0.8 : 
                     mapping.voicePacing === 'slowest' ? 0.7 : 1.0;
    
    // Apply neurodiverse profiles
    const preferences = JSON.parse(
      localStorage.getItem('neurodiversePreferences') || '{}'
    );
    
    let profile: SpeechProfile | null = null;
    
    if (preferences.dyslexia) profile = SPEECH_PROFILES.dyslexia;
    if (preferences.adhd) profile = SPEECH_PROFILES.adhd;
    if (preferences.autism) profile = SPEECH_PROFILES.autism;
    if (preferences.elderly) profile = SPEECH_PROFILES.elderly;
    
    // Apply stress profile if needed
    if (!profile && mapping.cognitiveLoadReduction > 0.4) {
      profile = SPEECH_PROFILES.stressed;
    }
    
    if (profile) {
      utterance.rate *= profile.rate;
      utterance.pitch *= profile.pitch;
      utterance.volume = profile.volume;
    }
  }

  public static updateProfile(
    profileName: string,
    settings: Partial<SpeechProfile>
  ): void {
    if (!this.profilesLoaded) this.loadProfiles();
    
    if (SPEECH_PROFILES[profileName]) {
      SPEECH_PROFILES[profileName] = { 
        ...SPEECH_PROFILES[profileName], 
        ...settings 
      };
      
      // Save to localStorage
      localStorage.setItem(
        'neurodiverseSpeechProfiles',
        JSON.stringify(SPEECH_PROFILES)
      );
    }
  }

  public static getProfile(name: string): SpeechProfile | null {
    if (!this.profilesLoaded) this.loadProfiles();
    return SPEECH_PROFILES[name] || null;
  }
}