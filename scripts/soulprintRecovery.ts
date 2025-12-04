#!/usr/bin/env ts-node
/**
 * Soulprint Recovery Engine
 *
 * Provides robust recovery mechanisms for soulprint data during:
 * - Session interruptions
 * - System failures
 * - Data corruption events
 *
 * Maintains emotional continuity while preserving privacy boundaries
 */

// -----------------------------------------------------------------------------
// Local minimal infrastructure (replaces @holidaygo/* virtual packages)
// -----------------------------------------------------------------------------

// DB layer – minimal connection that safely returns empty rows by default
interface QueryResult<T = any> {
  rows: T[];
}

interface Connection {
  query<T = any>(sql: string, params?: any[]): Promise<QueryResult<T>>;
  close(): Promise<void>;
}

function connect(_opts: {
  host: string;
  database: string;
  ssl?: boolean;
}): Connection {
  return {
    async query() {
      return { rows: [] };
    },
    async close() {
      return;
    },
  };
}

// Soulprint types – only what this file actually uses
export interface Soulprint {
  resonanceVector: [number, number, number];
  interactionPatterns: {
    pacePreference: string;
    decisionDepth: string;
    sensoryMode: string;
    [key: string]: any;
  };
  lastUpdated: Date;
  expiration: Date;
  // Allow extra fields without caring
  [key: string]: any;
}

export type EncryptedSoulprint = unknown;

// Minimal logger wired to console
const logger = {
  info: (...args: any[]) => console.log('[soulprint-recovery][info]', ...args),
  warn: (...args: any[]) => console.warn('[soulprint-recovery][warn]', ...args),
  error: (...args: any[]) =>
    console.error('[soulprint-recovery][error]', ...args),
  debug: (...args: any[]) => {
    if (process.env.NODE_ENV !== 'production') {
      console.debug('[soulprint-recovery][debug]', ...args);
    }
  },
};

// Alert system stub
async function sendRecoveryAlert(channel: string, payload: unknown) {
  logger.warn(`[recovery-alert:${channel}]`, payload);
}

// Crypto-service stubs
function decryptSoulprint(encrypted: EncryptedSoulprint): Soulprint {
  // Best-effort: if it's already a Soulprint, return as-is
  if (encrypted && typeof encrypted === 'object') {
    return encrypted as Soulprint;
  }
  // Fallback neutral soulprint
  return {
    resonanceVector: [0, 0, 0],
    interactionPatterns: {
      pacePreference: 'moderate',
      decisionDepth: 'balanced',
      sensoryMode: 'voice',
    },
    lastUpdated: new Date(),
    expiration: new Date(Date.now() + 1000 * 60 * 30),
  };
}

function encryptSoulprint(soulprint: Soulprint): EncryptedSoulprint {
  // In a real system this would encrypt; here we just pass it through
  return soulprint as unknown as EncryptedSoulprint;
}

// Soulprint validator stub
function validateSoulprint(_soulprint: Soulprint): {
  score: number;
  reason?: string;
} {
  // Always valid for now; wire real checks later
  return { score: 1, reason: 'valid' };
}

// Baseline soulprint generator stub
function generateBaselineSoulprint(preferences?: any): Soulprint {
  const pacePreference =
    preferences?.pacePreference || preferences?.pace || 'moderate';
  const sensoryMode = preferences?.sensoryMode || 'voice';

  return {
    resonanceVector: [0.1, 0.0, 0.1],
    interactionPatterns: {
      pacePreference,
      decisionDepth: 'balanced',
      sensoryMode,
    },
    lastUpdated: new Date(),
    expiration: new Date(Date.now() + 1000 * 60 * 30),
  };
}

// -----------------------------------------------------------------------------
// Configuration constants
// -----------------------------------------------------------------------------

const RECOVERY_ATTEMPTS = 3;
const RECOVERY_WINDOW_MS = 1000 * 60 * 5; // 5 minutes (currently not used but kept for design)
const MAX_SOULPRINT_AGE = 1000 * 60 * 30; // 30 minutes (not used directly, but mirrors query)
const VALIDATION_THRESHOLD = 0.7;

// -----------------------------------------------------------------------------
// Soulprint Recoverer
// -----------------------------------------------------------------------------

class SoulprintRecoverer {
  private db: Connection;
  private recoveryQueue: RecoveryTask[] = [];
  private isProcessing = false;
  private intervalId?: NodeJS.Timeout;

  constructor() {
    this.db = connect({
      host: process.env.DB_HOST || 'soulprint-db',
      database: 'soulprint_data',
      ssl: process.env.NODE_ENV === 'production',
    });
  }

  async start() {
    logger.info('Starting soulprint recovery system');
    this.intervalId = setInterval(() => this.processQueue(), 5000);
  }

  async stop() {
    logger.info('Stopping soulprint recovery system');
    if (this.intervalId) clearInterval(this.intervalId);
    await this.db.close();
  }

