import type { GalleryItem, ServiceCategory, ServiceId, SubcategoryItem } from '../data/servicesData.ts';

export interface CatalogSearchResult {
  service: ServiceCategory;
  matchingSubcategories: SubcategoryItem[];
  serviceMatchedDirectly: boolean;
}

export interface GalleryFilterCriteria {
  category: ServiceId | 'all';
  location: 'all' | 'Amravati' | 'Yavatmal';
  subcategory?: string;
  searchQuery?: string;
}

export function resolveServiceById(
  services: ServiceCategory[],
  serviceId: string | undefined
): ServiceCategory {
  if (!serviceId) return services[0];
  return services.find((s) => s.id === serviceId) ?? services[0];
}

export function searchCatalog(
  services: ServiceCategory[],
  rawQuery: string
): CatalogSearchResult[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) {
    return services.map((service) => ({
      service,
      matchingSubcategories: service.subcategories,
      serviceMatchedDirectly: true,
    }));
  }

  const results: CatalogSearchResult[] = [];
  for (const service of services) {
    const serviceMatchedDirectly =
      service.name.toLowerCase().includes(query) ||
      service.shortTagline.toLowerCase().includes(query) ||
      service.description.toLowerCase().includes(query);

    const matchingSubcategories = service.subcategories.filter(
      (sub) =>
        sub.name.toLowerCase().includes(query) ||
        sub.description.toLowerCase().includes(query)
    );

    if (serviceMatchedDirectly || matchingSubcategories.length > 0) {
      results.push({
        service,
        matchingSubcategories: serviceMatchedDirectly && matchingSubcategories.length === 0
          ? service.subcategories
          : matchingSubcategories,
        serviceMatchedDirectly,
      });
    }
  }
  return results;
}

export function filterGalleryAdvanced(
  items: GalleryItem[],
  criteria: GalleryFilterCriteria
): GalleryItem[] {
  const q = (criteria.searchQuery ?? '').trim().toLowerCase();
  const sub = (criteria.subcategory ?? '').trim().toLowerCase();
  return items.filter((item) => {
    if (criteria.category !== 'all' && item.categoryId !== criteria.category) {
      return false;
    }
    if (criteria.location !== 'all' && item.location !== criteria.location) {
      return false;
    }
    if (sub && sub !== 'all' && item.subcategoryName.toLowerCase() !== sub) {
      return false;
    }
    if (q) {
      const hay = `${item.title} ${item.categoryLabel} ${item.subcategoryName} ${item.caption} ${item.location}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export interface GroupedGallerySection {
  service: ServiceCategory;
  items: GalleryItem[];
}

export function groupGalleryByCategory(
  items: GalleryItem[],
  services: ServiceCategory[]
): GroupedGallerySection[] {
  return services
    .map((service) => ({
      service,
      items: items.filter((item) => item.categoryId === service.id),
    }))
    .filter((group) => group.items.length > 0);
}
