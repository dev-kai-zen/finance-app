import * as Crypto from "expo-crypto";

export const PBKDF2_ITERATIONS = 10_000;
const PBKDF2_YIELD_CHUNK = 2_000;

// FIPS 180-4 SHA-256 initial hash values and round constants
const SHA256_H = new Uint32Array([
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
  0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
]);

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function encodeUtf8(input: string): Uint8Array {
  if (typeof TextEncoder !== "undefined") {
    return new TextEncoder().encode(input);
  }
  const bytes: number[] = [];
  for (let i = 0; i < input.length; i += 1) {
    let codePoint = input.charCodeAt(i);
    if (codePoint >= 0xd800 && codePoint <= 0xdbff && i + 1 < input.length) {
      const low = input.charCodeAt(i + 1);
      if (low >= 0xdc00 && low <= 0xdfff) {
        codePoint = ((codePoint - 0xd800) << 10) + (low - 0xdc00) + 0x10000;
        i += 1;
      }
    }
    if (codePoint < 0x80) {
      bytes.push(codePoint);
    } else if (codePoint < 0x800) {
      bytes.push(0xc0 | (codePoint >> 6), 0x80 | (codePoint & 0x3f));
    } else if (codePoint < 0x10000) {
      bytes.push(
        0xe0 | (codePoint >> 12),
        0x80 | ((codePoint >> 6) & 0x3f),
        0x80 | (codePoint & 0x3f),
      );
    } else {
      bytes.push(
        0xf0 | (codePoint >> 18),
        0x80 | ((codePoint >> 12) & 0x3f),
        0x80 | ((codePoint >> 6) & 0x3f),
        0x80 | (codePoint & 0x3f),
      );
    }
  }
  return new Uint8Array(bytes);
}

function sha256Compress(
  state: Uint32Array,
  block: Uint8Array,
  offset: number,
  w: Uint32Array,
): void {
  for (let i = 0; i < 16; i += 1) {
    const j = offset + i * 4;
    w[i] =
      ((block[j] << 24) |
        (block[j + 1] << 16) |
        (block[j + 2] << 8) |
        block[j + 3]) >>>
      0;
  }
  for (let i = 16; i < 64; i += 1) {
    const w15 = w[i - 15];
    const s0 = ((w15 >>> 7) | (w15 << 25)) ^ ((w15 >>> 18) | (w15 << 14)) ^ (w15 >>> 3);
    const w2 = w[i - 2];
    const s1 = ((w2 >>> 17) | (w2 << 15)) ^ ((w2 >>> 19) | (w2 << 13)) ^ (w2 >>> 10);
    w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
  }

  let a = state[0];
  let b = state[1];
  let c = state[2];
  let d = state[3];
  let e = state[4];
  let f = state[5];
  let g = state[6];
  let h = state[7];

  for (let i = 0; i < 64; i += 1) {
    const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
    const ch = (e & f) ^ (~e & g);
    const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
    const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
    const maj = (a & b) ^ (a & c) ^ (b & c);
    const temp2 = (S0 + maj) >>> 0;

    h = g;
    g = f;
    f = e;
    e = (d + temp1) >>> 0;
    d = c;
    c = b;
    b = a;
    a = (temp1 + temp2) >>> 0;
  }

  state[0] = (state[0] + a) >>> 0;
  state[1] = (state[1] + b) >>> 0;
  state[2] = (state[2] + c) >>> 0;
  state[3] = (state[3] + d) >>> 0;
  state[4] = (state[4] + e) >>> 0;
  state[5] = (state[5] + f) >>> 0;
  state[6] = (state[6] + g) >>> 0;
  state[7] = (state[7] + h) >>> 0;
}

