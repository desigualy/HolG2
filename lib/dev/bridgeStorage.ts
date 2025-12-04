/**
 * Simple key/value bridge used for dev tooling.
 */
const bridge = new Map<string, unknown>();

export function setBridgeValue(key: string, value: unknown): void {
  bridge.set(key, value);
}

export function getBridgeValue<T = unknown>(key: string): T | undefined {
  return bridge.get(key) as T | undefined;
}
