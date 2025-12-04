// utils/cn.ts

/**
 * Production-ready class name helper.
 *
 * Supports:
 *  - strings / numbers
 *  - arrays (nested)
 *  - object maps: { 'class-name': boolean }
 *
 * Example:
 *   cn('base', ['one', false && 'nope'], { active: true, hidden: false })
 *   -> "base one active"
 */

export type ClassDictionary = Record<string, boolean | null | undefined>;
export type ClassValue =
  | string
  | number
  | null
  | false
  | undefined
  | ClassDictionary
  | ClassValue[];

function pushClass(acc: string[], value: ClassValue): void {
  if (value === null || value === false || value === undefined) {
    return;
  }

  if (typeof value === 'string' || typeof value === 'number') {
    const trimmed = String(value).trim();
    if (trimmed) acc.push(trimmed);
    return;
  }

  if (Array.isArray(value)) {
    for (const v of value) {
      pushClass(acc, v);
    }
    return;
  }

  if (typeof value === 'object') {
    const dict = value as ClassDictionary;
    for (const [key, active] of Object.entries(dict)) {
      if (active) {
        const trimmed = key.trim();
        if (trimmed) acc.push(trimmed);
      }
    }
  }
}

/**
 * Combine and normalise className inputs into a single string.
 */
export function cn(...values: ClassValue[]): string {
  const classes: string[] = [];
  for (const value of values) {
    pushClass(classes, value);
  }
  return classes.join(' ');
}

export default cn;
