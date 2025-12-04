// utils/validation.ts
//
// Shared input validators used across LovDev / HolidayGo2.
// Keep this light and dependency-free so it can be reused
// in both client and server contexts.

export const validateEmail = (value: unknown): boolean => {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;

  // RFC-5322–inspired, but simplified and battle-tested.
  const emailRegex =
    /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

  return emailRegex.test(trimmed);
};

/**
 * Very pragmatic phone validation:
 *  - Accepts +E.164 style numbers
 *  - Allows spaces, dashes and parentheses for user input
 *  - Rejects obviously too short/too long numbers
 */
export const validatePhone = (value: unknown): boolean => {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;

  // Strip spaces, dashes, parentheses
  const digits = trimmed.replace(/[()\s-]/g, '');

  // Basic sanity checks
  if (!/^\+?\d{7,15}$/.test(digits)) return false;

  return true;
};

/**
 * Generic required-field validator for simple forms.
 */
export const validateRequired = (value: unknown): boolean => {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return true;
};

export type FieldValidationResult = {
  valid: boolean;
  message?: string;
};

export type ValidatorFn = (value: unknown) => boolean;

export const runValidators = (
  value: unknown,
  validators: ValidatorFn[],
  message = 'Invalid value'
): FieldValidationResult => {
  for (const fn of validators) {
    if (!fn(value)) {
      return { valid: false, message };
    }
  }
  return { valid: true };
};

export default {
  validateEmail,
  validatePhone,
  validateRequired,
  runValidators,
};
