import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Maximize2, X } from 'lucide-react';
import type { GalleryItem, ServiceCategory, ServiceId } from '../data/servicesData';
import { filterGalleryAdvanced, groupGalleryByCategory } from '../utils/catalogLogic';
import { MediaFrame } from './ArtworkFallbacks';

interface GalleryPageProps {
  services: ServiceCategory[];
  gallery: GalleryItem[];
  initialCategoryId?: ServiceId | 'all';
  onEnquireAboutLook: (serviceId: ServiceId, subcategoryName: string) => void;
}

export function GalleryPage({
  services,
  gallery,
  initialCategoryId = 'all',
  onEnquireAboutLook,
}: GalleryPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<ServiceId | 'all'>(initialCategoryId);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all');
  const [selectedLocation, setSelectedLocation] = useState<'all' | 'Amravati' | 'Yavatmal'>('all');
  const [viewMode, setViewMode] = useState<'grouped' | 'grid'>('grouped');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  useEffect(() => {
    setSelectedCategory(initialCategoryId);
    setSelectedSubcategory('all');
  }, [initialCategoryId]);

  const activeService = useMemo(
    () =>
      selectedCategory === 'all'
        ? null
        : services.find((s) => s.id === selectedCategory) ?? null,
    [services, selectedCategory]
  );

  const activeSubcategoryObj = useMemo(() => {
    if (!activeService || selectedSubcategory === 'all') return null;
    return activeService.subcategories.find((s) => s.name === selectedSubcategory) ?? null;
  }, [activeService, selectedSubcategory]);

  const filteredItems = useMemo(
    () =>
      filterGalleryAdvanced(gallery, {
        category: selectedCategory,
        location: selectedLocation,
        subcategory: selectedCategory === 'all' ? 'all' : selectedSubcategory,
      }),
    [gallery, selectedCategory, selectedLocation, selectedSubcategory]
  );

  const groupedSections = useMemo(
    () => groupGalleryByCategory(filteredItems, services),
    [filteredItems, services]
  );

  const categoryTabs: Array<{ id: ServiceId | 'all'; label: string }> = [
    { id: 'all', label: 'All Categories' },
    ...services.map((service) => ({ id: service.id, label: service.name })),
  ];

  const handleSelectCategoryTab = (categoryId: ServiceId | 'all') => {
    setSelectedCategory(categoryId);
    setSelectedSubcategory('all');
  };

  const renderCard = (item: GalleryItem) => (
    <article
      key={item.id}
      className="group flex flex-col overflow-hidden rounded-xl border border-[#E8DCD8] bg-[#FFFDFB]"
    >
      <div className="relative aspect-[4/3] overflow-hidden border-b border-[#E8DCD8]">
        <MediaFrame
          imageSrc={item.imageSrc}
          artworkVariant={item.artworkVariant}
          alt={`${item.title} — ${item.categoryLabel} in ${item.location}`}
          fallbackTitle={item.title}
          imgClassName={`transition-transform duration-300 group-hover:scale-[1.03] ${item.imgFocalClass ?? ''}`}
        />
        <button
          type="button"
          onClick={() => setLightboxItem(item)}
          aria-label={`Inspect ${item.title}`}
          className="absolute right-3 bottom-3 inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#FFFDFB]/50 bg-[#24131D]/70 text-[#FFFDFB] backdrop-blur-xs hover:bg-[#24131D]/90"
        >
          <Maximize2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <p className="text-xs text-[#7A616D]">
            <span className="font-medium text-[#6B2748]">{item.categoryLabel}</span>
            <span aria-hidden="true"> · </span>
            <span>{item.subcategoryName}</span>
            <span aria-hidden="true"> · </span>
            <span>{item.location}</span>
          </p>
          <h3 className="mt-2 font-display text-2xl font-semibold text-[#2D1E26]">
            {item.title}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#523B46]">{item.caption}</p>
        </div>

        <div className="mt-4 border-t border-[#EAE0DC] pt-3">
          <button
            type="button"
            onClick={() => onEnquireAboutLook(item.categoryId, item.subcategoryName)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B2748] underline-offset-4 hover:underline whitespace-nowrap"
          >
            <span>Enquire About This Look</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );

  return (
    <div className="bg-[#FAF7F4] py-12 sm:py-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 border-b border-[#E8DCD8] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#8C4563]">
              ASH EVENTS · Event Photography &amp; Subcategories Gallery
            </p>
            <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#2D1E26] text-balance">
              {activeService
                ? `${activeService.name} Gallery & Subcategories`
                : 'Decorations & Bridal Looks Organized by Category'}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#523B46]">
              {activeService
                ? activeService.description
                : 'Browse balloon arches, fresh-flower mandaps, Sanskar Bharti rangoli, bridal mehndi, and wedding looks across Amravati and Yavatmal.'}
            </p>
          </div>

          {/* Location + View Mode Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-lg border border-[#E8DCD8] bg-[#FFFDFB] p-1" role="group" aria-label="Filter gallery by city">
              {(['all', 'Amravati', 'Yavatmal'] as const).map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setSelectedLocation(loc)}
                  aria-pressed={selectedLocation === loc}
                  className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    selectedLocation === loc
                      ? 'bg-[#6B2748] text-[#FFFDFB]'
                      : 'text-[#523B46] hover:text-[#2D1E26]'
                  }`}
                >
                  {loc === 'all' ? 'All Cities' : loc}
                </button>
              ))}
            </div>

            {selectedCategory === 'all' && (
              <div className="flex items-center gap-1 rounded-lg border border-[#E8DCD8] bg-[#FFFDFB] p-1" role="group" aria-label="Gallery layout mode">
                <button
                  type="button"
                  onClick={() => setViewMode('grouped')}
                  aria-pressed={viewMode === 'grouped'}
                  className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    viewMode === 'grouped'
                      ? 'bg-[#4A1C33] text-[#FFFDFB]'
                      : 'text-[#523B46] hover:text-[#2D1E26]'
                  }`}
                >
                  By Category
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-pressed={viewMode === 'grid'}
                  className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    viewMode === 'grid'
                      ? 'bg-[#4A1C33] text-[#FFFDFB]'
                      : 'text-[#523B46] hover:text-[#2D1E26]'
                  }`}
                >
                  All Grid
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="mt-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#E8DCD8] pb-4"
        >
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter gallery by service category">
            {categoryTabs.map((tab) => {
              const isActive = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectCategoryTab(tab.id)}
                  className={`min-h-[40px] rounded-md px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#6B2748] text-[#FFFDFB]'
                      : 'border border-[#E8DCD8] bg-[#FFFDFB] text-[#4A323D] hover:bg-[#F5E7E3]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <p className="text-sm text-[#5E4753] tabular-nums">
            Showing {filteredItems.length} of {gallery.length} setups
          </p>
        </div>

        {/* Subcategories Explorer Panel when a specific service category is open */}
        {activeService && (
          <section
            id="gallery-subcategories-panel"
            aria-label={`${activeService.name} subcategories`}
            className="mt-6 rounded-2xl border border-[#DFC9C4] bg-[#FFFDFB] p-6"
          >
            <div className="flex flex-col gap-3 border-b border-[#EAE0DC] pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold text-[#8C4563]">
                  {activeService.editorialNumber}. {activeService.name} · {activeService.subcategories.length} Subcategories
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#2D1E26]">
                  Explore {activeService.name} Subcategories
                </h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  onEnquireAboutLook(
                    activeService.id,
                    activeSubcategoryObj?.name ?? activeService.subcategories[0]?.name ?? ''
                  )
                }
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md bg-[#6B2748] px-4 py-2 text-sm font-medium text-[#FFFDFB] hover:bg-[#531C37] whitespace-nowrap shrink-0"
              >
                <span>
                  Request Quote{activeSubcategoryObj ? ` for ${activeSubcategoryObj.name}` : ''}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <button
                type="button"
                onClick={() => setSelectedSubcategory('all')}
                aria-pressed={selectedSubcategory === 'all'}
                className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors ${
                  selectedSubcategory === 'all'
                    ? 'border-[#6B2748] bg-[#FBF1EE]'
                    : 'border-[#E8DCD8] bg-[#FAF7F4] hover:border-[#C9A4B3]'
                }`}
              >
                <span className="text-xs font-semibold text-[#8C4563]">All Options</span>
                <span className="mt-1 font-display text-xl font-semibold text-[#2D1E26]">
                  All {activeService.name}
                </span>
                <span className="mt-1 text-xs leading-relaxed text-[#523B46]">
                  View every {activeService.name.toLowerCase()} photograph and inspiration look.
                </span>
              </button>

              {activeService.subcategories.map((sub) => {
                const isSubSelected = selectedSubcategory === sub.name;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setSelectedSubcategory(sub.name)}
                    aria-pressed={isSubSelected}
                    className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors ${
                      isSubSelected
                        ? 'border-[#6B2748] bg-[#FBF1EE]'
                        : 'border-[#E8DCD8] bg-[#FAF7F4] hover:border-[#C9A4B3]'
                    }`}
                  >
                    <span className="text-xs font-medium text-[#7A616D]">
                      {sub.suitabilityNote}
                    </span>
                    <span className="mt-1 font-display text-xl font-semibold text-[#2D1E26]">
                      {sub.name}
                    </span>
                    <span className="mt-1 text-xs leading-relaxed text-[#523B46]">
                      {sub.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Gallery Body */}
        {filteredItems.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[#E8DCD8] bg-[#FFFDFB] p-10 text-center">
            <p className="font-display text-2xl font-semibold text-[#2D1E26]">
              {activeSubcategoryObj
                ? `Custom ${activeSubcategoryObj.name} Designs Available on Request`
                : 'No setups match the selected category and city'}
            </p>
            <p className="mx-auto mt-2 max-w-lg text-sm text-[#5E4753]">
              {activeSubcategoryObj
                ? `No sample photo is tagged specifically under ${activeSubcategoryObj.name} for this filter yet. Request a customised moodboard and quote directly, or view all ${activeService?.name} photos.`
                : 'Try resetting your city or category filter to browse our curated portfolio.'}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              {activeService && activeSubcategoryObj && (
                <button
                  type="button"
                  onClick={() => onEnquireAboutLook(activeService.id, activeSubcategoryObj.name)}
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md bg-[#6B2748] px-5 py-2 text-sm font-medium text-[#FFFDFB]"
                >
                  <span>Enquire for {activeSubcategoryObj.name}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (selectedSubcategory !== 'all') {
                    setSelectedSubcategory('all');
                  } else {
                    setSelectedCategory('all');
                    setSelectedLocation('all');
                  }
                }}
                className="inline-flex min-h-[42px] items-center justify-center rounded-md border border-[#D8C4C0] bg-[#FAF7F4] px-5 py-2 text-sm font-medium text-[#4A1C33]"
              >
                {selectedSubcategory !== 'all'
                  ? `Show All ${activeService?.name ?? ''} Photos`
                  : 'Reset Gallery Filters'}
              </button>
            </div>
          </div>
        ) : viewMode === 'grouped' && selectedCategory === 'all' ? (
          <div className="mt-10 space-y-12">
            {groupedSections.map(({ service, items }) => (
              <section key={service.id} aria-labelledby={`gallery-group-${service.id}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E8DCD8] pb-3">
                  <div>
                    <p className="text-xs font-medium text-[#8C4563]">
                      {service.editorialNumber}. Category
                    </p>
                    <h2
                      id={`gallery-group-${service.id}`}
                      className="font-display text-2xl sm:text-3xl font-semibold text-[#2D1E26]"
                    >
                      {service.name}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectCategoryTab(service.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B2748] underline-offset-4 hover:underline tabular-nums"
                  >
                    <span>
                      Explore {service.subcategories.length} Subcategories · {items.length}{' '}
                      {items.length === 1 ? 'photograph' : 'photographs'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div
                  className={`mt-5 grid grid-cols-1 gap-6 ${
                    items.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'
                  }`}
                >
                  {items.map(renderCard)}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map(renderCard)}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1218]/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-page-lightbox-title"
        >
          <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-[#E8DCD8] bg-[#FFFDFB]">
            <div className="flex items-center justify-between border-b border-[#E8DCD8] px-6 py-4">
              <div>
                <p className="text-xs text-[#7A616D]">
                  {lightboxItem.categoryLabel} · {lightboxItem.subcategoryName} · {lightboxItem.location}
                </p>
                <h3 id="gallery-page-lightbox-title" className="font-display text-2xl font-semibold text-[#2D1E26]">
                  {lightboxItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close photo preview"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E8DCD8] text-[#4A1C33] hover:bg-[#FBF1EE]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="aspect-[16/10] w-full bg-[#FAF7F4]">
              <MediaFrame
                imageSrc={lightboxItem.imageSrc}
                artworkVariant={lightboxItem.artworkVariant}
                alt={lightboxItem.title}
                fallbackTitle={lightboxItem.title}
              />
            </div>

            <div className="flex flex-col gap-4 border-t border-[#E8DCD8] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm leading-relaxed text-[#523B46]">{lightboxItem.caption}</p>
              <button
                type="button"
                onClick={() => {
                  const chosen = lightboxItem;
                  setLightboxItem(null);
                  onEnquireAboutLook(chosen.categoryId, chosen.subcategoryName);
                }}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#6B2748] px-5 py-2.5 text-sm font-medium text-[#FFFDFB] hover:bg-[#531C37] whitespace-nowrap shrink-0"
              >
                <span>Request Quote</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