  async addRecoveryTask(sessionId: string, reason: RecoveryReason) {
    logger.info(`Adding recovery task for session: ${sessionId}`, { reason });
    this.recoveryQueue.push({
      sessionId,
      reason,
      attempts: 0,
      lastAttempt: null,
      status: 'pending',
    });
  }

  private async processQueue() {
    if (this.isProcessing || this.recoveryQueue.length === 0) return;

    this.isProcessing = true;

    try {
      // Process tasks with exponential backoff
      const now = Date.now();
      const tasksToProcess = this.recoveryQueue.filter(
        task =>
          task.status === 'pending' &&
          (!task.lastAttempt ||
            now - task.lastAttempt >
              Math.pow(2, task.attempts) * 1000 /* backoff in ms */)
      );

      for (const task of tasksToProcess) {
        await this.attemptRecovery(task);
      }

      // Cleanup completed/failed tasks
      this.recoveryQueue = this.recoveryQueue.filter(
        task => task.status !== 'completed' && task.status !== 'failed'
      );
    } catch (error: unknown) {
      logger.error('Queue processing error', error);
    } finally {
      this.isProcessing = false;
    }
  }

  private async attemptRecovery(task: RecoveryTask) {
    task.attempts++;
    task.lastAttempt = Date.now();

    try {
      logger.info(
        `Attempting recovery for session: ${task.sessionId} (attempt ${task.attempts})`
      );

      // 1. Try to recover from primary storage
      let soulprint = await this.recoverFromPrimaryStorage(task.sessionId);

      // 2. Try recovery from session logs if primary fails
      if (!soulprint) {
        soulprint = await this.recoverFromSessionLogs(task.sessionId);
      }

      // 3. Validate recovered soulprint
      if (soulprint) {
        const validation = validateSoulprint(soulprint);
        if (validation.score < VALIDATION_THRESHOLD) {
          throw new Error(`Validation failed: ${validation.reason}`);
        }

        await this.finalizeRecovery(task, soulprint);
        return;
      }

      // 4. Generate new baseline if recovery fails
      logger.warn('Soulprint recovery failed, generating baseline');
      const baseline = await this.generateBaselineSoulprint(task.sessionId);
      await this.finalizeRecovery(task, baseline);
    } catch (error: unknown) {
      logger.error(
        `Recovery attempt failed for ${task.sessionId}`,
        error
      );

      if (task.attempts >= RECOVERY_ATTEMPTS) {
        task.status = 'failed';
        await this.handleRecoveryFailure(task, error);
      } else {
        task.status = 'retrying';
      }
    }
  }

  private async recoverFromPrimaryStorage(
    sessionId: string
  ): Promise<Soulprint | null> {
    logger.debug('Trying primary storage recovery');

    try {
      const result = await this.db.query<{
        encrypted_soulprint: EncryptedSoulprint;
      }>(
        `
        SELECT encrypted_soulprint
        FROM soulprint_store
        WHERE session_id = $1
          AND created_at > NOW() - INTERVAL '30 minutes'
        ORDER BY created_at DESC
        LIMIT 1
      `,
        [sessionId]
      );

      if (result.rows.length > 0) {
        const encrypted = result.rows[0].encrypted_soulprint;
        const soulprint = decryptSoulprint(encrypted);
        logger.info('Recovered from primary storage');
        return soulprint;
      }
    } catch (error: unknown) {
      logger.warn('Primary storage recovery failed', error);
    }

    return null;
  }

  private async recoverFromSessionLogs(
    sessionId: string
  ): Promise<Soulprint | null> {
    logger.debug('Trying session logs recovery');

    try {
      const result = await this.db.query<{
        interaction_log: any;
      }>(
        `
        SELECT interaction_log
        FROM session_logs
        WHERE session_id = $1
          AND timestamp > NOW() - INTERVAL '5 minutes'
        ORDER BY timestamp DESC
      `,
        [sessionId]
      );

      if (result.rows.length === 0) return null;

      const interactions = result.rows.map(row => row.interaction_log);
      const reconstructed = this.reconstructSoulprint(interactions);

      if (reconstructed) {
        logger.info('Recovered from session logs');
        return reconstructed;
      }
    } catch (error: unknown) {
      logger.warn('Session log recovery failed', error);
    }

    return null;
  }

