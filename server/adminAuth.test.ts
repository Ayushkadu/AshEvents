import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  hashAdminPassword,
  isSafeMediaUrl,
  issueAdminSessionToken,
  verifyAdminSessionToken,
  verifyEnvPasscode,
  verifyStoredPassword,
} from './adminAuth.ts';
import { computeBookingMetrics } from './adminCatalogService.ts';

test('hashAdminPassword and verifyStoredPassword validate matching passwords and reject wrong ones', () => {
  const record = hashAdminPassword('AshEvents@2026');
  assert.equal(verifyStoredPassword('AshEvents@2026', record), true);
  assert.equal(verifyStoredPassword('wrong-password', record), false);
});

test('verifyEnvPasscode uses constant-time comparison across arbitrary lengths', () => {
  assert.equal(verifyEnvPasscode('SuperSecret99!', 'SuperSecret99!'), true);
  assert.equal(verifyEnvPasscode('SuperSecret99', 'SuperSecret99!'), false);
  assert.equal(verifyEnvPasscode('', 'SuperSecret99!'), false);
});

test('issueAdminSessionToken and verifyAdminSessionToken reject expired or tampered tokens', () => {
  const secret = crypto.randomBytes(32);
  const now = 1_700_000_000_000;
  const { token } = issueAdminSessionToken(secret, now, 60_000);

  assert.equal(verifyAdminSessionToken(token, secret, now + 10_000), true);
  assert.equal(verifyAdminSessionToken(token, secret, now + 120_000), false);

  const tampered = `${token.slice(0, -2)}AA`;
  assert.equal(verifyAdminSessionToken(tampered, secret, now + 10_000), false);
  assert.equal(verifyAdminSessionToken(token, crypto.randomBytes(32), now + 10_000), false);
});

test('isSafeMediaUrl allows clean local asset paths and https URLs while blocking XSS schemes', () => {
  assert.equal(isSafeMediaUrl(''), true);
  assert.equal(isSafeMediaUrl('/src/assets/images/hero_floral_mandap_1796799438053.jpg'), true);
  assert.equal(isSafeMediaUrl('https://images.example.com/decor.jpg'), true);
  assert.equal(isSafeMediaUrl('javascript:alert(1)'), false);
  assert.equal(isSafeMediaUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeMediaUrl('/src/assets/../../etc/passwd'), false);
});

test('computeBookingMetrics counts every booking status accurately', () => {
  const metrics = computeBookingMetrics([
    { status: 'PENDING' },
    { status: 'PENDING' },
    { status: 'CONTACTED' },
    { status: 'CONFIRMED' },
    { status: 'COMPLETED' },
    { status: 'CANCELLED' },
  ]);
  assert.deepEqual(metrics, {
    total: 6,
    pending: 2,
    contacted: 1,
    confirmed: 1,
    completed: 1,
    cancelled: 1,
  });
});
