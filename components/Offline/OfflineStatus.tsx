// components/Offline/OfflineStatus.tsx

import { getLastSyncTime } from '@/lib/offline/syncUtils';
import { neurodiverseDate } from '@/utils/neurodiverseTime';

export interface OfflineStatusProps {
  resonance: number;
}

/**
 * Server-safe status panel for Offline Sanctuary
 * - async (uses server-side sync time)
 * - no hooks, no browser APIs
 */
export default async function OfflineStatus({ resonance }: OfflineStatusProps) {
  let lastSync: Date | null = null;

  try {
    lastSync = await getLastSyncTime();
  } catch (err) {
    // If sync lookup fails, we fall back gracefully
    lastSync = null;
  }

  // Use neurodiverseDate for human-friendly date label
  const lastSyncLabel = lastSync ? neurodiverseDate(lastSync) : 'Unknown';

  return (
    <section
      className="offline-status rounded-xl bg-white/5 p-4 md:p-5 border border-white/10"
      aria-label="Offline status"
    >
      <div className="status-header flex items-center gap-3 mb-3">
        <div className="status-icon text-xl" aria-hidden="true">
          📴
        </div>
        <div>
          <h3 className="status-title text-lg font-semibold">Offline Sanctuary</h3>
          <p className="text-xs text-white/60">
            Your journey is protected while the network is quiet.
          </p>
        </div>
      </div>

      <dl className="status-details space-y-2 text-sm">
        <div className="status-item flex justify-between">
          <dt className="status-label text-white/60">Connection Path</dt>
          <dd className="status-value font-medium">Quiet</dd>
        </div>

        <div className="status-item flex justify-between">
          <dt className="status-label text-white/60">Last resonance sync</dt>
          <dd className="status-value font-medium">{lastSyncLabel}</dd>
        </div>

        <div className="status-item flex justify-between">
          <dt className="status-label text-white/60">Sanctuary energy</dt>
          <dd className="status-value font-medium">Full protection</dd>
        </div>
      </dl>

      <div className="status-message mt-4 text-sm text-white/80">
        <p>Your journey data is safe. We’ll reconnect when paths clear.</p>
      </div>
    </section>
  );
}
