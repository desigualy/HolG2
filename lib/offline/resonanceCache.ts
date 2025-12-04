// lib/offline/resonanceCache.ts
export async function getCachedResonance(): Promise<number | null> {
  if (typeof window === 'undefined') return null;
  
  try {
    const cachedResonance = localStorage.getItem('cachedResonance');
    if (cachedResonance) {
      return parseFloat(cachedResonance);
    }
    return null;
  } catch (error) {
    return null;
  }
}

// lib/offline/syncUtils.ts
export async function getLastSyncTime(): Promise<Date | null> {
  if (typeof window === 'undefined') return null;
  
  try {
    const lastSync = localStorage.getItem('lastSyncTime');
    return lastSync ? new Date(lastSync) : null;
  } catch (error) {
    return null;
  }
}

// lib/offline/offlineService.ts
import { Itinerary } from '@/types/itinerary';

export async function fetchCachedItineraries(): Promise<Itinerary[]> {
  if (typeof window === 'undefined') return [];
  
  try {
    const cachedData = localStorage.getItem('cachedItineraries');
    if (cachedData) {
      return JSON.parse(cachedData);
    }
    return [];
  } catch (error) {
    console.error('Failed to load cached itineraries', error);
    return [];
  }
}

// lib/audio/resonanceAudio.ts
export function playResonanceSound(resonance: number): void {
  try {
    // Simplified offline-compatible implementation
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.type = 'sine';
    oscillator.frequency.value = 300 + (resonance * 200);
    gainNode.gain.value = 0.2;
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.start();
    setTimeout(() => oscillator.stop(), 300);
  } catch (error) {
    console.warn('Audio not available offline', error);
  }
}