import type { BusinessContactConfig } from '../config/businessConfig';
import type {
  GalleryItem,
  ServiceCategory,
  ServiceId,
  SubcategoryItem,
} from '../data/servicesData';
import type { BookingStatus, SubmittedEnquiry } from '../utils/enquiryLogic';

const API_BASE_URL =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL
    ? String(import.meta.env.VITE_API_BASE_URL).replace(/\/$/, '')
    : '';

export interface AdminEnquiryRecord extends SubmittedEnquiry {
  adminNotes?: string;
  internalQuoteNote?: string;
  updatedAtIso?: string;
}

export interface BookingOverviewMetrics {
  total: number;
  pending: number;
  contacted: number;
  confirmed: number;
  completed: number;
  cancelled: number;
}

export interface AdminAuthStatus {
  requiresSetup: boolean;
  envPasscodeConfigured: boolean;
  authenticated: boolean;
}

function authHeaders(token: string): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

async function parseErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const body = (await res.json()) as { message?: string };
    return body.message || fallback;
  } catch {
    return fallback;
  }
}

export async function fetchAdminAuthStatus(token: string | null): Promise<AdminAuthStatus> {
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE_URL}/api/admin/auth/status`, { headers });
  if (!res.ok) {
    throw new Error('Unable to check admin authentication status.');
  }
  return (await res.json()) as AdminAuthStatus;
}

export async function setupFirstAdminPassword(password: string): Promise<{
  token: string;
  expiresAtIso: string;
}> {
  const res = await fetch(`${API_BASE_URL}/api/admin/auth/setup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Admin setup failed.'));
  }
  return (await res.json()) as { token: string; expiresAtIso: string };
}

export async function loginAdminWithPassword(password: string): Promise<{
  token: string;
  expiresAtIso: string;
}> {
  const res = await fetch(`${API_BASE_URL}/api/admin/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Sign in failed.'));
  }
  return (await res.json()) as { token: string; expiresAtIso: string };
}

export async function fetchAdminEnquiries(
  token: string,
  filters: { status?: string; search?: string } = {}
): Promise<{ enquiries: AdminEnquiryRecord[]; metrics: BookingOverviewMetrics }> {
  const params = new URLSearchParams();
  if (filters.status && filters.status !== 'ALL') params.set('status', filters.status);
  if (filters.search?.trim()) params.set('search', filters.search.trim());

  const query = params.toString() ? `?${params.toString()}` : '';
  const res = await fetch(`${API_BASE_URL}/api/admin/enquiries${query}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Failed to load enquiries.'));
  }
  return (await res.json()) as {
    enquiries: AdminEnquiryRecord[];
    metrics: BookingOverviewMetrics;
  };
}

export async function updateAdminEnquiry(
  token: string,
  id: string,
  payload: {
    status: BookingStatus;
    adminNotes?: string;
    internalQuoteNote?: string;
  }
): Promise<AdminEnquiryRecord> {
  const res = await fetch(`${API_BASE_URL}/api/enquiries/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Failed to update enquiry.'));
  }
  return (await res.json()) as AdminEnquiryRecord;
}

export async function deleteAdminEnquiry(token: string, id: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/enquiries/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Failed to delete enquiry.'));
  }
}

export async function createAdminService(
  token: string,
  payload: {
    name: string;
    shortTagline: string;
    description: string;
    imageSrc?: string;
  }
): Promise<ServiceCategory> {
  const res = await fetch(`${API_BASE_URL}/api/admin/services`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Failed to create service.'));
  }
  return (await res.json()) as ServiceCategory;
}

export async function updateAdminService(
  token: string,
  serviceId: ServiceId,
  payload: {
    name: string;
    shortTagline: string;
    description: string;
    imageSrc?: string;
  }
): Promise<ServiceCategory> {
  const res = await fetch(`${API_BASE_URL}/api/admin/services/${encodeURIComponent(serviceId)}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Failed to update service.'));
  }
  return (await res.json()) as ServiceCategory;
}

export async function deleteAdminService(token: string, serviceId: ServiceId): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/admin/services/${encodeURIComponent(serviceId)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Failed to delete service.'));
  }
}

export async function createAdminSubcategory(
  token: string,
  serviceId: ServiceId,
  payload: {
    name: string;
    description: string;
    suitabilityNote?: string;
  }
): Promise<SubcategoryItem> {
  const res = await fetch(
    `${API_BASE_URL}/api/admin/services/${encodeURIComponent(serviceId)}/subcategories`,
    {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    }
  );
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Failed to add subcategory.'));
  }
  return (await res.json()) as SubcategoryItem;
}

export async function updateAdminSubcategory(
  token: string,
  serviceId: ServiceId,
  subId: string,
  payload: {
    name: string;
    description: string;
    suitabilityNote?: string;
  }
): Promise<SubcategoryItem> {
  const res = await fetch(
    `${API_BASE_URL}/api/admin/services/${encodeURIComponent(serviceId)}/subcategories/${encodeURIComponent(subId)}`,
    {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    }
  );
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Failed to update subcategory.'));
  }
  return (await res.json()) as SubcategoryItem;
}

export async function deleteAdminSubcategory(
  token: string,
  serviceId: ServiceId,
  subId: string
): Promise<void> {
  const res = await fetch(
    `${API_BASE_URL}/api/admin/services/${encodeURIComponent(serviceId)}/subcategories/${encodeURIComponent(subId)}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Failed to delete subcategory.'));
  }
}

export async function createAdminGalleryItem(
  token: string,
  payload: {
    title: string;
    categoryId: ServiceId;
    subcategoryName: string;
    location: 'Amravati' | 'Yavatmal';
    caption: string;
    imageSrc?: string;
  }
): Promise<GalleryItem> {
  const res = await fetch(`${API_BASE_URL}/api/admin/gallery`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Failed to add gallery photo.'));
  }
  return (await res.json()) as GalleryItem;
}

export async function deleteAdminGalleryItem(token: string, id: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/admin/gallery/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Failed to remove gallery photo.'));
  }
}

export async function saveAdminBusinessConfig(
  token: string,
  payload: Partial<BusinessContactConfig>
): Promise<BusinessContactConfig> {
  const res = await fetch(`${API_BASE_URL}/api/admin/config`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Failed to save business settings.'));
  }
  return (await res.json()) as BusinessContactConfig;
}
