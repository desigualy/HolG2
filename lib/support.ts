// lib/support.ts

/**
 * Canonical support types (mirrors types/support.d.ts from canon)
 */
export interface TicketHistory {
  id: string;
  reference: string;
  createdAt: string;
  updatedAt: string;
  status: 'open' | 'resolved' | 'pending';
  subject: string;
  urgency: number;
  resonanceScore: number;
  lastMessage?: string;
  category: string;
}

export interface NewTicketData {
  subject: string;
  message: string;
  category: 'booking' | 'payment' | 'technical' | 'other';
  urgency?: 1 | 2 | 3 | 4 | 5; // 1=low, 5=critical
  attachments?: string[];       // Base64 or cloud URLs
}

/**
 * Local implementation of resonance → header mapping.
 * Your system uses a 0–1 resonance float, so we convert to 0–100
 * to give the backend a stable emotional intensity header.
 */
export function getResonanceHeaders(resonance: number): Record<string, string> {
  const clamped = Math.max(0, Math.min(1, resonance));
  return {
    'X-Resonance-Scalar': clamped.toString(),
    'X-Resonance-Percent': Math.round(clamped * 100).toString()
  };
}

/**
 * Fetches a user's ticket history.
 */
export const fetchTicketHistory = async ({
  sessionToken,
  soulprint,
  resonance
}: {
  sessionToken: string;
  soulprint: string;
  resonance: number;
}): Promise<TicketHistory[]> => {
  try {
    const response = await fetch('/api/support/tickets', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${sessionToken}`,
        'X-Soulprint-ID': soulprint,
        ...getResonanceHeaders(resonance)
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} - ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    throw new Error('Ticket history currently unavailable', { cause: error as Error });
  }
};

/**
 * Submits a new support ticket.
 */
export const submitTicket = async ({
  sessionToken,
  soulprint,
  resonance,
  ticketData
}: {
  sessionToken: string;
  soulprint: string;
  resonance: number;
  ticketData: NewTicketData;
}): Promise<{ id: string }> => {
  try {
    const response = await fetch('/api/support/tickets', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${sessionToken}`,
        'X-Soulprint-ID': soulprint,
        'Content-Type': 'application/json',
        ...getResonanceHeaders(resonance)
      },
      body: JSON.stringify({
        ...ticketData,
        emotionalState: Math.round(resonance * 100) // 0–100 emotional intensity
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} - ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    throw new Error('Could not submit your request', { cause: error as Error });
  }
};
