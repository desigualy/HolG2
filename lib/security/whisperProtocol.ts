// lib/security/whisperProtocol.ts

export interface WhisperPayload {
  message: string;
  channel?: string;
  anonymise?: boolean;
}

export interface WhisperResult {
  safeMessage: string;
  redacted: boolean;
}

/**
 * Lightweight "protocol" for shaping sensitive messages before they hit logs
 * or external systems. This is intentionally simple but gives a stable API.
 */
export class WhisperProtocol {
  constructor(private readonly tag: string = 'DEFAULT') {}

  soften(payload: WhisperPayload): WhisperResult {
    let msg = payload.message.trim();
    let redacted = false;

    // Basic redaction of obvious identifiers – this can be extended.
    msg = msg.replace(/\b(\+?\d[\d\s\-]{7,})\b/g, '[redacted-phone]');
    msg = msg.replace(/\b[\w.%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, '[redacted-email]');

    if (msg !== payload.message.trim()) {
      redacted = true;
    }

    if (payload.anonymise) {
      msg = `[${this.tag}] ${msg}`;
    }

    return { safeMessage: msg, redacted };
  }
}
