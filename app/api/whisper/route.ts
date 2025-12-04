import { NextResponse } from 'next/server';

export const runtime = 'edge';

export async function POST() {
  // Real implementation would route to Whisper / speech-to-text backend.
  return NextResponse.json({ transcript: '' });
}
