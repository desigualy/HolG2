// types/accessibility.ts

/**
 * Accessibility & neurodiversity types
 *
 * Shared structural types used by:
 * - CognitiveLoadReducer
 * - Theme / layout components
 * - Voice and audio helpers
 *
 * These types are deliberately broad to avoid boxing us in while still
 * being descriptive and production-safe.
 */

export type TextSizePreference = 'small' | 'normal' | 'large' | 'xl';

export type MotionPreference = 'no-preference' | 'reduced' | 'minimal';

export type ContrastPreference = 'standard' | 'high' | 'extra-high';

export type DyslexiaMode = 'off' | 'gentle' | 'strong';

export type FocusOutlineMode = 'default' | 'enhanced' | 'none';

/**
 * Core neurodiversity profile for a user/session.
 *
 * This is the structural type CognitiveLoadReducer and related components
 * should rely on.
 */
export interface NeurodiversityProfile {
  id: string;
  createdAt: string;
  updatedAt: string;

  // Visual preferences
  textSize: TextSizePreference;
  prefersDyslexiaFriendlyFont: boolean;
  prefersHighContrast: boolean;
  prefersReducedMotion: boolean;
  prefersSimplifiedLayout: boolean;

  // Audio / voice preferences
  prefersAudioSupport: boolean;
  prefersVoiceControl: boolean;

  // Focus and cognitive load
  focusOutlineMode: FocusOutlineMode;
  cognitiveLoadSensitivity: number; // 0–1 scale
  readingSpeedWpm?: number;
  preferredChunkSize?: number;

  // Content preferences
  prefersSummaries: boolean;
  prefersStepByStep: boolean;

  // Free-form notes or tags, e.g. "ADHD", "dyslexia", etc.
  tags?: string[];
  notes?: string;
}

/**
 * Concrete accessibility settings for the UI layer.
 *
 * This can be stored in localStorage and merged with runtime signals to
 * build a full NeurodiversityProfile when needed.
 */
export interface AccessibilitySettings {
  textSize: TextSizePreference;
  contrast: ContrastPreference;
  motion: MotionPreference;
  dyslexiaMode: DyslexiaMode;
  prefersDyslexiaFriendlyFont: boolean;
  prefersHighContrast: boolean;
  prefersReducedMotion: boolean;
  prefersSimplifiedLayout: boolean;
  prefersAudioSupport: boolean;
  prefersVoiceControl: boolean;
  useCalmAnimations: boolean;
  hideBusyBackgrounds: boolean;
}

/**
 * How a particular setting was derived (useful for UI explanations).
 */
export type PreferenceSource = 'user' | 'system' | 'inferred' | 'default';

export interface AccessibilitySettingMeta<TValue> {
  value: TValue;
  source: PreferenceSource;
  lastUpdated?: string;
}

/**
 * Variant used when we want to know *how* we decided on a setting,
 * not just what it currently is.
 */
export interface AccessibilitySettingsWithMeta {
  textSize: AccessibilitySettingMeta<TextSizePreference>;
  contrast: AccessibilitySettingMeta<ContrastPreference>;
  motion: AccessibilitySettingMeta<MotionPreference>;
  dyslexiaMode: AccessibilitySettingMeta<DyslexiaMode>;
  prefersDyslexiaFriendlyFont: AccessibilitySettingMeta<boolean>;
  prefersHighContrast: AccessibilitySettingMeta<boolean>;
  prefersReducedMotion: AccessibilitySettingMeta<boolean>;
  prefersSimplifiedLayout: AccessibilitySettingMeta<boolean>;
  prefersAudioSupport: AccessibilitySettingMeta<boolean>;
  prefersVoiceControl: AccessibilitySettingMeta<boolean>;
  useCalmAnimations: AccessibilitySettingMeta<boolean>;
  hideBusyBackgrounds: AccessibilitySettingMeta<boolean>;
}

/**
 * Snapshot of the current accessibility state for use in components.
 */
export interface AccessibilitySnapshot {
  profileId?: string;
  profile?: NeurodiversityProfile;
  settings: AccessibilitySettings;
  effectiveTextSize: TextSizePreference;
  effectiveContrast: ContrastPreference;
  effectiveMotion: MotionPreference;
  timestamp: string;
}
