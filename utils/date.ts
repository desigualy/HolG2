// utils/date.ts
export type DateInput = string | number | Date | null | undefined;

export function formatDate(
  input: DateInput,
  options?: Intl.DateTimeFormatOptions,
): string {
  if (!input) return '';
  const date =
    input instanceof Date ? input : new Date(input);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const baseOptions: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  };

  return date.toLocaleDateString('en-GB', {
    ...baseOptions,
    ...options,
  });
}
