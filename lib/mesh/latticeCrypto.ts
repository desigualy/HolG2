/**
 * This module exposes a deterministic key-derivation helper that can run
 * in edge/runtime environments. It does not implement real lattice
 * cryptography – it is a stable hash used to derive mesh node keys.
 */

async function subtleSha256(input: Uint8Array): Promise<Uint8Array> {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('WebCrypto is not available for SHA-256 hashing');
  }

  // WebCrypto expects a BufferSource; TextEncoder gives us a Uint8Array whose
  // generic typing in this TS setup uses ArrayBufferLike. We coerce explicitly
  // to satisfy the DOM lib types while keeping runtime behaviour identical.
  const digest = await crypto.subtle.digest(
    'SHA-256',
    input as unknown as BufferSource
  );

  return new Uint8Array(digest);
}

export async function deriveMeshKey(seed: string): Promise<string> {
  const data = new TextEncoder().encode(seed);
  const hash = await subtleSha256(data);
  return Array.from(hash)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
