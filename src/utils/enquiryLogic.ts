import { SERVICES_CATALOG, type GalleryItem, type ServiceId, type SubcategoryItem } from '../data/servicesData.ts';

export type BookingStatus = 'PENDING' | 'CONTACTED' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';

export interface EnquiryFormInput {
  customerName: string;
  mobileNumber: string;
  email: string;
  mainServiceId: ServiceId | '';
  subcategoryName: string;
  eventDate: string;
  eventLocation: string;
  eventType: string;
  description: string;
}

export interface SubmittedEnquiry {
  id: string;
  referenceCode: string;
  customerName: string;
  mobileNumber: string;
  email: string;
  mainServiceId: ServiceId;
  mainServiceName: string;
  subcategoryName: string;
  eventDate: string;
  eventLocation: string;
  eventType: string;
  description: string;
  status: BookingStatus;
  createdAtIso: string;
}

export type EnquiryValidationErrors = Partial<Record<keyof EnquiryFormInput, string>>;

export function getSubcategoriesForService(serviceId: ServiceId | ''): SubcategoryItem[] {
  if (!serviceId) return [];
  const found = SERVICES_CATALOG.find((service) => service.id === serviceId);
  return found ? found.subcategories : [];
}

export function getServiceNameById(serviceId: ServiceId | ''): string {
  if (!serviceId) return '';
  return SERVICES_CATALOG.find((service) => service.id === serviceId)?.name ?? '';
}

export function normalizeIndianMobile(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

export function validateEnquiryForm(
  input: EnquiryFormInput,
  todayIso: string = new Date().toISOString().slice(0, 10)
): EnquiryValidationErrors {
  const errors: EnquiryValidationErrors = {};

  if (!input.customerName.trim() || input.customerName.trim().length < 2) {
    errors.customerName = 'Please enter your full name (at least 2 characters).';
  }

  const normalizedMobile = normalizeIndianMobile(input.mobileNumber);
  if (!/^[6-9]\d{9}$/.test(normalizedMobile)) {
    errors.mobileNumber = 'Please enter a valid 10-digit Indian mobile number.';
  }

  const trimmedEmail = input.email.trim();
  if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address or leave this field blank.';
  }

  if (!input.mainServiceId) {
    errors.mainServiceId = 'Please select a main service.';
  } else {
    const validSubs = getSubcategoriesForService(input.mainServiceId);
    if (!input.subcategoryName || !validSubs.some((sub) => sub.name === input.subcategoryName)) {
      errors.subcategoryName = 'Please select a subcategory for the chosen service.';
    }
  }

  if (!input.eventDate) {
    errors.eventDate = 'Please select your preferred event date.';
  } else if (input.eventDate < todayIso) {
    errors.eventDate = 'Event date cannot be in the past.';
  }

  if (!input.eventLocation.trim() || input.eventLocation.trim().length < 2) {
    errors.eventLocation = 'Please specify your city or venue location (e.g., Amravati or Yavatmal).';
  }

  if (!input.eventType.trim()) {
    errors.eventType = 'Please select or enter the event type.';
  }

  return errors;
}

export function createPendingEnquiry(
  input: EnquiryFormInput,
  existingCount: number,
  now: Date = new Date()
): SubmittedEnquiry {
  if (!input.mainServiceId) {
    throw new Error('Cannot create enquiry without a main service selected.');
  }

  const year = now.getFullYear();
  const sequence = String(existingCount + 1).padStart(4, '0');
  const normalizedMobile = normalizeIndianMobile(input.mobileNumber);

  return {
    id: `enq-${now.getTime()}-${sequence}`,
    referenceCode: `ASH-${year}-${sequence}`,
    customerName: input.customerName.trim(),
    mobileNumber: normalizedMobile,
    email: input.email.trim(),
    mainServiceId: input.mainServiceId,
    mainServiceName: getServiceNameById(input.mainServiceId),
    subcategoryName: input.subcategoryName.trim(),
    eventDate: input.eventDate,
    eventLocation: input.eventLocation.trim(),
    eventType: input.eventType.trim(),
    description: input.description.trim(),
    // Enquiries submitted by customers must NEVER auto-confirm; admin reviews & confirms.
    status: 'PENDING',
    createdAtIso: now.toISOString(),
  };
}

export function sanitizeWhatsAppDigits(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return `91${digits}`;
  }
  if (digits.length >= 10 && digits.length <= 15) {
    return digits;
  }
  return '';
}

export function formatWhatsAppEnquiryMessage(details: {
  customerName?: string;
  mainServiceName?: string;
  subcategoryName?: string;
  eventDate?: string;
  eventLocation?: string;
  eventType?: string;
  description?: string;
}): string {
  const lines = [
    'Hello ASH EVENTS,',
    'I would like to request a customised quote for my upcoming event:',
  ];

  if (details.customerName?.trim()) lines.push(`Name: ${details.customerName.trim()}`);
  if (details.mainServiceName?.trim()) lines.push(`Service: ${details.mainServiceName.trim()}`);
  if (details.subcategoryName?.trim()) lines.push(`Subcategory: ${details.subcategoryName.trim()}`);
  if (details.eventType?.trim()) lines.push(`Event Type: ${details.eventType.trim()}`);
  if (details.eventDate?.trim()) lines.push(`Event Date: ${details.eventDate.trim()}`);
  if (details.eventLocation?.trim()) lines.push(`Location: ${details.eventLocation.trim()}`);
  if (details.description?.trim()) lines.push(`Requirements: ${details.description.trim()}`);

  lines.push('Please share availability and quotation details.');
  return lines.join('\n');
}

export function buildWhatsAppUrl(rawPhoneNumber: string, message: string): string | null {
  const cleanDigits = sanitizeWhatsAppDigits(rawPhoneNumber);
  if (!cleanDigits) return null;
  const encoded = encodeURIComponent(message.trim());
  return `https://wa.me/${cleanDigits}?text=${encoded}`;
}

export function filterGalleryItems(
  items: GalleryItem[],
  category: ServiceId | 'all'
): GalleryItem[] {
  if (category === 'all') return items;
  return items.filter((item) => item.categoryId === category);
}

const ENQUIRY_STORAGE_KEY = 'ash_events_enquiries_v1';

export function loadSavedEnquiries(): SubmittedEnquiry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ENQUIRY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SubmittedEnquiry[]) : [];
  } catch {
    return [];
  }
}

export function saveEnquiries(enquiries: SubmittedEnquiry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ENQUIRY_STORAGE_KEY, JSON.stringify(enquiries));
  } catch {
    // Ignore storage quota errors cleanly
  }
}