function sha256Bytes(data: Uint8Array, w: Uint32Array): Uint8Array {
  const state = new Uint32Array(SHA256_H);
  const fullLen = data.length;
  const paddedLen = Math.ceil((fullLen + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(data);
  padded[fullLen] = 0x80;
  const bitLenHi = Math.floor(fullLen / 0x20000000);
  const bitLenLo = (fullLen << 3) >>> 0;
  padded[paddedLen - 8] = (bitLenHi >>> 24) & 0xff;
  padded[paddedLen - 7] = (bitLenHi >>> 16) & 0xff;
  padded[paddedLen - 6] = (bitLenHi >>> 8) & 0xff;
  padded[paddedLen - 5] = bitLenHi & 0xff;
  padded[paddedLen - 4] = (bitLenLo >>> 24) & 0xff;
  padded[paddedLen - 3] = (bitLenLo >>> 16) & 0xff;
  padded[paddedLen - 2] = (bitLenLo >>> 8) & 0xff;
  padded[paddedLen - 1] = bitLenLo & 0xff;

  for (let offset = 0; offset < paddedLen; offset += 64) {
    sha256Compress(state, padded, offset, w);
  }

  const out = new Uint8Array(32);
  for (let i = 0; i < 8; i += 1) {
    out[i * 4] = (state[i] >>> 24) & 0xff;
    out[i * 4 + 1] = (state[i] >>> 16) & 0xff;
    out[i * 4 + 2] = (state[i] >>> 8) & 0xff;
    out[i * 4 + 3] = state[i] & 0xff;
  }
  return out;
}

function sha256FinalizeFromMidstate(
  midstate: Uint32Array,
  messageBlock: Uint8Array,
  messageByteLen: number,
  workState: Uint32Array,
  blockBuf: Uint8Array,
  w: Uint32Array,
): void {
  workState.set(midstate);
  const totalBytes = 64 + messageByteLen;
  const paddedLen = Math.ceil((messageByteLen + 9) / 64) * 64;

  // Fast path: message fits in a single 64-byte block (always true for 32-byte U_j)
  if (paddedLen === 64) {
    blockBuf.fill(0);
    blockBuf.set(messageBlock.subarray(0, messageByteLen), 0);
    blockBuf[messageByteLen] = 0x80;
    const bitLenLo = (totalBytes << 3) >>> 0;
    blockBuf[60] = (bitLenLo >>> 24) & 0xff;
    blockBuf[61] = (bitLenLo >>> 16) & 0xff;
    blockBuf[62] = (bitLenLo >>> 8) & 0xff;
    blockBuf[63] = bitLenLo & 0xff;
    sha256Compress(workState, blockBuf, 0, w);
    return;
  }

  const padded = new Uint8Array(paddedLen);
  padded.set(messageBlock.subarray(0, messageByteLen), 0);
  padded[messageByteLen] = 0x80;
  const bitLenHi = Math.floor(totalBytes / 0x20000000);
  const bitLenLo = (totalBytes << 3) >>> 0;
  padded[paddedLen - 8] = (bitLenHi >>> 24) & 0xff;
  padded[paddedLen - 7] = (bitLenHi >>> 16) & 0xff;
  padded[paddedLen - 6] = (bitLenHi >>> 8) & 0xff;
  padded[paddedLen - 5] = bitLenHi & 0xff;
  padded[paddedLen - 4] = (bitLenLo >>> 24) & 0xff;
  padded[paddedLen - 3] = (bitLenLo >>> 16) & 0xff;
  padded[paddedLen - 2] = (bitLenLo >>> 8) & 0xff;
  padded[paddedLen - 1] = bitLenLo & 0xff;

  for (let offset = 0; offset < paddedLen; offset += 64) {
    sha256Compress(workState, padded, offset, w);
  }
}

function writeWordsToBytes(words: Uint32Array, out: Uint8Array): void {
  for (let i = 0; i < 8; i += 1) {
    out[i * 4] = (words[i] >>> 24) & 0xff;
    out[i * 4 + 1] = (words[i] >>> 16) & 0xff;
    out[i * 4 + 2] = (words[i] >>> 8) & 0xff;
    out[i * 4 + 3] = words[i] & 0xff;
  }
}

function bytesToHex(bytes: Uint8Array): string {
  let hex = "";
  for (let i = 0; i < bytes.length; i += 1) {
    hex += bytes[i].toString(16).padStart(2, "0");
  }
  return hex;
}

const yieldFrame = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 0));

/**
 * Constant-time string comparison to avoid timing side-channels when verifying digests.
 */
export function constantTimeEqual(a: string, b: string): boolean {
  const maxLen = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < maxLen; i += 1) {
    const ca = i < a.length ? a.charCodeAt(i) : 0;
    const cb = i < b.length ? b.charCodeAt(i) : 0;
    diff |= ca ^ cb;
  }
  return diff === 0;
}

/**
 * Generates a random cryptographic salt.
 */
