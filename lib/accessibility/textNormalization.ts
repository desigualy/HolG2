/**
 * Normalise text for voice / dyslexia friendly rendering.
 * - Collapse whitespace
 * - Normalise smart quotes
 * - Optionally lower-case
 */
export function normalizeText(
  input: string,
  opts: { lowerCase?: boolean } = {},
): string {
  let out = input.replace(/\s+/g, ' ').trim();

  // Normalise smart quotes to plain quotes
  out = out
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'");

  if (opts.lowerCase) {
    out = out.toLowerCase();
  }

  return out;
}
