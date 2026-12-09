import crypto from 'node:crypto';
import type { AdminAuthRecord } from './store.ts';

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

export function hashAdminPassword(password: string): AdminAuthRecord {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return {
    salt,
    passwordHash: derived,
    claimedAtIso: new Date().toISOString(),
  };
}

export function verifyStoredPassword(password: string, record: AdminAuthRecord): boolean {
  if (!password || !record.salt || !record.passwordHash) return false;
  try {
    const candidate = crypto.scryptSync(password, record.salt, 64);
    const stored = Buffer.from(record.passwordHash, 'hex');
    if (candidate.length !== stored.length) return false;
    return crypto.timingSafeEqual(candidate, stored);
  } catch {
    return false;
  }
}

export function verifyEnvPasscode(candidate: string, envPasscode: string): boolean {
  if (!candidate || !envPasscode) return false;
  const hashA = crypto.createHash('sha256').update(candidate).digest();
  const hashB = crypto.createHash('sha256').update(envPasscode).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function issueAdminSessionToken(
  signingSecret: Buffer,
  nowMs: number = Date.now(),
  ttlMs: number = TOKEN_TTL_MS
): { token: string; expiresAtIso: string } {
  const exp = nowMs + ttlMs;
  const payloadObj = {
    role: 'admin',
    exp,
    jti: crypto.randomBytes(8).toString('hex'),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payloadObj), 'utf-8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', signingSecret)
    .update(payloadB64)
    .digest('base64url');

  return {
    token: `${payloadB64}.${signature}`,
    expiresAtIso: new Date(exp).toISOString(),
  };
}

export function verifyAdminSessionToken(
  token: string,
  signingSecret: Buffer,
  nowMs: number = Date.now()
): boolean {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, providedSig] = parts;
  if (!payloadB64 || !providedSig) return false;

  const expectedSig = crypto
    .createHmac('sha256', signingSecret)
    .update(payloadB64)
    .digest('base64url');

  const sigBufA = Buffer.from(providedSig, 'utf-8');
  const sigBufB = Buffer.from(expectedSig, 'utf-8');
  if (sigBufA.length !== sigBufB.length) return false;
  if (!crypto.timingSafeEqual(sigBufA, sigBufB)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8')) as {
      role?: string;
      exp?: number;
    };
    if (decoded.role !== 'admin') return false;
    if (typeof decoded.exp !== 'number' || decoded.exp <= nowMs) return false;
    return true;
  } catch {
    return false;
  }
}

export function isSafeMediaUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
