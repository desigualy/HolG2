// lib/security/cryptoUtils.ts

import { SoulprintCrypto } from '@/lib/security/soulprintCrypto';

const defaultCrypto = new SoulprintCrypto({
  secretKey: process.env.SOULPRINT_SECRET || 'fallback-soulprint-secret'
});

export function encryptData(plain: unknown): string {
  const json = JSON.stringify(plain ?? null);
  const { cipherText, iv, tag } = defaultCrypto.encrypt(json);
  return JSON.stringify({ cipherText, iv, tag });
}

export function decryptData(payload: string): unknown {
  try {
    const parsed = JSON.parse(payload) as {
      cipherText: string;
      iv: string;
      tag: string;
    };

    const plain = defaultCrypto.decrypt(parsed.cipherText, parsed.iv, parsed.tag);
    return JSON.parse(plain);
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') {
      // eslint-disable-next-line no-console
      console.error('[decryptData] Failed to decrypt payload', error);
    }
    return null;
  }
}
