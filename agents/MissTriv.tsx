// agents/MissTriv.tsx
'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { logger } from '@/lib/utils/logger';

interface Props {
  /**
   * Logical checkpoint identifier, e.g. "booking:start", "carta:map:init"
   */
  checkpoint: string;
  /**
   * Optional callback fired once the checkpoint has been successfully
   * recorded and validated.
   */
  onValidated?: () => void;
}

type Status = 'validating' | 'ok' | 'fail';

/**
 * MissTriv
 *
 * Lightweight client-side agent that confirms key UX / safety checkpoints
 * have been reached and logs them to Supabase for observability.
 *
 * In production this writes to the `triv_checkpoints` table. If that table
 * does not yet exist, you can create it with a minimal schema such as:
 *
 *   - id: uuid (PK, default uuid_generate_v4())
 *   - checkpoint: text
 *   - validated_at: timestamptz
 *   - user_agent: text
 *   - path: text
 *   - meta: jsonb
 */
export default function MissTriv({ checkpoint, onValidated }: Props) {
  const [status, setStatus] = useState<Status>('validating');

  useEffect(() => {
    let cancelled = false;

    const validateCheckpoint = async () => {
      setStatus('validating');

      try {
        const userAgent =
          typeof window !== 'undefined' ? window.navigator.userAgent : 'server';
        const path =
          typeof window !== 'undefined' ? window.location.pathname : 'unknown';

        const { error } = await supabase.from('triv_checkpoints').insert({
          checkpoint,
          validated_at: new Date().toISOString(),
          user_agent: userAgent,
          path,
        });

        if (cancelled) return;

        if (error) {
          logger.warn('[MissTriv] checkpoint validation failed', {
            checkpoint,
            error,
          });
          setStatus('fail');
          return;
        }

        logger.info('[MissTriv] checkpoint validated', { checkpoint, path });
        setStatus('ok');

        if (onValidated) {
          try {
            onValidated();
          } catch (callbackError) {
            logger.warn('[MissTriv] onValidated callback threw', {
              checkpoint,
              callbackError,
            });
          }
        }
      } catch (err) {
        if (cancelled) return;

        logger.error('[MissTriv] unexpected error during validation', {
          checkpoint,
          error: err,
        });
        setStatus('fail');
      }
    };

    if (checkpoint && checkpoint.trim().length > 0) {
      void validateCheckpoint();
    } else {
      // If no checkpoint is provided, treat as a soft failure but do not spam logs.
      setStatus('fail');
    }

    return () => {
      cancelled = true;
    };
  }, [checkpoint, onValidated]);

  // Very small, non-intrusive status chip in the bottom-left.
  // This can be hidden entirely in production if desired by gating on NODE_ENV.
  if (process.env.NODE_ENV === 'production' && status === 'ok') {
    // In production, when all is well, we can choose to hide the banner
    // to reduce visual noise. If you'd rather always show, remove this block.
    return null;
  }

  return (
    <div
      className={`fixed bottom-4 left-4 p-3 rounded shadow-lg text-sm font-mono transition-all duration-300
      ${status === 'ok' ? 'bg-emerald-700 text-white' : 'bg-red-900 text-red-200'}`}
      role="status"
      aria-live="polite"
    >
      Miss Triv:{' '}
      {status === 'validating'
        ? 'Checking this checkpoint...'
        : status === 'ok'
          ? 'Confirmed and logged.'
          : 'Checkpoint failed or could not be logged.'}
    </div>
  );
}
