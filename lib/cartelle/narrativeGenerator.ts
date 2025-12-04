/**
 * Very small narrative combiner – the heavy lifting is done by agents.
 */
export function buildNarrative(chunks: string[]): string {
  return chunks
    .map((c) => c.trim())
    .filter(Boolean)
    .join('\n\n');
}
