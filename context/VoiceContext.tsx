'use client';

import React,
{
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react';

type VoiceCommandHandler = () => void;

interface VoiceSettings {
  rate: number;
  pauseFrequency: number;
  pauseDuration: number;
}

interface VoiceContextType {
  // Listening / transcript state
  isListening: boolean;
  transcript: string;
  activeWords: string[];
  showHelp: boolean;
  showTranscript: boolean;
  toggleListening: () => void;
  toggleHelp: () => void;
  toggleTranscript: () => void;

  // Basic voice meta
  voiceInput: string;
  setVoiceInput: (input: string) => void;
  voiceConfidence: number;
  setVoiceConfidence: (confidence: number) => void;
  isVoiceActive: boolean;
  setIsVoiceActive: (active: boolean) => void;

  // Voice command registry
  registerVoiceCommand: (command: string, handler: VoiceCommandHandler | null) => void;
  unregisterVoiceCommand: (command: string) => void;

  // Speech profile
  settings: VoiceSettings;
  setSpeechProfile: (settings: VoiceSettings) => void;
}

const VoiceContext = createContext<VoiceContextType | undefined>(undefined);

export const VoiceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Listening / transcript
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [activeWords, setActiveWords] = useState<string[]>([]);
  const [showHelp, setShowHelp] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);

  // Voice meta
  const [voiceInput, setVoiceInput] = useState('');
  const [voiceConfidence, setVoiceConfidence] = useState(0);
  const [isVoiceActive, setIsVoiceActive] = useState(false);

  // Command registry
  const [commands, setCommands] = useState<Record<string, VoiceCommandHandler>>({});

  const registerVoiceCommand = useCallback(
    (command: string, handler: VoiceCommandHandler | null) => {
      setCommands(prev => {
        const next = { ...prev };
        if (!handler) {
          delete next[command];
        } else {
          next[command] = handler;
        }
        return next;
      });
    },
    [],
  );

  const unregisterVoiceCommand = useCallback((command: string) => {
    setCommands(prev => {
      const next = { ...prev };
      delete next[command];
      return next;
    });
  }, []);

  // Speech profile – local defaults
  const [settings, setSettings] = useState<VoiceSettings>({
    rate: 1.0,
    pauseFrequency: 1.2,
    pauseDuration: 0.8,
  });

  // If you later wire this to emotional tone, do it here.
  useEffect(() => {
    // Currently using static defaults – no external tone manager required.
  }, []);

  const setSpeechProfile = (newSettings: VoiceSettings) => {
    setSettings(newSettings);
  };

  const toggleListening = () => setIsListening(prev => !prev);
  const toggleHelp = () => setShowHelp(prev => !prev);
  const toggleTranscript = () => setShowTranscript(prev => !prev);

  const value: VoiceContextType = {
    isListening,
    transcript,
    activeWords,
    showHelp,
    showTranscript,
    toggleListening,
    toggleHelp,
    toggleTranscript,

    voiceInput,
    setVoiceInput,
    voiceConfidence,
    setVoiceConfidence,
    isVoiceActive,
    setIsVoiceActive,

    registerVoiceCommand,
    unregisterVoiceCommand,

    settings,
    setSpeechProfile,
  };

  return (
    <VoiceContext.Provider value={value}>
      {children}
    </VoiceContext.Provider>
  );
};

export const useVoiceContext = () => {
  const ctx = useContext(VoiceContext);
  if (!ctx) {
    throw new Error('useVoiceContext must be used within a VoiceProvider');
  }
  return ctx;
};

export const useVoiceSettings = () => {
  const ctx = useVoiceContext();
  return {
    settings: ctx.settings,
    setSpeechProfile: ctx.setSpeechProfile,
  };
};

export { VoiceContext };
