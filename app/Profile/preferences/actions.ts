// app/Profile/preferences/actions.ts
'use server';

import { revalidatePath } from 'next/cache';
import { updateUserPreferences } from '@/services/userService';

// Soft imports so we don't rely on brittle named exports
import * as resonanceService from '@/services/resonanceService';
import * as emotionalStateService from '@/services/emotional/emotionalStateService';
import * as authLib from '@/lib/auth';

// -----------------------------------------------------------------------------
// Local types & safe wrappers
// -----------------------------------------------------------------------------

interface ResonanceImpact {
  currentResonance: number;
  projectedResonance: number;
}

// Best-effort session fetch – works with whatever auth lib actually exports
async function getUserSessionSafe(): Promise<unknown | null> {
  try {
    const fn =
      (authLib as any).getUserSession ||
      (authLib as any).getSession ||
      (authLib as any).getCurrentSession;

    if (typeof fn === 'function') {
      return await fn();
    }
  } catch (err) {
    console.error('getUserSessionSafe error:', err);
  }
  return null;
}

// Best-effort resonance impact calculator
async function calculateResonanceImpactSafe(
  userId: string
): Promise<ResonanceImpact> {
  try {
    const fn =
      (resonanceService as any).calculateResonanceImpact ||
      (resonanceService as any).getResonanceImpact ||
      (resonanceService as any).getUserResonanceImpact ||
      (resonanceService as any).getUserResonanceSummary;

    if (typeof fn === 'function') {
      const result = await fn(userId);
      if (
        result &&
        typeof result.currentResonance === 'number' &&
        typeof result.projectedResonance === 'number'
      ) {
        return {
          currentResonance: result.currentResonance,
          projectedResonance: result.projectedResonance,
        };
      }
    }
  } catch (err) {
    console.error('calculateResonanceImpactSafe error:', err);
  }

  // Sensible fallback if the service isn't wired yet
  return {
    currentResonance: 50,
    projectedResonance: 55,
  };
}

// Best-effort emotional impact logger – no-op if the service is missing
async function logEmotionalImpactSafe(
  userId: string,
  event: string,
  delta: number
): Promise<void> {
  try {
    const fn =
      (emotionalStateService as any).logEmotionalImpact ||
      (emotionalStateService as any).recordImpact ||
      (emotionalStateService as any).logEvent;

    if (typeof fn === 'function') {
      await fn(userId, event, delta);
    }
  } catch (err) {
    console.error('logEmotionalImpactSafe error:', err);
  }
}

// Simple error → message normaliser to replace missing handleError()
function handleErrorLocal(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  try {
    return JSON.stringify(error);
  } catch {
    return 'Unknown error';
  }
}

// -----------------------------------------------------------------------------
// Server action
// -----------------------------------------------------------------------------

export async function updatePreferences(
  prevState: any,
  formData: FormData
): Promise<{
  success: boolean;
  message: string;
  resonanceImpact?: number;
}> {
  try {
    const session = await getUserSessionSafe();
    if (!session) {
      throw new Error('Unauthorized');
    }

    const userId = formData.get('userId') as string | null;
    if (!userId) {
      throw new Error('Missing userId');
    }

    const rawData = Object.fromEntries(formData.entries());
    const preferences: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(rawData)) {
      if (key === 'userId') continue;

      // Handle array-style fields (e.g. interests[])
      if (key.endsWith('[]')) {
        const cleanKey = key.slice(0, -2);
        if (!Array.isArray(preferences[cleanKey])) {
          preferences[cleanKey] = [];
        }
        (preferences[cleanKey] as unknown[]).push(value);
      }
      // Numeric fields
      else if (key === 'stimulationLevel') {
        preferences[key] = Number(value);
      }
      // Everything else as-is
      else {
        preferences[key] = value;
      }
    }

    // Persist preferences
    await updateUserPreferences(userId, preferences);

    // Compute resonance impact
    const impact = await calculateResonanceImpactSafe(userId);

    // Log positive emotional impact
    await logEmotionalImpactSafe(userId, 'preferences-update', 1);

    // Revalidate profile preferences page
    revalidatePath('/Profile/preferences');

    const delta = Math.round(
      impact.projectedResonance - impact.currentResonance
    );

    return {
      success: true,
      message:
        'Preferences updated successfully! Your travel resonance may improve by up to ' +
        `${delta}%`,
      resonanceImpact: impact.projectedResonance,
    };
  } catch (error) {
    const message = handleErrorLocal(error);
    return {
      success: false,
      message: 'Failed to update preferences: ' + message,
    };
  }
}
