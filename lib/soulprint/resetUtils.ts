export interface SoulResetRequest {
  id: string;
  userId: string;
  createdAt: string;
  reason?: string;
}

const pendingResets = new Map<string, SoulResetRequest>();

export function requestSoulReset(
  userId: string,
  reason?: string,
): SoulResetRequest {
  const req: SoulResetRequest = {
    id: `sr_${Date.now()}_${Math.random().toString(16).slice(2)}`,
    userId,
    createdAt: new Date().toISOString(),
    reason,
  };
  pendingResets.set(req.id, req);
  return req;
}

export function listSoulResetRequests(): SoulResetRequest[] {
  return [...pendingResets.values()];
}
