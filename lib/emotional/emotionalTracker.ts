// lib/emotional/emotionalTracker.ts

export async function logEmotionalImpact(
  userId: string,
  event: string,
  intensity: number
): Promise<void> {
  try {
    // In a real system this would push to Supabase or internal emotional logs.
    console.info(
      `[EmotionalImpact] user=${userId} event=${event} intensity=${intensity}`
    );

    // No return data required – async “fire and forget”
  } catch (err) {
    console.warn('Failed to log emotional impact:', err);
  }
}
