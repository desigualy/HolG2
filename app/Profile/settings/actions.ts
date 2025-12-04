// app/Profile/settings/actions.ts
'use server';

import { revalidatePath } from 'next/cache';

import { updateUserSettings } from '@/services/userService';
import * as utils from '@/lib/utils';
import * as emotionalService from '@/services/emotional/emotionalStateService';
import * as auth from '@/lib/auth';

type UpdateSettingsState = {
  success: boolean;
  message: string;
};

// -----------------------------------------------------------------------------
// Safe helpers for missing/unstable exports
// -----------------------------------------------------------------------------

function handleErrorSafe(error: unknown): string {
  const mod = utils as any;

  if (typeof mod.handleError === 'function') {
    try {
      return String(mod.handleError(error));
    } catch {
      // fall through to generic
    }
  }

  if (error instanceof Error) return error.message;
  try {
    return JSON.stringify(error);
  } catch {
    return 'Unknown error';
  }
}

async function getUserSessionSafe(): Promise<{ user?: { id: string } } | null> {
  const mod = auth as any;

  if (typeof mod.getUserSession === 'function') {
    return mod.getUserSession();
  }
  if (typeof mod.getCurrentUser === 'function') {
    const user = await mod.getCurrentUser();
    return user ? { user } : null;
  }
  if (typeof mod.getServerSession === 'function') {
    return mod.getServerSession();
  }

  return null;
}

async function logEmotionalImpactSafe(
  userId: string,
  event: string,
  impact: number
): Promise<void> {
  const mod = emotionalService as any;

  const fn =
    mod.logEmotionalImpact ??
    mod.logImpact ??
    mod.logEmotionalEvent ??
    mod.trackEmotionalImpact;

  if (typeof fn === 'function') {
    try {
      await fn(userId, event, impact);
    } catch (err) {
      console.error('logEmotionalImpactSafe failed', err);
    }
  }
}

// -----------------------------------------------------------------------------
// Action
// -----------------------------------------------------------------------------

export async function updateSettings(
  prevState: any,
  formData: FormData
): Promise<UpdateSettingsState> {
  try {
    const session = await getUserSessionSafe();
    const userIdFromSession = session?.user?.id;

    const userId = (formData.get('userId') as string) || userIdFromSession;
    if (!userId) throw new Error('Unauthorized');

    const rawData = Object.fromEntries(formData.entries());

    const settings: Record<string, any> = {};

    for (const [key, value] of Object.entries(rawData)) {
      if (key === 'userId') continue;

      // Toggle fields (checkboxes)
      if (key.endsWith('Toggle')) {
        settings[key.replace('Toggle', '')] = value === 'on';
      }
      // Number fields
      else if (
        ['voiceSensitivity', 'voiceSpeed', 'cognitiveLoadReduction'].includes(key)
      ) {
        settings[key] = Number(value);
      }
      // Everything else as-is
      else {
        settings[key] = value;
      }
    }

    await updateUserSettings(userId, settings);

    // Log positive emotional impact of successful settings update
    await logEmotionalImpactSafe(userId, 'settings-update', 1);

    // Revalidate settings page
    revalidatePath('/Profile/settings');

    return {
      success: true,
      message: 'Settings updated successfully!',
    };
  } catch (error) {
    const message = handleErrorSafe(error);
    return {
      success: false,
      message: 'Failed to update settings: ' + message,
    };
  }
}
