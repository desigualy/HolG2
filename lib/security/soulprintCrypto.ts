// lib/security/soulprintCrypto.ts

import * as crypto from 'crypto';

export interface SoulprintCryptoOptions {
  secretKey: string;
}

/**
 * AES-256-GCM soulprint crypto helper.
 * Fully TS-compliant with Buffer → ArrayBufferView casting.
 */
export class SoulprintCrypto {
  private key: crypto.CipherKey;

  constructor(options: SoulprintCryptoOptions) {
    const rawKey = crypto
      .createHash('sha256')
      .update(options.secretKey || 'fallback-soulprint-secret')
      .digest();

    // Buffer is valid at runtime; TS needs a nudge.
    this.key = rawKey as unknown as crypto.CipherKey;
  }

  encrypt(plain: string): { cipherText: string; iv: string; tag: string } {
    // 96-bit IV is standard for GCM
    const iv = crypto.randomBytes(12);

    const cipher = crypto.createCipheriv(
      'aes-256-gcm',
      this.key as crypto.CipherKey,
      iv as unknown as crypto.BinaryLike
    );

    // Force outputs into Uint8Array for TS, while remaining Buffers at runtime.
    const encrypted = Buffer.concat([
      cipher.update(plain, 'utf8') as unknown as Uint8Array<ArrayBufferLike>,
      cipher.final() as unknown as Uint8Array<ArrayBufferLike>
    ]);

    const tag = cipher.getAuthTag();

    return {
      cipherText: encrypted.toString('base64'),
      iv: iv.toString('base64'),
      tag: tag.toString('base64')
    };
  }

  decrypt(cipherText: string, iv: string, tag: string): string {
    const ivBuf = Buffer.from(iv, 'base64');
    const tagBuf = Buffer.from(tag, 'base64');
    const encryptedBuf = Buffer.from(cipherText, 'base64');

    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      this.key as crypto.CipherKey,
      ivBuf as unknown as crypto.BinaryLike
    );

    // TS node typings want ArrayBufferView; Buffer is fine at runtime.
    decipher.setAuthTag(tagBuf as unknown as NodeJS.ArrayBufferView);

    const decrypted = Buffer.concat([
      decipher.update(
        encryptedBuf as unknown as NodeJS.ArrayBufferView
      ) as unknown as Uint8Array<ArrayBufferLike>,
      decipher.final() as unknown as Uint8Array<ArrayBufferLike>
    ]);

    return decrypted.toString('utf8');
  }
}
