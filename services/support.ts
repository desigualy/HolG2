// services/support.ts

/**
 * Support service
 *
 * Lightweight, production-safe handler for public contact/support forms.
 *
 * Behaviour:
 * - Validates user input (name/email/message/etc.)
 * - Sends the payload to the backend support endpoint
 * - Returns a stable response shape (ticket id + reference) or throws on error
 *
 * This is designed for *unauthenticated* contact flows. Authenticated,
 * soulprint-aware support is handled via lib/support.ts + SessionContext.
 */

export type SupportCategory = 'booking' | 'payment' | 'technical' | 'other';

export interface ContactFormInput {
  name: string;
  email: string;
  subject: string;
  message: string;
  category?: SupportCategory;
  // Optional metadata for UI context (page, route, etc.)
  metadata?: Record<string, unknown>;
}

export interface ContactFormResult {
  ticketId: string;
  reference: string;
  createdAt: string;
}

/**
 * Simple email structure validation – not “security”, just basic hygiene.
 */
function isValidEmail(email: string): boolean {
  if (!email || typeof email !== 'string') return false;
  const trimmed = email.trim();
  if (!trimmed) return false;

  // Lightweight pattern, avoids locked-down edge cases
  const basicPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return basicPattern.test(trimmed);
}

/**
 * Normalise the backend payload so we can evolve the backend
 * without breaking the front-end call sites.
 */
function buildBackendPayload(input: ContactFormInput): Record<string, unknown> {
  const now = new Date().toISOString();

  return {
    name: input.name.trim(),
    email: input.email.trim(),
    subject: input.subject.trim(),
    message: input.message.trim(),
    category: input.category ?? 'other',
    metadata: input.metadata ?? {},
    createdAt: now,
    // Leaves room for backend to map into a full Ticket model
    channel: 'web-contact',
  };
}

/**
 * Submit a public contact/support form.
 *
 * Uses a dedicated endpoint so it can be rate limited separately from the
 * authenticated /api/support/tickets flow.
 */
export async function submitContactForm(
  input: ContactFormInput
): Promise<ContactFormResult> {
  if (!input.name || input.name.trim().length < 2) {
    throw new Error('Please provide your name so support can address you properly.');
  }

  if (!isValidEmail(input.email)) {
    throw new Error('Please provide a valid email address.');
  }

  if (!input.subject || input.subject.trim().length < 3) {
    throw new Error('Please provide a short subject for your request.');
  }

  if (!input.message || input.message.trim().length < 10) {
    throw new Error('Please include a bit more detail so we can actually help.');
  }

  const payload = buildBackendPayload(input);

  try {
    const response = await fetch('/api/support/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} – ${response.statusText}`);
    }

    const body = (await response.json()) as Partial<ContactFormResult> & {
      id?: string;
      reference?: string;
      createdAt?: string;
    };

    // Normalise backend response into the public shape
    const ticketId = body.ticketId ?? body.id;
    const reference = body.reference ?? body.id;

    if (!ticketId || !reference) {
      // Backend misconfiguration, not user error
      throw new Error('Support request accepted but no ticket reference was returned.');
    }

    return {
      ticketId,
      reference,
      createdAt: body.createdAt ?? new Date().toISOString(),
    };
  } catch (error: unknown) {
    const baseMessage = 'Your message could not be sent. Please try again in a moment.';

    if (error instanceof Error) {
      // eslint-disable-next-line no-console
      console.error('[support] Contact form submission failed', {
        message: error.message,
      });
    } else {
      // eslint-disable-next-line no-console
      console.error('[support] Contact form submission failed', {
        error,
      });
    }

    throw new Error(baseMessage);
  }
}

/**
 * Default export kept as the function itself for backwards compatibility with
 * any legacy `import submitContactForm from '@/services/support'` style imports.
 */
export default submitContactForm;
