import { NextRequest, NextResponse } from 'next/server';
import { getPackageDetails } from '@/lib/packages';
import { emotionalToneMiddleware } from '@/middleware/emotionalTone';

export async function GET(
  request: NextRequest,
  { params }: { params: { packageId: string } }
) {
  try {
    // Apply emotional tone middleware
    const tone = emotionalToneMiddleware(request);
    
    const packageId = params.packageId;
    if (!packageId) {
      return new NextResponse('Package ID required', { status: 400 });
    }
    
    const packageData = await getPackageDetails(packageId, tone);
    
    if (!packageData) {
      return new NextResponse('Package not found', { status: 404 });
    }
    
    return NextResponse.json(packageData, {
      headers: { 
        'Cache-Control': 'public, max-age=3600, stale-while-revalidate=1800',
        'Resonance-Tone': tone
      }
    });
  } catch (error) {
    console.error('Package API error:', error);
    return new NextResponse('Internal server error', { status: 500 });
  }
}