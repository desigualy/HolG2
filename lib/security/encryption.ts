// lib/security/encryption.ts

/**
 * Convert ArrayBuffer → hex string
 */
function bufferToHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function sha256Hex(input: string): Promise<string> {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('WebCrypto is not available');
  }

  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return bufferToHex(hashBuffer);
}

async function deriveKey(secret: string): Promise<CryptoKey> {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('WebCrypto is not available');
  }

  const hashHex = await sha256Hex(secret);

  const keyBytes = new Uint8Array(
    hashHex.match(/.{1,2}/g)!.map((byte: string) => parseInt(byte, 16))
  );

  return crypto.subtle.importKey(
    'raw',
    keyBytes,
    { name: 'AES-GCM' },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptString(
  plaintext: string,
  secret: string
): Promise<string> {
  if (!crypto?.subtle) {
    throw new Error('WebCrypto is not available');
  }

  const key = await deriveKey(secret);
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const encoded = new TextEncoder().encode(plaintext);
  const cipher = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoded
  );

  const out = new Uint8Array(iv.byteLength + cipher.byteLength);
  out.set(iv, 0);
  out.set(new Uint8Array(cipher), iv.byteLength);

  return btoa(String.fromCharCode(...out));
}

export async function decryptString(
  ciphertextB64: string,
  secret: string
): Promise<string> {
  if (!crypto?.subtle) {
    throw new Error('WebCrypto is not available');
  }

  const raw = Uint8Array.from(atob(ciphertextB64), (c) => c.charCodeAt(0));

  const iv = raw.slice(0, 12);
  const encrypted = raw.slice(12);

  const key = await deriveKey(secret);

  const plainBuf = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    encrypted
  );

  return new TextDecoder().decode(plainBuf);
}
