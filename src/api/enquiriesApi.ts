import type { BusinessContactConfig } from '../config/businessConfig';
import type {
  EnquiryFormInput,
  EnquiryValidationErrors,
  SubmittedEnquiry,
} from '../utils/enquiryLogic';

const API_BASE_URL =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL
    ? String(import.meta.env.VITE_API_BASE_URL).replace(/\/$/, '')
    : '';

export class EnquiryApiValidationError extends Error {
  fieldErrors: EnquiryValidationErrors;

  constructor(message: string, fieldErrors: EnquiryValidationErrors = {}) {
    super(message);
    this.name = 'EnquiryApiValidationError';
    this.fieldErrors = fieldErrors;
  }
}

export async function fetchEnquiriesFromApi(): Promise<SubmittedEnquiry[] | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/enquiries`);
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data) ? (data as SubmittedEnquiry[]) : null;
  } catch {
    return null;
  }
}

export async function submitEnquiryToApi(input: EnquiryFormInput): Promise<SubmittedEnquiry> {
  const res = await fetch(`${API_BASE_URL}/api/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (res.status === 400) {
    const payload = (await res.json().catch(() => ({}))) as {
      message?: string;
      errors?: EnquiryValidationErrors;
    };
    throw new EnquiryApiValidationError(
      payload.message ?? 'Please review the highlighted enquiry fields.',
      payload.errors ?? {}
    );
  }

  if (!res.ok) {
    throw new Error('Unable to save your enquiry right now. Please try again.');
  }

  return (await res.json()) as SubmittedEnquiry;
}

export async function fetchBusinessConfigFromApi(): Promise<BusinessContactConfig | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/config`);
    if (!res.ok) return null;
    return (await res.json()) as BusinessContactConfig;
  } catch {
    return null;
  }
}

export async function saveBusinessConfigToApi(
  partial: Partial<BusinessContactConfig>
): Promise<BusinessContactConfig> {
  const res = await fetch(`${API_BASE_URL}/api/config`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(partial),
  });

  if (!res.ok) {
    const payload = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(payload.message ?? 'Failed to save business settings.');
  }

  return (await res.json()) as BusinessContactConfig;
}
