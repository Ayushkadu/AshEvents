import type { ServiceCategory, ServiceId } from '../src/data/servicesData.ts';
import {
  normalizeIndianMobile,
  type BookingStatus,
  type EnquiryFormInput,
  type EnquiryValidationErrors,
} from '../src/utils/enquiryLogic.ts';
import type { ServerEnquiryRecord } from './store.ts';

const VALID_BOOKING_STATUSES: ReadonlyArray<BookingStatus> = [
  'PENDING',
  'CONTACTED',
  'CONFIRMED',
  'COMPLETED',
  'CANCELLED',
];

export function isValidBookingStatus(value: unknown): value is BookingStatus {
  return typeof value === 'string' && (VALID_BOOKING_STATUSES as readonly string[]).includes(value);
}

export function validateServerEnquiryInput(
  rawBody: unknown,
  services: ServiceCategory[],
  todayIso: string = new Date().toISOString().slice(0, 10)
): {
  valid: boolean;
  errors: EnquiryValidationErrors;
  sanitized: EnquiryFormInput;
} {
  const body = (rawBody && typeof rawBody === 'object' ? rawBody : {}) as Record<string, unknown>;

  const customerName = typeof body.customerName === 'string' ? body.customerName.trim() : '';
  const mobileNumber = typeof body.mobileNumber === 'string' ? body.mobileNumber.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const mainServiceId =
    typeof body.mainServiceId === 'string' ? (body.mainServiceId.trim() as ServiceId | '') : '';
  const subcategoryName =
    typeof body.subcategoryName === 'string' ? body.subcategoryName.trim() : '';
  const eventDate = typeof body.eventDate === 'string' ? body.eventDate.trim() : '';
  const eventLocation = typeof body.eventLocation === 'string' ? body.eventLocation.trim() : '';
  const eventType = typeof body.eventType === 'string' ? body.eventType.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';

  const errors: EnquiryValidationErrors = {};

  if (customerName.length < 2 || customerName.length > 120) {
    errors.customerName = 'Please enter customer full name (2 to 120 characters).';
  }

  const normalizedMobile = normalizeIndianMobile(mobileNumber);
  if (!/^[6-9]\d{9}$/.test(normalizedMobile)) {
    errors.mobileNumber = 'Please enter a valid 10-digit Indian mobile number.';
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Please enter a valid email address or leave blank.';
  }

  const matchedService = services.find((s) => s.id === mainServiceId);
  if (!matchedService) {
    errors.mainServiceId = 'Please select a valid main service.';
  } else {
    const matchedSub = matchedService.subcategories.find(
      (sub) => sub.name.toLowerCase() === subcategoryName.toLowerCase()
    );
    if (!matchedSub) {
      errors.subcategoryName = 'Please select a valid subcategory for the chosen service.';
    }
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
    errors.eventDate = 'Please select a valid event date (YYYY-MM-DD).';
  } else if (eventDate < todayIso) {
    errors.eventDate = 'Event date cannot be in the past.';
  }

  if (eventLocation.length < 2 || eventLocation.length > 180) {
    errors.eventLocation = 'Please enter an event city or venue location.';
  }

  if (eventType.length < 2 || eventType.length > 100) {
    errors.eventType = 'Please specify the event type.';
  }

  const canonicalSubName =
    matchedService?.subcategories.find(
      (sub) => sub.name.toLowerCase() === subcategoryName.toLowerCase()
    )?.name ?? subcategoryName;

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      customerName,
      mobileNumber: normalizedMobile,
      email,
      mainServiceId: matchedService ? matchedService.id : '',
      subcategoryName: canonicalSubName,
      eventDate,
      eventLocation,
      eventType,
      description,
    },
  };
}

function nextReferenceSequence(existing: ServerEnquiryRecord[]): number {
  let maxSeq = existing.length;
  for (const item of existing) {
    const match = /-(\d{4,})$/.exec(item.referenceCode ?? '');
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (Number.isFinite(parsed) && parsed > maxSeq) {
        maxSeq = parsed;
      }
    }
  }
  return maxSeq + 1;
}

export function createServerEnquiryRecord(
  sanitized: EnquiryFormInput,
  services: ServiceCategory[],
  existing: ServerEnquiryRecord[],
  now: Date = new Date()
): ServerEnquiryRecord {
  const matchedService = services.find((s) => s.id === sanitized.mainServiceId);
  if (!matchedService) {
    throw new Error('Cannot create enquiry without a valid main service.');
  }

  const year = now.getFullYear();
  const seq = String(nextReferenceSequence(existing)).padStart(4, '0');
  const isoNow = now.toISOString();

  return {
    id: `enq-${now.getTime()}-${seq}`,
    referenceCode: `ASH-${year}-${seq}`,
    customerName: sanitized.customerName,
    mobileNumber: sanitized.mobileNumber,
    email: sanitized.email,
    mainServiceId: matchedService.id,
    mainServiceName: matchedService.name,
    subcategoryName: sanitized.subcategoryName,
    eventDate: sanitized.eventDate,
    eventLocation: sanitized.eventLocation,
    eventType: sanitized.eventType,
    description: sanitized.description,
    // Strict business rule: all incoming customer enquiries start as PENDING.
    status: 'PENDING',
    createdAtIso: isoNow,
    updatedAtIso: isoNow,
    adminNotes: '',
    internalQuoteNote: '',
  };
}

export function filterServerEnquiries(
  enquiries: ServerEnquiryRecord[],
  options: { status?: string; search?: string }
): ServerEnquiryRecord[] {
  const statusFilter = (options.status ?? '').trim().toUpperCase();
  const q = (options.search ?? '').trim().toLowerCase();

  return enquiries.filter((item) => {
    if (statusFilter && statusFilter !== 'ALL' && item.status !== statusFilter) {
      return false;
    }
    if (q) {
      const hay =
        `${item.referenceCode} ${item.customerName} ${item.mobileNumber} ${item.mainServiceName} ${item.subcategoryName} ${item.eventLocation} ${item.eventType}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}
