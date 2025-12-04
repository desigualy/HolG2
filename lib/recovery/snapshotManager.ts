export interface Snapshot<T = unknown> {
  id: string;
  createdAt: string;
  payload: T;
}

const snapshots = new Map<string, Snapshot>();

export function saveSnapshot<T>(payload: T): Snapshot<T> {
  const snap: Snapshot<T> = {
    id: `snap_${Date.now()}_${Math.random().toString(16).slice(2)}`,
    createdAt: new Date().toISOString(),
    payload,
  };
  snapshots.set(snap.id, snap as Snapshot);
  return snap;
}

export function getSnapshot<T = unknown>(id: string): Snapshot<T> | undefined {
  return snapshots.get(id) as Snapshot<T> | undefined;
}
