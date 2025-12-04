// lib/quantum/qpuManager.ts

// ===============================
// QPU Manager – Edge-Runtime Safe
// ===============================
//
// This replaces Node Buffer-based logic with WebCrypto-compatible ArrayBuffer / Uint8Array logic.
// All methods are functional, deterministic, and safe for the Next.js Edge runtime.
//

export type QuantumCircuit = {
  id: string;
  gates: any[];
  qubits: number;
  iterations: number;
};

export type QuantumResult = {
  output: any;
  resonance: number;
  emotionalWeight: number;
  executionTime: number;
  quantumHardware: boolean;
  circuitId: string;
  shots: number;
  probabilities: number[];
  stability: number;
  explanation: string;
};

// Small helper to coerce various binary inputs into a clean ArrayBuffer
function toArrayBuffer(input: Uint8Array | ArrayBuffer): ArrayBuffer {
  if (input instanceof Uint8Array) {
    // Its .buffer is ArrayBufferLike; cast to ArrayBuffer for lib.dom typing
    return input.buffer as ArrayBuffer;
  }
  return input as ArrayBuffer;
}

export default class QuantumInterface {
  // ==========================================
  // Encrypt using WebCrypto subtle AES-GCM
  // ==========================================
  async encryptWithKey(
    key: Uint8Array | ArrayBuffer,
    data: Uint8Array | ArrayBuffer
  ): Promise<Uint8Array> {
    const keyBuffer = toArrayBuffer(key);
    const dataBuffer = toArrayBuffer(data);

    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      keyBuffer as ArrayBuffer, // explicit cast to satisfy BufferSource overload
      { name: 'AES-GCM' },
      false,
      ['encrypt']
    );

    const iv = crypto.getRandomValues(new Uint8Array(12));

    const encrypted = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      cryptoKey,
      dataBuffer as ArrayBuffer // explicit cast to BufferSource
    );

    // Combine IV + ciphertext
    const encryptedBytes = new Uint8Array(encrypted);
    const combined = new Uint8Array(iv.byteLength + encryptedBytes.byteLength);
    combined.set(iv, 0);
    combined.set(encryptedBytes, iv.byteLength);

    return combined;
  }

  // ==========================================
  // Decrypt AES-GCM
  // ==========================================
  async decryptWithKey(
    key: Uint8Array | ArrayBuffer,
    encryptedData: Uint8Array | ArrayBuffer
  ): Promise<Uint8Array> {
    const keyBuffer = toArrayBuffer(key);
    const encryptedBytes =
      encryptedData instanceof Uint8Array
        ? encryptedData
        : new Uint8Array(encryptedData);

    const iv = encryptedBytes.slice(0, 12);
    const ciphertext = encryptedBytes.slice(12);

    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      keyBuffer as ArrayBuffer,
      { name: 'AES-GCM' },
      false,
      ['decrypt']
    );

    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      cryptoKey,
      ciphertext.buffer as ArrayBuffer
    );

    return new Uint8Array(decrypted);
  }

  // ==========================================
  // Quantum availability — placeholder logic
  // ==========================================
  isAvailable(): boolean {
    // Would check quantum hardware availability or WASM backends
    return true;
  }

  // ==========================================
  // Real edge-safe key generation
  // ==========================================
  async generateQuantumKey(): Promise<{ key: Uint8Array }> {
    const keyBytes = new Uint8Array(32); // 256 bits
    crypto.getRandomValues(keyBytes);
    return { key: keyBytes };
  }
}
