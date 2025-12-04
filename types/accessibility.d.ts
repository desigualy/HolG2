// types/accessibility.d.ts
export interface DyslexiaStylesConfig {
  fontFamily: string;
  fontSize: string;
  fontWeight: string;
  lineHeight: string;
  letterSpacing: string;
  wordSpacing: string;
  color: string;
  backgroundColor: string;
  textAlign: 'left' | 'right' | 'center' | 'justify';
  maxWidth: string;
  paragraphSpacing: string;
  linkUnderline: 'always' | 'hover' | 'never';
  linkColor: string;
  contrastRatio: number;
}

export interface EmotionalState {
  resonance: number; // 0-1 scale
  cognitiveLoad: number; // 0-1 scale
}

export interface FontFaceConfig {
  fontFamily: string;
  fontStyle: 'normal' | 'italic' | 'oblique';
  fontWeight: string;
  src: string;
}

// types/accessibility.d.ts
export interface VoiceProcessingConfig {
  recognitionLang: string;
  minConfidence: number; // 0-1
  maxAlternatives: number;
  continuous: boolean;
  interimResults: boolean;
  timeout: number; // ms
  feedbackSounds: boolean;
  verbalFeedback: boolean;
  resonanceThresholds: {
    minForActivation: number; // 0-1
    minForProcessing: number; // 0-1
  };
  cognitiveLoadFactors: {
    speedFactor: number;
    timeoutFactor: number;
  };
}

export interface EmotionalState {
  resonance: number; // 0-1 scale
  cognitiveLoad: number; // 0-1 scale
}

export interface VoiceCommand {
  pattern: string;
  description: string;
  action?: (match: RegExpMatchArray, emotionalState: EmotionalState) => void;
  priority?: number; // Higher = more important
}

// Extend global interfaces for Web Speech API
declare global {
  interface Window {
    webkitSpeechRecognition: any;
  }

  interface SpeechRecognitionEvent extends Event {
    resultIndex: number;
    results: SpeechRecognitionResultList;
  }
  
  interface SpeechRecognitionResultList {
    length: number;
    item(index: number): SpeechRecognitionResult;
    [index: number]: SpeechRecognitionResult;
  }
  
  interface SpeechRecognitionResult {
    isFinal: boolean;
    length: number;
    item(index: number): SpeechRecognitionAlternative;
    [index: number]: SpeechRecognitionAlternative;
  }
  
  interface SpeechRecognitionAlternative {
    transcript: string;
    confidence: number;
  }
}