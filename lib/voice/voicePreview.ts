// lib/voice/voicePreview.ts
export async function playVoicePreview(agentId: string, voiceProfile: string): Promise<HTMLAudioElement> {
  return new Promise((resolve, reject) => {
    // In a real implementation, this would fetch from your voice API
    // For demo purposes, we'll use static samples based on voice profile
    
    // Map voice profiles to sample URLs
    const voiceSamples: Record<string, string> = {
      'ch@': '/sounds/voice-previews/chat-preview.mp3',
      'ms-trav-elle': '/sounds/voice-previews/mstravelle-preview.mp3',
      'oracle': '/sounds/voice-previews/oracle-preview.mp3',
      'troll': '/sounds/voice-previews/troll-preview.mp3',
      'carta': '/sounds/voice-previews/carta-preview.mp3',
      'cart-elle': '/sounds/voice-previews/cartelle-preview.mp3',
      'captain-fail-safe': '/sounds/voice-previews/captainfailsafe-preview.mp3',
      'dogsbod-i': '/sounds/voice-previews/dogsbodi-preview.mp3',
      'he@l': '/sounds/voice-previews/heal-preview.mp3',
      'miss-triv': '/sounds/voice-previews/misstriv-preview.mp3',
    };

    const sampleUrl = voiceSamples[voiceProfile] || '/sounds/voice-previews/default-preview.mp3';
    
    const audio = new Audio(sampleUrl);
    audio.preload = 'auto';
    
    audio.oncanplaythrough = () => {
      audio.play().then(() => resolve(audio)).catch(reject);
    };
    
    audio.onerror = reject;
  });
}