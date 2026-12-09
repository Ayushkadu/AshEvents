import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_HERO_IMAGE,
  buildMailtoHref,
  buildTelHref,
  formatPhoneDisplay,
  resolveFacebookUrl,
  resolveHeroImageUrl,
  resolveInstagramUrl,
} from './businessConfig.ts';

test('resolveInstagramUrl turns handles and URLs into safe Instagram links and blocks XSS', () => {
  assert.equal(resolveInstagramUrl('@ash_events'), 'https://www.instagram.com/ash_events/');
  assert.equal(resolveInstagramUrl('ash_events.amravati'), 'https://www.instagram.com/ash_events.amravati/');
  assert.equal(
    resolveInstagramUrl('https://instagram.com/ash_events'),
    'https://instagram.com/ash_events'
  );
  assert.equal(resolveInstagramUrl('javascript:alert(1)'), null);
  assert.equal(resolveInstagramUrl(''), null);
});

test('resolveFacebookUrl accepts URLs and page slugs while safely ignoring display-only text', () => {
  assert.equal(
    resolveFacebookUrl('https://www.facebook.com/asheventsamravati'),
    'https://www.facebook.com/asheventsamravati'
  );
  assert.equal(
    resolveFacebookUrl('facebook.com/asheventsamravati'),
    'https://facebook.com/asheventsamravati'
  );
  assert.equal(resolveFacebookUrl('ashevents.vidarbha'), 'https://www.facebook.com/ashevents.vidarbha/');
  assert.equal(resolveFacebookUrl('ASH EVENTS Amravati & Yavatmal'), null);
  assert.equal(resolveFacebookUrl('javascript:alert(1)'), null);
});

test('buildTelHref, formatPhoneDisplay, and buildMailtoHref validate contact details cleanly', () => {
  assert.equal(buildTelHref('9876543210'), 'tel:+919876543210');
  assert.equal(buildTelHref('+91 98765 43210'), 'tel:+919876543210');
  assert.equal(buildTelHref('123'), null);
  assert.equal(formatPhoneDisplay('919876543210'), '+91 98765 43210');

  assert.equal(buildMailtoHref('hello@ashevents.in'), 'mailto:hello@ashevents.in');
  assert.equal(buildMailtoHref('not-an-email'), null);
  assert.equal(buildMailtoHref(''), null);
});

test('resolveHeroImageUrl allows safe assets or https URLs and blocks unsafe schemes', () => {
  assert.equal(resolveHeroImageUrl(''), DEFAULT_HERO_IMAGE);
  assert.equal(
    resolveHeroImageUrl('/src/assets/images/service_flower_stage_1796799437753.jpg'),
    '/src/assets/images/service_flower_stage_1796799437753.jpg'
  );
  assert.equal(
    resolveHeroImageUrl('https://example.com/banner.jpg'),
    'https://example.com/banner.jpg'
  );
  assert.equal(resolveHeroImageUrl('javascript:alert(1)'), DEFAULT_HERO_IMAGE);
  assert.equal(resolveHeroImageUrl('/src/assets/../../etc/passwd'), DEFAULT_HERO_IMAGE);
});
