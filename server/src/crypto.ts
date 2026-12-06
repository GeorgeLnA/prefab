import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export function hmacHex(key: string, message: string): string {
  return createHmac('sha256', key).update(message).digest('hex');
}

/** Compare two strings without leaking where they differ. */
export function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function randomHex(bytes = 32): string {
  return randomBytes(bytes).toString('hex');
}
