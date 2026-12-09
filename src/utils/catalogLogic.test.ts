import test from 'node:test';
import assert from 'node:assert/strict';
import { GALLERY_ITEMS, SERVICES_CATALOG } from '../data/servicesData';
import {
  filterGalleryAdvanced,
  groupGalleryByCategory,
  resolveServiceById,
  searchCatalog,
} from './catalogLogic';

test('searchCatalog matches subcategories like Mandap and Munja accurately', () => {
  const mandapResults = searchCatalog(SERVICES_CATALOG, 'Mandap');
  assert.ok(mandapResults.length >= 1);
  const flowerMatch = mandapResults.find((r) => r.service.id === 'flower-decoration');
  assert.ok(flowerMatch);
  assert.ok(flowerMatch.matchingSubcategories.some((s) => s.name === 'Mandap Decoration'));

  const munjaResults = searchCatalog(SERVICES_CATALOG, 'Munja');
  assert.equal(munjaResults.length, 1);
  assert.equal(munjaResults[0].service.id, 'special-occasions');
  assert.equal(munjaResults[0].matchingSubcategories[0].name, 'Munja / Wartabandh Ceremony');
});

test('searchCatalog returns full catalog when query is blank', () => {
  const all = searchCatalog(SERVICES_CATALOG, '   ');
  assert.equal(all.length, SERVICES_CATALOG.length);
});

test('filterGalleryAdvanced filters by category, location, and text query', () => {
  const yavatmalOnly = filterGalleryAdvanced(GALLERY_ITEMS, {
    category: 'all',
    location: 'Yavatmal',
  });
  assert.ok(yavatmalOnly.length >= 1);
  assert.ok(yavatmalOnly.every((item) => item.location === 'Yavatmal'));

  const rangoliYavatmal = filterGalleryAdvanced(GALLERY_ITEMS, {
    category: 'rangoli',
    location: 'Yavatmal',
  });
  assert.ok(rangoliYavatmal.every((item) => item.categoryId === 'rangoli' && item.location === 'Yavatmal'));

  const mandapOnly = filterGalleryAdvanced(GALLERY_ITEMS, {
    category: 'flower-decoration',
    location: 'all',
    subcategory: 'Mandap Decoration',
  });
  assert.ok(mandapOnly.length >= 1);
  assert.ok(mandapOnly.every((item) => item.subcategoryName === 'Mandap Decoration'));

  const noneMatch = filterGalleryAdvanced(GALLERY_ITEMS, {
    category: 'mehndi',
    location: 'Amravati',
    searchQuery: 'nonexistent-query-xyz',
  });
  assert.equal(noneMatch.length, 0);
});

test('groupGalleryByCategory organizes gallery photos by main service category', () => {
  const groups = groupGalleryByCategory(GALLERY_ITEMS, SERVICES_CATALOG);
  assert.equal(groups.length, 6);
  for (const group of groups) {
    assert.ok(group.items.every((item) => item.categoryId === group.service.id));
  }
});

test('resolveServiceById returns matching service or falls back safely to first service', () => {
  assert.equal(resolveServiceById(SERVICES_CATALOG, 'mehndi').id, 'mehndi');
  assert.equal(resolveServiceById(SERVICES_CATALOG, 'unknown').id, SERVICES_CATALOG[0].id);
});
