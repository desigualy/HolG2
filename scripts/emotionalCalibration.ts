#!/usr/bin/env ts-node
/**
 * Emotional Calibration System
 *
 * Periodically calibrates emotional resonance models based on:
 * - Recent user interactions
 * - Oracle resonance feedback
 * - Neurodiverse user testing data
 *
 * Maintains emotional accuracy across the HolidayGo2 platform
 */

// -----------------------------------------------------------------------------
// Local minimal types & helpers (replace @holidaygo/* virtual packages)
// -----------------------------------------------------------------------------

// DB layer – minimal in-process "connection" that returns no rows.
// Safe default: calibration runs, but no changes are applied until a real DB is wired.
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
      // No real DB yet → return empty result set
      return { rows: [] };
    },
    async close() {
      // Nothing to close for now
      return;
    },
  };
}

// Emotional types that this script actually needs
export interface ResonanceProfile {
  valence: number;
  arousal: number;
  stability: number;
  // Extend later if your core emotional type evolves
}

export type EmotionalSignature = unknown; // not used here, placeholder alias

// Minimal logger wired to console, following the expected interface
const logger = {
  info: (...args: any[]) => console.log('[emotional-calibration][info]', ...args),
  warn: (...args: any[]) => console.warn('[emotional-calibration][warn]', ...args),
  error: (...args: any[]) => console.error('[emotional-calibration][error]', ...args),
  debug: (...args: any[]) => {
    if (process.env.NODE_ENV !== 'production') {
      console.debug('[emotional-calibration][debug]', ...args);
    }
  },
};

// Alert system – currently just logs, but can be wired to email/Slack later
async function sendCalibrationAlert(channel: string, payload: unknown): Promise<void> {
  logger.warn(`[calibration-alert:${channel}]`, payload);
}

// Oracle-core update hook – currently logs, can be wired to real model update later
async function updateResonanceModel(opts: {
  valenceAdjustment: number;
  arousalAdjustment: number;
  stabilityAdjustment: number;
}): Promise<void> {
  logger.info('Applying resonance model adjustments', opts);
  // Hook your real model-update pipeline in here when ready
}

// math-utils placeholder – currently unused in this file
// If you later need real statistics, add them here or import from a real module.
// const statisticalAnalysis = (..._args: any[]) => { /* no-op for now */ };

// -----------------------------------------------------------------------------
// Configuration constants
// -----------------------------------------------------------------------------

const CALIBRATION_INTERVAL = 1000 * 60 * 60 * 24; // Daily calibration
const DATA_WINDOW_DAYS = 7; // Use last 7 days of data
const MIN_SAMPLE_SIZE = 500;
const DRIFT_THRESHOLD = 0.15;
const MAX_ADJUSTMENT = 0.1;

interface CalibrationData {
  sessionId: string;
  predictedResonance: ResonanceProfile;
  actualFeedback?: ResonanceProfile;
  behavioralOutcome: 'completed' | 'abandoned' | 'recovered';
  timestamp: Date;
}

// Type definitions for analysis structures
interface ResonanceDriftAnalysis {
  valence: { drift: number; count: number; sum: number };
  arousal: { drift: number; count: number; sum: number };
  stability: { drift: number; count: number; sum: number };
  abandonmentRate: number;
  recoveryRate: number;
}

interface ResonanceAdjustments {
  valence: number;
  arousal: number;
  stability: number;
  requiresHumanReview: boolean;
}

// -----------------------------------------------------------------------------
// Emotional Calibrator
// -----------------------------------------------------------------------------

class EmotionalCalibrator {
  private db: Connection;
  private isRunning: boolean = false;
  private intervalId?: NodeJS.Timeout;

  constructor() {
    this.db = connect({
      host: process.env.DB_HOST || 'resonance-db',
      database: 'emotional_data',
      ssl: process.env.NODE_ENV === 'production',
    });
  }

  async start() {
    if (this.isRunning) {
      logger.warn('Calibrator already running');
      return;
    }

    logger.info('Starting emotional calibration system');
    this.isRunning = true;

    // Run immediately on start, then periodically
    await this.runCalibration();
    this.intervalId = setInterval(async () => {
      await this.runCalibration();
    }, CALIBRATION_INTERVAL);
  }

  async stop() {
    if (!this.isRunning) return;

    logger.info('Stopping emotional calibration system');
    this.isRunning = false;

    if (this.intervalId) {
      clearInterval(this.intervalId);
    }

    await this.db.close();
  }

  private async runCalibration() {
    try {
      logger.info('Starting emotional calibration cycle');

      // 1. Collect calibration data
      const calibrationData = await this.fetchCalibrationData();

      if (calibrationData.length < MIN_SAMPLE_SIZE) {
        logger.warn(
          `Insufficient data for calibration. Samples: ${calibrationData.length}/${MIN_SAMPLE_SIZE}`
        );
        return;
      }

      // 2. Analyze resonance drift
      const analysisResult = this.analyzeResonanceDrift(calibrationData);

      // 3. Apply safe adjustments
      const adjustments = this.calculateSafeAdjustments(analysisResult);

      // 4. Update resonance models
      await this.applyModelUpdates(adjustments);

      // 5. Log and notify
      await this.logCalibrationResults(analysisResult, adjustments);

      logger.info('Emotional calibration completed successfully');
    } catch (error) {
      logger.error('Calibration failed', error);
      await sendCalibrationAlert('emotional', error);
    }
  }

  private async fetchCalibrationData(): Promise<CalibrationData[]> {
    logger.debug('Fetching calibration data');

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - DATA_WINDOW_DAYS);