export async function generateSalt(): Promise<string> {
  try {
    const randomBytes = await Crypto.getRandomBytesAsync(16);
    return Array.from(randomBytes)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  } catch {
    // Fallback using randomUUID or Math.random
    return Crypto.randomUUID().replace(/-/g, "");
  }
}

/**
 * Computes a legacy single-round salted SHA-256 hash (v1 / pre-v1 verification).
 */
export async function hashPassword(
  password: string,
  salt: string,
): Promise<string> {
  const payload = `${salt}:${password}`;
  return await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    payload,
  );
}

/**
 * Computes an RFC 2898 PBKDF2-HMAC-SHA256 32-byte derived key (64 hex chars),
 * yielding periodically so JS thread slices remain within the 60-120fps budget.
 */
export async function hashPasswordV2(
  password: string,
  salt: string,
  iterations: number = PBKDF2_ITERATIONS,
): Promise<string> {
  const w = new Uint32Array(64);
  let keyBytes = encodeUtf8(password);
  if (keyBytes.length > 64) {
    keyBytes = sha256Bytes(keyBytes, w);
  }

  const ipad = new Uint8Array(64);
  const opad = new Uint8Array(64);
  for (let i = 0; i < 64; i += 1) {
    const k = i < keyBytes.length ? keyBytes[i] : 0;
    ipad[i] = k ^ 0x36;
    opad[i] = k ^ 0x5c;
  }

  // Precompute SHA-256 midstates for ipad and opad once (cuts per-iteration compressions in half)
  const ipadState = new Uint32Array(SHA256_H);
  sha256Compress(ipadState, ipad, 0, w);
  const opadState = new Uint32Array(SHA256_H);
  sha256Compress(opadState, opad, 0, w);

  const saltBytes = encodeUtf8(salt);
  const firstInput = new Uint8Array(saltBytes.length + 4);
  firstInput.set(saltBytes, 0);
  // Block index 1 (big-endian uint32) for 32-byte output
  firstInput[saltBytes.length + 3] = 1;

  const workState = new Uint32Array(8);
  const blockBuf = new Uint8Array(64);
  const innerDigest = new Uint8Array(32);
  const u = new Uint8Array(32);
  const t = new Uint8Array(32);

  // Iteration 1: U_1 = HMAC(password, salt || INT_32_BE(1))
  sha256FinalizeFromMidstate(
    ipadState,
    firstInput,
    firstInput.length,
    workState,
    blockBuf,
    w,
  );
  writeWordsToBytes(workState, innerDigest);
  sha256FinalizeFromMidstate(opadState, innerDigest, 32, workState, blockBuf, w);
  writeWordsToBytes(workState, u);
  t.set(u);

  // Iterations 2..c: U_i = HMAC(password, U_{i-1}), T ^= U_i
  for (let iter = 2; iter <= iterations; iter += 1) {
    sha256FinalizeFromMidstate(ipadState, u, 32, workState, blockBuf, w);
    writeWordsToBytes(workState, innerDigest);
    sha256FinalizeFromMidstate(opadState, innerDigest, 32, workState, blockBuf, w);
    writeWordsToBytes(workState, u);

    for (let b = 0; b < 32; b += 1) {
      t[b] ^= u[b];
    }

    if (iter % PBKDF2_YIELD_CHUNK === 0 && iter < iterations) {
      await yieldFrame();
    }
  }

  return bytesToHex(t);
}

/**
 * Verifies a candidate password against a legacy salted SHA-256 hash using constant-time comparison.
 */
export async function verifyPasswordHash(
  candidate: string,
  salt: string,
  expectedHash: string,
): Promise<boolean> {
  if (!candidate || !salt || !expectedHash) return false;
  const computedHash = await hashPassword(candidate, salt);
  return constantTimeEqual(computedHash, expectedHash);
}

/**
 * Verifies a candidate password against a v2 PBKDF2-HMAC-SHA256 hash using constant-time comparison.
 */
export async function verifyPasswordHashV2(
  candidate: string,
  salt: string,
  expectedHash: string,
  iterations: number,
): Promise<boolean> {
  if (!candidate || !salt || !expectedHash || iterations < 1) return false;
  const computedHash = await hashPasswordV2(candidate, salt, iterations);
  return constantTimeEqual(computedHash, expectedHash);
}
