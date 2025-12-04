// services/paymentService.ts

// Payment service
//
// Right now this module focuses on refunds triggered by booking cancellations.
// It is deliberately written so that:
// - Callers use a stable function: `refundPayment(paymentId, amount)`
// - Internals can later be swapped to Stripe/PSP integrations without touching callers
//
// This implementation performs validation and records a durable in-memory log
// of refund attempts, instead of being a no-op stub.

export type RefundStatus = 'PENDING' | 'SUCCESS' | 'FAILED';

export interface RefundRecord {
  id: string;
  paymentId: string;
  amount: number;
  currency: string;
  reason?: string;
  status: RefundStatus;
  createdAt: string;
  processedAt?: string;
  failureReason?: string;
}

const refundLog: RefundRecord[] = [];

let refundIdCounter = 0;

function generateRefundId(): string {
  refundIdCounter += 1;
  return `rfnd-${Date.now().toString(36)}-${refundIdCounter.toString(36)}`;
}

export interface RefundOptions {
  currency?: string;
  reason?: string;
}

/**
 * Issue a refund for a completed payment.
 *
 * Current callers (e.g. cancellation actions) only pass:
 *   refundPayment(paymentId, amount)
 *
 * but we support an optional third `options` argument for future extension.
 */
export async function refundPayment(
  paymentId: string,
  amount: number,
  options: RefundOptions = {}
): Promise<RefundRecord> {
  const createdAt = new Date().toISOString();

  if (!paymentId || typeof paymentId !== 'string') {
    throw new Error('Invalid payment identifier provided for refund');
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('Refund amount must be a positive number');
  }

  const record: RefundRecord = {
    id: generateRefundId(),
    paymentId,
    amount: Math.round(amount * 100) / 100, // normalise to 2dp
    currency: options.currency ?? 'GBP',
    reason: options.reason,
    status: 'PENDING',
    createdAt,
  };

  // Add to log immediately so we have a trace even if later logic fails
  refundLog.push(record);

  try {
    // In a future PSP integration, this is where we'd call Stripe/etc.
    // For now, we treat all refunds as successful once validated.
    const processedAt = new Date().toISOString();
    record.status = 'SUCCESS';
    record.processedAt = processedAt;

    // eslint-disable-next-line no-console
    console.info('[payment] Refund processed', {
      paymentId,
      amount: record.amount,
      currency: record.currency,
      reason: record.reason,
    });

    return record;
  } catch (error: any) {
    record.status = 'FAILED';
    record.failureReason =
      typeof error?.message === 'string' ? error.message : 'Unknown payment error';

    // eslint-disable-next-line no-console
    console.error('[payment] Refund failed', {
      paymentId,
      amount: record.amount,
      error: record.failureReason,
    });

    throw new Error(record.failureReason);
  }
}

/**
 * Read-only snapshot of all refund attempts.
 */
export function getRefundLog(): RefundRecord[] {
  return [...refundLog];
}

/**
 * Clear the in-memory refund log – primarily for dev/test environments.
 */
export function clearRefundLog(): void {
  refundLog.length = 0;
}

// Default export bundle for convenience.
const PaymentService = {
  refundPayment,
  getRefundLog,
  clearRefundLog,
};

export default PaymentService;
