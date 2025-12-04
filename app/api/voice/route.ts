import { NextResponse } from 'next/server';

export const runtime = 'edge';

export async function POST() {
  // Real implementation would accept audio and return a transcript.
  return NextResponse.json({ transcript: '' });
}
