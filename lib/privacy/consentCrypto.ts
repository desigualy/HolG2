import { subtle } from 'crypto';

export const encryptConsent = async (consentData: object) => {
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(JSON.stringify(consentData));
    
    // In production, use keys from secure storage
    const key = await subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt']
    );
    
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encrypted = await subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      data
    );
    
    return {
      iv: Array.from(iv),
      data: Array.from(new Uint8Array(encrypted))
    };
  } catch (error) {
    console.error('Consent encryption failed:', error);
    throw new Error('Could not secure your consent preferences');
  }
};

export const decryptConsent = async (encryptedData: any) => {
  try {
    // Decryption implementation
  } catch (error) {
    console.error('Consent decryption failed:', error);
    throw new Error('Could not retrieve your consent preferences');
  }
};