  private reconstructSoulprint(interactions: any[]): Soulprint | null {
    if (interactions.length < 3) return null;

    const valenceSamples: number[] = [];
    const arousalSamples: number[] = [];
    const stabilitySamples: number[] = [];

    interactions.slice(-5).forEach(interaction => {
      if (interaction?.emotionalTone) {
        const tone = interaction.emotionalTone;
        valenceSamples.push(
          typeof tone.valence === 'number' ? tone.valence : 0
        );
        arousalSamples.push(
          typeof tone.arousal === 'number' ? tone.arousal : 0
        );
        stabilitySamples.push(
          typeof tone.stability === 'number' ? tone.stability : 0
        );
      }
    });

    if (valenceSamples.length === 0) return null;

    const average = (arr: number[]) =>
      arr.reduce((a, b) => a + b, 0) / arr.length;

    return {
      resonanceVector: [
        average(valenceSamples),
        average(arousalSamples),
        average(stabilitySamples),
      ],
      interactionPatterns: {
        pacePreference: interactions.length > 10 ? 'moderate' : 'slow',
        decisionDepth: 'balanced',
        sensoryMode: 'voice',
      },
      lastUpdated: new Date(),
      expiration: new Date(Date.now() + 1000 * 60 * 30), // 30 minutes
    };
  }

  private async generateBaselineSoulprint(
    sessionId: string
  ): Promise<Soulprint> {
    logger.info('Generating baseline soulprint');

    let preferencesRow: any | undefined;

    try {
      const preferences = await this.db.query<{
        accessibility_prefs?: any;
      }>(
        `
        SELECT accessibility_prefs
        FROM user_preferences
        WHERE session_id = $1
      `,
        [sessionId]
      );

      preferencesRow = preferences.rows[0];
    } catch (error: unknown) {
      logger.warn('Failed to load user preferences for baseline', error);
    }

    return generateBaselineSoulprint(
      preferencesRow?.accessibility_prefs ?? undefined
    );
  }

  private async finalizeRecovery(task: RecoveryTask, soulprint: Soulprint) {
    logger.info(`Recovery successful for session: ${task.sessionId}`);

    const encrypted = encryptSoulprint(soulprint);

    await this.db.query(
      `
      INSERT INTO soulprint_recovery (session_id, encrypted_soulprint, recovery_type)
      VALUES ($1, $2, $3)
    `,
      [task.sessionId, encrypted, task.reason]
    );

    await this.notifySessionRecovery(task.sessionId, soulprint);

    task.status = 'completed';

    await this.notifyUser(task.sessionId, task.reason);
  }

  private async notifySessionRecovery(
    sessionId: string,
    _soulprint: Soulprint
  ) {
    // Implementation would use internal messaging system
    logger.debug(`Notifying session ${sessionId} of recovery`);
    // e.g. sessionService.restoreSoulprint(sessionId, soulprint)
  }

  private async notifyUser(sessionId: string, reason: RecoveryReason) {
    logger.debug(`Notifying user for session ${sessionId}`);

    let message = "I've restored your session right where you left off.";

    if (reason === 'corruption') {
      message = "I've refreshed your session to keep things running smoothly.";
    } else if (reason === 'crash') {
      message = "Welcome back! I've restored your session after that hiccup.";
    } else if (reason === 'network') {
      message = "We lost connection for a moment, but your session is back.";
    } else if (reason === 'fresh-start') {
      message =
        "I couldn't safely restore your last session, so we've started fresh.";
    }

    // Real implementation: send via Ch@ or notification system
    logger.info(`User notification (${sessionId}): ${message}`);
  }

  private async handleRecoveryFailure(
    task: RecoveryTask,
    error: unknown
  ): Promise<void> {
    const message =
      error instanceof Error ? error.message : String(error ?? 'unknown');

    logger.error(
      `Recovery failed after ${task.attempts} attempts for ${task.sessionId}`,
      error
    );

    await this.db.query(
      `
      INSERT INTO recovery_failures (session_id, reason, error)
      VALUES ($1, $2, $3)
    `,
      [task.sessionId, task.reason, message]
    );

    await sendRecoveryAlert('soulprint-recovery-failed', {
      sessionId: task.sessionId,
      reason: task.reason,
      attempts: task.attempts,
      error: message,
    });

    // Notify user of fresh start (special reason)
    await this.notifyUser(task.sessionId, 'fresh-start');
  }
}

// -----------------------------------------------------------------------------
// Type definitions
// -----------------------------------------------------------------------------

type RecoveryReason =
  | 'crash'
  | 'corruption'
  | 'network'
  | 'manual'
  | 'fresh-start';
type RecoveryStatus = 'pending' | 'retrying' | 'completed' | 'failed';

interface RecoveryTask {
  sessionId: string;
  reason: RecoveryReason;
  attempts: number;
  lastAttempt: number | null;
  status: RecoveryStatus;
}

// -----------------------------------------------------------------------------
// Main execution
// -----------------------------------------------------------------------------

if (require.main === module) {
  const recoverer = new SoulprintRecoverer();

  recoverer.start().catch(err => {
    logger.error('Failed to start recoverer', err);
    process.exit(1);
  });

  // Handle graceful shutdown
  process.on('SIGINT', async () => {
    await recoverer.stop();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    await recoverer.stop();
    process.exit(0);
  });
}

export default SoulprintRecoverer;
export {};
