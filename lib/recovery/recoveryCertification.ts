export interface RecoveryCertificate {
  id: string;
  snapshotId: string;
  actorId: string;
  issuedAt: string;
  notes?: string;
}

const certificates: RecoveryCertificate[] = [];

export function issueRecoveryCertificate(
  snapshotId: string,
  actorId: string,
  notes?: string,
): RecoveryCertificate {
  const cert: RecoveryCertificate = {
    id: `rc_${Date.now()}_${Math.random().toString(16).slice(2)}`,
    snapshotId,
    actorId,
    issuedAt: new Date().toISOString(),
    notes,
  };
  certificates.push(cert);
  return cert;
}

export function listRecoveryCertificates(): RecoveryCertificate[] {
  return [...certificates];
}