    const result = await this.db.query<CalibrationData>(
      `
      SELECT 
        session_id AS "sessionId",
        predicted_resonance AS "predictedResonance",
        actual_feedback AS "actualFeedback",
        behavioral_outcome AS "behavioralOutcome",
        timestamp
      FROM emotional_calibration
      WHERE timestamp > $1
        AND behavioral_outcome IS NOT NULL
    `,
      [cutoffDate]
    );

    return result.rows;
  }

  private analyzeResonanceDrift(data: CalibrationData[]): ResonanceDriftAnalysis {
    logger.debug('Analyzing resonance drift');

    const analysis: ResonanceDriftAnalysis = {
      valence: { drift: 0, count: 0, sum: 0 },
      arousal: { drift: 0, count: 0, sum: 0 },
      stability: { drift: 0, count: 0, sum: 0 },
      abandonmentRate: 0,
      recoveryRate: 0,
    };

    let completedCount = 0;
    let abandonedCount = 0;
    let recoveredCount = 0;

    data.forEach(entry => {
      // Track behavioral outcomes
      if (entry.behavioralOutcome === 'completed') completedCount++;
      if (entry.behavioralOutcome === 'abandoned') abandonedCount++;
      if (entry.behavioralOutcome === 'recovered') recoveredCount++;

      // Calculate drift where feedback exists
      if (entry.actualFeedback) {
        const valenceDiff =
          entry.actualFeedback.valence - entry.predictedResonance.valence;
        const arousalDiff =
          entry.actualFeedback.arousal - entry.predictedResonance.arousal;
        const stabilityDiff =
          entry.actualFeedback.stability - entry.predictedResonance.stability;

        analysis.valence.sum += valenceDiff;
        analysis.valence.count++;

        analysis.arousal.sum += arousalDiff;
        analysis.arousal.count++;

        analysis.stability.sum += stabilityDiff;
        analysis.stability.count++;
      }
    });

    // Calculate average drifts
    if (analysis.valence.count > 0) {
      analysis.valence.drift = analysis.valence.sum / analysis.valence.count;
    }

    if (analysis.arousal.count > 0) {
      analysis.arousal.drift = analysis.arousal.sum / analysis.arousal.count;
    }

    if (analysis.stability.count > 0) {
      analysis.stability.drift =
        analysis.stability.sum / analysis.stability.count;
    }

    // Calculate behavioral metrics
    analysis.abandonmentRate = abandonedCount / data.length;
    analysis.recoveryRate = recoveredCount / (abandonedCount || 1);

    return analysis;
  }

  private calculateSafeAdjustments(
    analysis: ResonanceDriftAnalysis
  ): ResonanceAdjustments {
    logger.debug('Calculating safe adjustments');

    const adjustments: ResonanceAdjustments = {
      valence: 0,
      arousal: 0,
      stability: 0,
      requiresHumanReview: false,
    };

    // Calculate bounded adjustments
    adjustments.valence = this.boundAdjustment(analysis.valence.drift);
    adjustments.arousal = this.boundAdjustment(analysis.arousal.drift);
    adjustments.stability = this.boundAdjustment(analysis.stability.drift);

    // Check if human review is needed
    if (
      Math.abs(analysis.valence.drift) > DRIFT_THRESHOLD ||
      Math.abs(analysis.arousal.drift) > DRIFT_THRESHOLD ||
      Math.abs(analysis.stability.drift) > DRIFT_THRESHOLD ||
      analysis.abandonmentRate > 0.25
    ) {
      adjustments.requiresHumanReview = true;
    }

    return adjustments;
  }

  private boundAdjustment(value: number): number {
    if (value > MAX_ADJUSTMENT) return MAX_ADJUSTMENT;
    if (value < -MAX_ADJUSTMENT) return -MAX_ADJUSTMENT;
    return value;
  }

  private async applyModelUpdates(adjustments: ResonanceAdjustments) {
    logger.debug('Applying model updates');

    // Update resonance mapping algorithm
    await updateResonanceModel({
      valenceAdjustment: adjustments.valence,
      arousalAdjustment: adjustments.arousal,
      stabilityAdjustment: adjustments.stability,
    });

    // If significant drift detected, flag for human review
    if (adjustments.requiresHumanReview) {
      await sendCalibrationAlert('emotional-review', {
        message: 'Significant emotional drift detected',
        adjustments,
      });
    }
  }

  private async logCalibrationResults(
    analysis: ResonanceDriftAnalysis,
    adjustments: ResonanceAdjustments
  ) {
    logger.info('Emotional Calibration Report', {
      valenceDrift: analysis.valence.drift,
      arousalDrift: analysis.arousal.drift,
      stabilityDrift: analysis.stability.drift,
      abandonmentRate: analysis.abandonmentRate,
      recoveryRate: analysis.recoveryRate,
      valenceAdjustment: adjustments.valence,
      arousalAdjustment: adjustments.arousal,
      stabilityAdjustment: adjustments.stability,
      requiresReview: adjustments.requiresHumanReview,
    });

    // Additional telemetry to monitoring system (noop DB by default)
    await this.db.query(
      `
        INSERT INTO calibration_log (type, details)
        VALUES ('emotional', $1)
      `,
      [
        {
          analysis,
          adjustments,
          timestamp: new Date(),
        },
      ]
    );
  }
}

// Main execution
if (require.main === module) {
  const calibrator = new EmotionalCalibrator();

  calibrator.start().catch(err => {
    logger.error('Failed to start calibrator', err);
    process.exit(1);
  });

  // Handle graceful shutdown
  process.on('SIGINT', async () => {
    await calibrator.stop();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    await calibrator.stop();
    process.exit(0);
  });
}

export default EmotionalCalibrator;
export {};
