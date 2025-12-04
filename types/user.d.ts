// types/user.d.ts

/**
 * Neurodiverse User Architecture - Core of Human Protection System
 * Hardened with emotional safeguards and cognitive load management
 */

import { Soulprint, EmotionalState, CognitiveLoadLevel } from './soulprint';
import { ResonanceMetrics } from './resonance';

// User state machine
export type UserState = 
  | "UNREGISTERED"
  | "ONBOARDING"
  | "IDLE"
  | "ACTIVE_VOICE"
  | "ACTIVE_TEXT"
  | "OVERLOAD_RECOVERY"
  | "DEEPDIVE_JOURNEY"
  | "SLEEP_MODE";

// Voice modality configuration
export type VoiceConfig = {
  active: boolean;
  wakeWord: string | null;
  responseSpeed: "calm" | "balanced" | "responsive";
  pitchPreference: number; // 0.0 (low) - 1.0 (high)
  fallbackToText: boolean;
};

// Text accessibility profile
export type TextAccessibility = {
  font: "dyslexic" | "rounded" | "standard";
  fontSize: number; // 0.8 - 2.0 rem
  lineHeight: number; // 1.2 - 2.5
  contrast: "soft" | "medium" | "high";
  paragraphWidth: "narrow" | "medium" | "wide";
  motionReduction: boolean;
};

// Cognitive safeguard settings
export type CognitiveSafeguards = {
  maxOptions: number; // 3-7 choices
  sessionTimeout: number; // minutes
  overloadThreshold: number; // 0-1 scale
  interruptionPolicy: "gentle" | "urgent" | "never";
  confirmationDepth: "minimal" | "balanced" | "thorough";
};

// Journey preferences
export type JourneyProfile = {
  travelPace: "slow" | "moderate" | "exploratory";
  sensoryProfile: "low" | "medium" | "high";
  noveltySeeking: number; // 0-1 scale
  socialPreference: "solo" | "small" | "community";
  planningStyle: "structured" | "flexible" | "spontaneous";
};

// Core user type
export interface NeuroUser {
  /** Quantum-secured user ID */
  id: `usr_${string}`;
  
  /** Current interaction state */
  state: UserState;
  
  /** Last activity timestamp */
  lastActive: Date;
  
  /** Session continuity token */
  continuityToken: string;
  
  /** Emotional resonance profile */
  soulprint: Soulprint;
  
  /** Current resonance metrics */
  resonanceMetrics: ResonanceMetrics;
  
  /** Voice interaction config */
  voiceConfig: VoiceConfig;
  
  /** Text accessibility settings */
  textAccessibility: TextAccessibility;
  
  /** Cognitive safeguards */
  cognitiveSafeguards: CognitiveSafeguards;
  
  /** Travel journey preferences */
  journeyProfile: JourneyProfile;
  
  /** Agent interaction history */
  agentInteractions: {
    ChAt: number; // interaction count
    MsTravElle: number;
    MissTriv: number;
    lastAgent: "ChAt" | "MsTravElle" | "Oracle" | "MissTriv";
  };
  
  /** Protection system status */
  protectionStatus: {
    overloadShield: boolean;
    emotionalContainment: boolean;
    voiceFirstEnforced: boolean;
    lastIntervention: {
      agent: "He@l" | "Oracle" | "CaptainFailSafe";
      timestamp: Date;
      reason: string;
    } | null;
  };
  
  /** Recovery pathway */
  recoveryPathway: {
    currentStep: number;
    steps: RecoveryStep[];
  } | null;
}

// Recovery step for overload states
export interface RecoveryStep {
  sequence: number;
  agent: "MissTriv" | "ChAt" | "He@l";
  action: "breathing_exercise" | "simplify_interface" | "reduce_choices" | "sensory_adjustment";
  duration: number; // seconds
  completed: boolean;
}

// Emotional state transition
export interface StateTransition {
  from: UserState;
  to: UserState;
  trigger: 
    | "voice_activation" 
    | "text_activation"
    | "overload_detected"
    | "recovery_complete"
    | "journey_start"
    | "inactivity_timeout";
  timestamp: Date;
  emotionalState: EmotionalState;
  cognitiveLoad: CognitiveLoadLevel;
}

// User event tracking
export interface UserEvent {
  type: 
    | "STATE_CHANGE"
    | "VOICE_TOGGLE"
    | "ACCESSIBILITY_ADJUST"
    | "SAFEGUARD_TRIGGER"
    | "AGENT_INTERACTION"
    | "OVERLOAD_INTERVENTION";
  agent: "system" | keyof NeuroUser['agentInteractions'];
  details: Record<string, unknown>;
  timestamp: Date;
  emotionalVector: [number, number, number];
}

// Guardian-protected user type
export type GuardedNeuroUser = NeuroUser & {
  _integrityHash: string;
  _signature: `SIGNED_${string}`;
  _protectionStatus: "VALID" | "TAMPERED" | "RECOVERING";
};

// Validation functions
export function isValidUserState(state: string): state is UserState {
  return [
    "UNREGISTERED", "ONBOARDING", "IDLE", "ACTIVE_VOICE", 
    "ACTIVE_TEXT", "OVERLOAD_RECOVERY", "DEEPDIVE_JOURNEY", "SLEEP_MODE"
  ].includes(state);
}

export function isCognitiveLoadValid(load: number): load is CognitiveLoadLevel {
  return load >= 0 && load <= 1;
}

export interface UserSettings {
  id: string;
  name: string;
  email: string;
  phone?: string;
  timezone: string;
  dyslexiaFont: boolean;
  colorContrast: boolean;
  reducedMotion: boolean;
  cognitiveLoadReduction: number;
  voiceSensitivity: number;
  voiceGender: string;
  voiceSpeed: number;
  emailNotifications: boolean;
  pushNotifications: boolean;
  smsAlerts: boolean;
  notificationSchedule: string;
}

export interface SettingField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'select' | 'toggle' | 'slider';
  defaultValue: any;
  options?: string[];
  min?: number;
  max?: number;
  labels?: string[];
}

// types/user.d.ts
export interface OnboardingStage {
  id: string;
  threshold: number; // Min resonance required
  minDuration: number; // Min time in ms
}

export interface OnboardingData {
  travelPreferences?: string[];
  notificationSettings?: {
    email?: boolean;
    push?: boolean;
    sms?: boolean;
  };
  accessibilitySettings?: {
    dyslexiaFriendly?: boolean;
    reducedMotion?: boolean;
    highContrast?: boolean;
  };
  travelStyle?: 'relaxed' | 'adventurous' | 'balanced';
}

export interface OnboardingState {
  soulprint: string;
  currentStage: number;
  data: OnboardingData;
  isActive: boolean;
  completedAt?: string;
}