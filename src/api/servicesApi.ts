import {
  GALLERY_ITEMS,
  SERVICES_CATALOG,
  type GalleryItem,
  type ServiceCategory,
} from '../data/servicesData';

/**
 * REST Data Access Layer for Services & Gallery.
 * Defaults to same-origin `/api/services` and `/api/gallery` served by Express (`server.ts`),
 * or connects to an external Spring Boot server when `VITE_API_BASE_URL` is configured.
 */
const API_BASE_URL =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL
    ? String(import.meta.env.VITE_API_BASE_URL).replace(/\/$/, '')
    : '';

export interface CatalogDataSnapshot {
  services: ServiceCategory[];
  gallery: GalleryItem[];
  source: 'remote-api' | 'local-catalog';
}

export async function fetchCatalogData(): Promise<CatalogDataSnapshot> {
  try {
    const [servicesRes, galleryRes] = await Promise.all([
      fetch(`${API_BASE_URL}/api/services`),
      fetch(`${API_BASE_URL}/api/gallery`),
    ]);

    if (!servicesRes.ok || !galleryRes.ok) {
      throw new Error('Backend catalog endpoint returned non-OK status');
    }

    const services = (await servicesRes.json()) as ServiceCategory[];
    const gallery = (await galleryRes.json()) as GalleryItem[];

    return {
      services: Array.isArray(services) && services.length > 0 ? services : SERVICES_CATALOG,
      gallery: Array.isArray(gallery) && gallery.length > 0 ? gallery : GALLERY_ITEMS,
      source: 'remote-api',
    };
  } catch {
    return {
      services: SERVICES_CATALOG,
      gallery: GALLERY_ITEMS,
      source: 'local-catalog',
    };
  }
}
