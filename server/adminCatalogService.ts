import type { ServiceCategory, ServiceId, SubcategoryItem } from '../src/data/servicesData.ts';
import type { ServerEnquiryRecord } from './store.ts';

export interface BookingOverviewMetrics {
  total: number;
  pending: number;
  contacted: number;
  confirmed: number;
  completed: number;
  cancelled: number;
}

export function computeBookingMetrics(
  enquiries: ReadonlyArray<Pick<ServerEnquiryRecord, 'status'>>
): BookingOverviewMetrics {
  const metrics: BookingOverviewMetrics = {
    total: enquiries.length,
    pending: 0,
    contacted: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
  };

  for (const item of enquiries) {
    if (item.status === 'PENDING') metrics.pending += 1;
    else if (item.status === 'CONTACTED') metrics.contacted += 1;
    else if (item.status === 'CONFIRMED') metrics.confirmed += 1;
    else if (item.status === 'COMPLETED') metrics.completed += 1;
    else if (item.status === 'CANCELLED') metrics.cancelled += 1;
  }

  return metrics;
}

export function slugifyIdentifier(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export function createUniqueServiceId(
  name: string,
  existing: ReadonlyArray<ServiceCategory>
): ServiceId {
  const base = slugifyIdentifier(name) || `service-${existing.length + 1}`;
  let candidate = base;
  let counter = 2;
  while (existing.some((s) => s.id === candidate)) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  return candidate as ServiceId;
}

export function createUniqueSubcategoryId(
  name: string,
  existing: ReadonlyArray<SubcategoryItem>
): string {
  const base = slugifyIdentifier(name) || `option-${existing.length + 1}`;
  let candidate = base;
  let counter = 2;
  while (existing.some((sub) => sub.id === candidate)) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  return candidate;
}

export function buildCustomerWhatsAppReply(
  enquiry: Pick<
    ServerEnquiryRecord,
    | 'customerName'
    | 'referenceCode'
    | 'mainServiceName'
    | 'subcategoryName'
    | 'eventDate'
    | 'eventLocation'
    | 'internalQuoteNote'
  >
): string {
  const lines = [
    `Namaste ${enquiry.customerName},`,
    `Thank you for contacting ASH EVENTS regarding your ${enquiry.mainServiceName} (${enquiry.subcategoryName}) enquiry for ${enquiry.eventDate} in ${enquiry.eventLocation}.`,
    `Reference: ${enquiry.referenceCode}`,
  ];
  if (enquiry.internalQuoteNote?.trim()) {
    lines.push(`Quotation Summary: ${enquiry.internalQuoteNote.trim()}`);
  } else {
    lines.push('We have reviewed your requirements and would be delighted to share a customised quotation.');
  }
  lines.push('— ASH EVENTS · Amravati & Yavatmal');
  return lines.join('\n');
}
