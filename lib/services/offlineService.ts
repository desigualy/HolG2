// lib/offline/offlineService.ts

type Listener = (offline: boolean) => void;

let offline = false;
const listeners = new Set<Listener>();

export function setOfflineState(value: boolean): void {
  offline = value;
  listeners.forEach((fn) => fn(offline));
}

export function isOffline(): boolean {
  return offline;
}

export function onOfflineChange(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
