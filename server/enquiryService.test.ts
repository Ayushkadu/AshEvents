import test from 'node:test';
import assert from 'node:assert/strict';
import { SERVICES_CATALOG } from '../src/data/servicesData.ts';
import {
  createServerEnquiryRecord,
  filterServerEnquiries,
  isValidBookingStatus,
  validateServerEnquiryInput,
} from './enquiryService.ts';

test('validateServerEnquiryInput validates service-subcategory pairs and normalizes Indian mobile', () => {
  const result = validateServerEnquiryInput(
    {
      customerName: 'Rohan Kulkarni',
      mobileNumber: '+91 98230 11223',
      email: '',
      mainServiceId: 'special-occasions',
      subcategoryName: 'munja / wartabandh ceremony',
      eventDate: '2026-12-28',
      eventLocation: 'Amravati',
      eventType: 'Munja / Wartabandh',
      description: 'Traditional toran and rangoli at hall entrance.',
      status: 'CONFIRMED',
    },
    SERVICES_CATALOG,
    '2026-12-08'
  );

  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
  assert.equal(result.sanitized.mobileNumber, '9823011223');
  assert.equal(result.sanitized.subcategoryName, 'Munja / Wartabandh Ceremony');
});

test('validateServerEnquiryInput rejects mismatched subcategory and past dates', () => {
  const result = validateServerEnquiryInput(
    {
      customerName: 'A',
      mobileNumber: '12345',
      email: 'bad-email',
      mainServiceId: 'balloon-decoration',
      subcategoryName: 'Mandap Decoration',
      eventDate: '2026-11-01',
      eventLocation: '',
      eventType: '',
    },
    SERVICES_CATALOG,
    '2026-12-08'
  );

  assert.equal(result.valid, false);
  assert.ok(result.errors.customerName);
  assert.ok(result.errors.mobileNumber);
  assert.ok(result.errors.email);
  assert.ok(result.errors.subcategoryName);
  assert.ok(result.errors.eventDate);
  assert.ok(result.errors.eventLocation);
  assert.ok(result.errors.eventType);
});

test('createServerEnquiryRecord strictly enforces PENDING status and increments reference code cleanly', () => {
  const validation = validateServerEnquiryInput(
    {
      customerName: 'Sneha Joshi',
      mobileNumber: '9823099887',
      email: 'sneha@example.com',
      mainServiceId: 'flower-decoration',
      subcategoryName: 'Mandap Decoration',
      eventDate: '2026-12-30',
      eventLocation: 'Yavatmal',
      eventType: 'Wedding & Reception',
      description: 'Blush rose mandap.',
    },
    SERVICES_CATALOG,
    '2026-12-08'
  );

  const first = createServerEnquiryRecord(
    validation.sanitized,
    SERVICES_CATALOG,
    [],
    new Date('2026-12-08T12:00:00Z')
  );
  assert.equal(first.status, 'PENDING');
  assert.equal(first.referenceCode, 'ASH-2026-0001');

  const second = createServerEnquiryRecord(
    validation.sanitized,
    SERVICES_CATALOG,
    [first],
    new Date('2026-12-08T12:05:00Z')
  );
  assert.equal(second.status, 'PENDING');
  assert.equal(second.referenceCode, 'ASH-2026-0002');
});

test('isValidBookingStatus and filterServerEnquiries handle statuses and searches properly', () => {
  assert.equal(isValidBookingStatus('PENDING'), true);
  assert.equal(isValidBookingStatus('CONFIRMED'), true);
  assert.equal(isValidBookingStatus('AUTO_APPROVED'), false);

  const validation = validateServerEnquiryInput(
    {
      customerName: 'Pranav Deshmukh',
      mobileNumber: '9765432100',
      email: '',
      mainServiceId: 'rangoli',
      subcategoryName: 'Sanskar Bharti Rangoli',
      eventDate: '2026-12-25',
      eventLocation: 'Yavatmal',
      eventType: 'Vastu Shanti',
      description: '',
    },
    SERVICES_CATALOG,
    '2026-12-08'
  );
  const record = createServerEnquiryRecord(validation.sanitized, SERVICES_CATALOG, []);

  assert.equal(filterServerEnquiries([record], { status: 'PENDING' }).length, 1);
  assert.equal(filterServerEnquiries([record], { status: 'CONFIRMED' }).length, 0);
  assert.equal(filterServerEnquiries([record], { search: 'Yavatmal' }).length, 1);
  assert.equal(filterServerEnquiries([record], { search: 'Amravati' }).length, 0);
});
