import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppUrl,
  createPendingEnquiry,
  filterGalleryItems,
  formatWhatsAppEnquiryMessage,
  getSubcategoriesForService,
  normalizeIndianMobile,
  validateEnquiryForm,
  type EnquiryFormInput,
} from './enquiryLogic';
import { GALLERY_ITEMS } from '../data/servicesData';

const VALID_INPUT: EnquiryFormInput = {
  customerName: 'Ananya Deshmukh',
  mobileNumber: '+91 9823012345',
  email: 'ananya@example.com',
  mainServiceId: 'flower-decoration',
  subcategoryName: 'Mandap Decoration',
  eventDate: '2026-12-24',
  eventLocation: 'Amravati',
  eventType: 'Wedding & Reception',
  description: 'Soft peach and blush pastel floral mandap setup for morning ceremony.',
};

test('getSubcategoriesForService returns expected subcategories for each main service', () => {
  const balloonSubs = getSubcategoriesForService('balloon-decoration').map((s) => s.name);
  assert.ok(balloonSubs.includes('Birthday Decoration'));
  assert.ok(balloonSubs.includes('Baby Welcome Decoration'));
  assert.equal(balloonSubs.length, 6);

  const specialSubs = getSubcategoriesForService('special-occasions').map((s) => s.name);
  assert.ok(specialSubs.includes('Munja / Wartabandh Ceremony'));
  assert.ok(specialSubs.includes('Vastu Shanti'));
  assert.equal(specialSubs.length, 9);

  assert.deepEqual(getSubcategoriesForService(''), []);
});

test('normalizeIndianMobile normalizes +91 and leading 0 inputs', () => {
  assert.equal(normalizeIndianMobile('+91 98230-12345'), '9823012345');
  assert.equal(normalizeIndianMobile('09823012345'), '9823012345');
  assert.equal(normalizeIndianMobile('9823012345'), '9823012345');
});

test('validateEnquiryForm accepts valid input and rejects invalid or past dates', () => {
  const validErrors = validateEnquiryForm(VALID_INPUT, '2026-12-08');
  assert.deepEqual(validErrors, {});

  const blankEmailValid = validateEnquiryForm({ ...VALID_INPUT, email: '' }, '2026-12-08');
  assert.deepEqual(blankEmailValid, {});

  const invalidErrors = validateEnquiryForm(
    {
      customerName: 'A',
      mobileNumber: '12345',
      email: 'not-an-email',
      mainServiceId: 'rangoli',
      subcategoryName: 'Mandap Decoration', // mismatched subcategory
      eventDate: '2026-12-01', // past date
      eventLocation: '',
      eventType: '',
      description: '',
    },
    '2026-12-08'
  );

  assert.ok(invalidErrors.customerName);
  assert.ok(invalidErrors.mobileNumber);
  assert.ok(invalidErrors.email);
  assert.ok(invalidErrors.subcategoryName);
  assert.ok(invalidErrors.eventDate);
  assert.ok(invalidErrors.eventLocation);
  assert.ok(invalidErrors.eventType);
});

test('createPendingEnquiry always initializes status to PENDING and never auto-confirms', () => {
  const enquiry = createPendingEnquiry(VALID_INPUT, 2, new Date('2026-12-08T10:00:00Z'));
  assert.equal(enquiry.status, 'PENDING');
  assert.equal(enquiry.referenceCode, 'ASH-2026-0003');
  assert.equal(enquiry.mobileNumber, '9823012345');
  assert.equal(enquiry.mainServiceName, 'Flower Decoration');
  assert.equal(enquiry.subcategoryName, 'Mandap Decoration');
});

test('buildWhatsAppUrl returns null when unconfigured and formats valid wa.me links when configured', () => {
  const message = formatWhatsAppEnquiryMessage({
    customerName: 'Ananya Deshmukh',
    mainServiceName: 'Flower Decoration',
    subcategoryName: 'Mandap Decoration',
    eventLocation: 'Yavatmal',
  });
  assert.ok(message.includes('ASH EVENTS'));
  assert.ok(message.includes('Mandap Decoration'));

  assert.equal(buildWhatsAppUrl('', message), null);
  assert.equal(buildWhatsAppUrl('123', message), null);

  const built = buildWhatsAppUrl('9823012345', message);
  assert.ok(built?.startsWith('https://wa.me/919823012345?text='));
});

test('filterGalleryItems returns all items or strictly category-matched items', () => {
  const all = filterGalleryItems(GALLERY_ITEMS, 'all');
  assert.equal(all.length, GALLERY_ITEMS.length);

  const mehndi = filterGalleryItems(GALLERY_ITEMS, 'mehndi');
  assert.ok(mehndi.length >= 1);
  assert.ok(mehndi.every((item) => item.categoryId === 'mehndi'));
});
