export interface OfflineError {
  id: string;
  message: string;
  stack?: string;
  occurredAt: string;
}

const offlineErrors: OfflineError[] = [];

export function recordOfflineError(error: OfflineError): void {
  offlineErrors.push(error);
}

export function getOfflineErrors(): OfflineError[] {
  return [...offlineErrors];
}
