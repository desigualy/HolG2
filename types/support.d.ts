// types/support.d.ts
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
  attachments?: string[]; // Base64 or cloud URLs
}