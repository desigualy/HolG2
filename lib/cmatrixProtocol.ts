// lib/cmatrixProtocol.ts

/**
 * CUT-001 FIX:
 * `type_CmatrixActivationRequest` is a VALUE in types/cmatrix.ts.
 * We therefore import it as a VALUE and define a type wrapper here.
 */
import { type_CmatrixActivationRequest } from '@/types/cmatrix';

/**
 * Canonical type alias.
 * This stabilises the type system WITHOUT modifying the source file.
 */
export type CmatrixActivationRequest = {
  soulprint: string;
  duration: number;
  intensity: number;
  resonanceHistory: number[];
};

import handleErrorGracefully from '@/utils/emotionalTruncate';

/**
 * Activate Cmatrix Overlay
 */
export const activateCmatrixOverlay = (
  request: CmatrixActivationRequest
): void => {
  try {
    // Simulated API integration
    fetch('/api/cmatrix/activate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Soulprint': request.soulprint
      },
      body: JSON.stringify({
        duration: request.duration,
        intensity: request.intensity,
        resonanceHistory: request.resonanceHistory
      })
    });

    // Frontend visual trigger
    document.documentElement.style.setProperty(
      '--cmatrix-opacity',
      String(Math.min(0.7, request.intensity * 0.5))
    );

    document.documentElement.classList.add('cmatrix-active');
  } catch (error) {
    const message =
      error instanceof Error ? error.message : String(error);

    // CUT-001: emotionalTruncate requires EmotionalTruncateOptions with maxLength
    handleErrorGracefully(message, { maxLength: 280 });
  }
};

/**
 * Deactivate Cmatrix Overlay
 */
export const deactivateCmatrixOverlay = (): void => {
  try {
    fetch('/api/cmatrix/deactivate', {
      method: 'POST'
    });

    document.documentElement.style.removeProperty('--cmatrix-opacity');
    document.documentElement.classList.remove('cmatrix-active');
  } catch (error) {
    const message =
      error instanceof Error ? error.message : String(error);

    // CUT-001: emotionalTruncate requires EmotionalTruncateOptions with maxLength
    handleErrorGracefully(message, { maxLength: 280 });
  }
};
