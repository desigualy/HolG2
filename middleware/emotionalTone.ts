// middleware/emotionalTone.ts
import type { NextRequest } from 'next/server';

export const emotionalToneMiddleware = (request: NextRequest): string => {
  // 1. Check resonance header
  const resonanceHeader = request.headers.get('Resonance-Tone');
  if (resonanceHeader) return resonanceHeader;

  // 2. Check session cookie
  const sessionTone = request.cookies.get('resonance-tone')?.value;
  if (sessionTone) return sessionTone;

  // 3. Default to calm tone
  return 'calm';
};
