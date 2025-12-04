// services/userService.ts

// Local structural types – decoupled from '@/types/user'

export interface UserPreferences {
  comfortLevel: string;
  pace: string;
  sensoryPreferences: string[];
  interests: string[];
  accessibilityRequirements: string[];
  socialInteraction?: string;
  learningStyle?: string;
  stimulationLevel?: number;
  groupSizePreference?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  joinDate: string;
  travelerType: string;
  accessibilityNeeds: string[];
  preferences: UserPreferences;
  resonanceScore: number;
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

// --- Profile ---

export async function fetchUserProfile(userId: string): Promise<UserProfile> {
  // Real implementation would fetch from database
  return {
    id: userId,
    name: 'Alex Morgan',
    email: 'alex@example.com',
    joinDate: '2023-02-15T10:00:00Z',
    travelerType: 'Cultural Explorer',
    accessibilityNeeds: ['Reduced stimuli', 'Quiet spaces'],
    preferences: {
      comfortLevel: 'Enhanced Comfort',
      pace: 'Leisurely',
      sensoryPreferences: ['Low noise', 'Soft lighting', 'Uncrowded'],
      interests: ['History', 'Local cuisine', 'Nature', 'Art'],
      accessibilityRequirements: ['Step-free access', 'Quiet rooms'],
    },
    resonanceScore: 78,
  };
}

// --- Preferences ---

export async function fetchUserPreferences(
  userId: string
): Promise<UserPreferences> {
  // Real implementation would fetch from database
  return {
    comfortLevel: 'Comfortable',
    pace: 'Balanced',
    sensoryPreferences: ['Low noise', 'Uncrowded'],
    interests: ['Nature', 'Local cuisine', 'History'],
    accessibilityRequirements: ['Step-free access'],
    socialInteraction: 'Moderate',
    learningStyle: 'Visual',
    stimulationLevel: 3,
    groupSizePreference: 'Small (2-4)',
  };
}

export async function updateUserPreferences(
  userId: string,
  preferences: Partial<UserPreferences>
): Promise<{ success: boolean }> {
  // Real implementation would:
  // 1. Validate preferences
  // 2. Update database
  // 3. Trigger resonance recalculation
  return { success: true };
}

// --- Settings ---

export async function fetchUserSettings(
  userId: string
): Promise<UserSettings> {
  // Real implementation would fetch from database
  return {
    id: userId,
    name: 'Alex Morgan',
    email: 'alex@example.com',
    phone: '+1 (555) 123-4567',
    timezone: 'Auto Detect',
    dyslexiaFont: true,
    colorContrast: false,
    reducedMotion: true,
    cognitiveLoadReduction: 2,
    voiceSensitivity: 3,
    voiceGender: 'Neutral',
    voiceSpeed: 3,
    emailNotifications: true,
    pushNotifications: true,
    smsAlerts: false,
    notificationSchedule: 'Daytime Only (9am-6pm)',
  };
}

export async function fetchUserSettingsPreview(
  userId: string
): Promise<UserSettings> {
  // This might be a lighter version for preview
  return fetchUserSettings(userId);
}

export async function updateUserSettings(
  userId: string,
  settings: Partial<UserSettings>
): Promise<{ success: boolean }> {
  // Real implementation would:
  // 1. Validate settings
  // 2. Update database
  // 3. Trigger any necessary side effects (e.g., font change)
  return { success: true };
}
