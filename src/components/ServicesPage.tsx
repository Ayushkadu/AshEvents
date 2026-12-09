import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Maximize2, MessageCircle, Search, X } from 'lucide-react';
import type { GalleryItem, ServiceCategory, ServiceId } from '../data/servicesData';
import { resolveServiceById, searchCatalog } from '../utils/catalogLogic';
import { MediaFrame } from './ArtworkFallbacks';

interface ServicesPageProps {
  services: ServiceCategory[];
  gallery: GalleryItem[];
  initialServiceId?: ServiceId;
  onSelectForEnquiry: (serviceId: ServiceId, subcategoryName?: string) => void;
  onSelectForWhatsApp: (serviceId: ServiceId, subcategoryName?: string) => void;
}

export function ServicesPage({
  services,
  gallery,
  initialServiceId,
  onSelectForEnquiry,
  onSelectForWhatsApp,
}: ServicesPageProps) {
  const [selectedServiceId, setSelectedServiceId] = useState<ServiceId>(
    initialServiceId ?? services[0]?.id ?? 'flower-decoration'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  useEffect(() => {
    if (initialServiceId) {
      setSelectedServiceId(initialServiceId);
    }
  }, [initialServiceId]);

  const searchResults = useMemo(
    () => searchCatalog(services, searchQuery),
    [services, searchQuery]
  );

  const activeService = useMemo(
    () => resolveServiceById(services, selectedServiceId),
    [services, selectedServiceId]
  );

  const activeSearchEntry = searchResults.find((r) => r.service.id === activeService.id);
  const displayedSubcategories = searchQuery.trim()
    ? activeSearchEntry?.matchingSubcategories ?? []
    : activeService.subcategories;

  const categoryPhotos = useMemo(
    () => gallery.filter((item) => item.categoryId === activeService.id),
    [gallery, activeService.id]
  );

  const handleSelectService = (id: ServiceId) => {
    setSelectedServiceId(id);
  };

  return (
    <div className="bg-[#FAF7F4] py-12 sm:py-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Page Header + Live Service Search */}
        <div className="flex flex-col gap-6 border-b border-[#E8DCD8] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#8C4563]">
              ASH EVENTS · Services &amp; Subcategories
            </p>
            <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#2D1E26] text-balance">
              Explore Every Celebration Service
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#523B46]">
              Choose a main service to inspect all subcategories, venue suitability, and matching setup photography across Amravati and Yavatmal. Pricing is shared via personalised quotation.
            </p>
          </div>

          <div className="w-full max-w-md">
            <label htmlFor="service-search-input" className="block text-xs font-medium text-[#5E4753]">
              Search Services or Subcategories
            </label>
            <div className="relative mt-1.5">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7A616D]"
                aria-hidden="true"
              />
              <input
                id="service-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchQuery(val);
                  const matched = searchCatalog(services, val);
                  if (matched.length > 0 && !matched.some((m) => m.service.id === selectedServiceId)) {
                    setSelectedServiceId(matched[0].service.id);
                  }
                }}
                placeholder="Try Mandap, Munja, Arabic, Birthday..."
                className="min-h-[44px] w-full rounded-lg border border-[#D8C4C0] bg-[#FFFDFB] py-2 pr-10 pl-10 text-sm text-[#2D1E26] focus:border-[#6B2748] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear service search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#7A616D] hover:text-[#4A1C33]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Main Services Selector Strip */}
        {searchResults.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-[#E8DCD8] bg-[#FFFDFB] p-10 text-center">
            <p className="font-display text-2xl font-semibold text-[#2D1E26]">
              No matching service or subcategory found
            </p>
            <p className="mt-2 text-sm text-[#5E4753]">
              Try searching for Balloon, Flower, Mandap, Rangoli, Mehndi, Bridal, or Vastu Shanti.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-md bg-[#6B2748] px-5 py-2 text-sm font-medium text-[#FFFDFB]"
            >
              Show All 6 Services
            </button>
          </div>
        ) : (
          <>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {searchResults.map(({ service, matchingSubcategories }) => {
                const isSelected = service.id === activeService.id;
                return (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => handleSelectService(service.id)}
                    aria-pressed={isSelected}
                    className={`flex items-center gap-4 rounded-xl border p-4 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B2748] ${
                      isSelected
                        ? 'border-[#6B2748] bg-[#FBF1EE]'
                        : 'border-[#E8DCD8] bg-[#FFFDFB] hover:border-[#C9A4B3]'
                    }`}
                  >
                    <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg border border-[#E8DCD8]">
                      <MediaFrame
                        imageSrc={service.imageSrc}
                        artworkVariant={service.artworkVariant}
                        alt={service.imageAlt}
                        fallbackTitle={service.name}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-[#8C4563] tabular-nums">
                        {service.editorialNumber} · {matchingSubcategories.length}{' '}
                        {matchingSubcategories.length === 1 ? 'subcategory' : 'subcategories'}
                      </p>
                      <h2 className="mt-0.5 font-display text-xl font-semibold text-[#2D1E26] truncate">
                        {service.name}
                      </h2>
                      <p className="mt-0.5 text-xs text-[#5E4753] line-clamp-2">
                        {service.shortTagline}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Service Showcase + Subcategories */}
            <div className="mt-10 rounded-2xl border border-[#E5D3CE] bg-[#FFFDFB] p-6 sm:p-8 lg:p-10">
              <div className="grid grid-cols-1 gap-8 border-b border-[#E8DCD8] pb-8 lg:grid-cols-12 lg:items-center">
                <div className="aspect-[16/10] overflow-hidden rounded-xl border border-[#E8DCD8] lg:col-span-5">
                  <MediaFrame
                    imageSrc={activeService.imageSrc}
                    artworkVariant={activeService.artworkVariant}
                    alt={activeService.imageAlt}
                    fallbackTitle={activeService.name}
                  />
                </div>

                <div className="lg:col-span-7">
                  <p className="text-xs font-semibold text-[#8C4563]">
                    {activeService.editorialNumber}. Active Service · Enquiry for Price
                  </p>
                  <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#2D1E26]">
                    {activeService.name}
                  </h2>
                  <p className="mt-2 text-base font-medium text-[#6B2748]">
                    {activeService.shortTagline}
                  </p>
                  <p className="mt-3 text-base leading-relaxed text-[#523B46]">
                    {activeService.description}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        onSelectForEnquiry(
                          activeService.id,
                          displayedSubcategories[0]?.name ?? activeService.subcategories[0]?.name
                        )
                      }
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#6B2748] px-5 py-2.5 text-sm font-semibold text-[#FFFDFB] hover:bg-[#531C37] whitespace-nowrap"
                    >
                      <span>Request Quote for {activeService.name}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onSelectForWhatsApp(
                          activeService.id,
                          displayedSubcategories[0]?.name ?? activeService.subcategories[0]?.name
                        )
                      }
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#D8C4C0] bg-[#FAF7F4] px-5 py-2.5 text-sm font-medium text-[#4A1C33] hover:bg-[#F5E7E3] whitespace-nowrap"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>WhatsApp Enquiry</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Dynamic Subcategories Grid */}
              <div className="mt-8">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-2xl font-semibold text-[#2D1E26]">
                    {activeService.name} Subcategories
                  </h3>
                  <p className="text-xs text-[#7A616D] tabular-nums">
                    Showing {displayedSubcategories.length} options · Customised Quotations Only
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {displayedSubcategories.map((sub) => (
                    <div
                      key={sub.id}
                      className="flex flex-col justify-between rounded-xl border border-[#E8DCD8] bg-[#FAF7F4] p-5"
                    >
                      <div>
                        <p className="text-xs font-medium text-[#7A616D]">
                          {sub.suitabilityNote}
                        </p>
                        <h4 className="mt-1 font-display text-xl font-semibold text-[#2D1E26]">
                          {sub.name}
                        </h4>
                        <p className="mt-2 text-sm leading-relaxed text-[#523B46]">
                          {sub.description}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#E8DCD8] pt-3.5">
                        <button
                          type="button"
                          onClick={() => onSelectForEnquiry(activeService.id, sub.name)}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B2748] underline-offset-4 hover:underline whitespace-nowrap"
                        >
                          <span>Request Quote</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectForWhatsApp(activeService.id, sub.name)}
                          aria-label={`WhatsApp quote for ${sub.name}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#D8C4C0] bg-[#FFFDFB] text-[#4A1C33] hover:bg-[#F5E7E3]"
                        >
                          <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Category-Specific Photographs */}
              {categoryPhotos.length > 0 && (
                <div className="mt-10 border-t border-[#E8DCD8] pt-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-2xl font-semibold text-[#2D1E26]">
                      {activeService.name} Photographs
                    </h3>
                    <p className="text-xs text-[#7A616D]">
                      Amravati &amp; Yavatmal Setups
                    </p>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {categoryPhotos.map((photo) => (
                      <article
                        key={photo.id}
                        className="overflow-hidden rounded-xl border border-[#E8DCD8] bg-[#FAF7F4]"
                      >
                        <div className="relative aspect-[16/10] overflow-hidden border-b border-[#E8DCD8]">
                          <MediaFrame
                            imageSrc={photo.imageSrc}
                            artworkVariant={photo.artworkVariant}
                            alt={`${photo.title} — ${photo.subcategoryName}`}
                            fallbackTitle={photo.title}
                            imgClassName={photo.imgFocalClass ?? ''}
                          />
                          <button
                            type="button"
                            onClick={() => setLightboxItem(photo)}
                            aria-label={`Inspect ${photo.title}`}
                            className="absolute right-3 bottom-3 inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#FFFDFB]/50 bg-[#24131D]/70 text-[#FFFDFB] hover:bg-[#24131D]/90"
                          >
                            <Maximize2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="p-5">
                          <p className="text-xs text-[#7A616D]">
                            {photo.subcategoryName} · {photo.location}
                          </p>
                          <h4 className="mt-1 font-display text-xl font-semibold text-[#2D1E26]">
                            {photo.title}
                          </h4>
                          <p className="mt-1.5 text-sm leading-relaxed text-[#523B46]">
                            {photo.caption}
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              onSelectForEnquiry(photo.categoryId, photo.subcategoryName)
                            }
                            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B2748] underline-offset-4 hover:underline"
                          >
                            <span>Enquire for This Setup</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1218]/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="services-lightbox-title"
        >
          <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-[#E8DCD8] bg-[#FFFDFB]">
            <div className="flex items-center justify-between border-b border-[#E8DCD8] px-6 py-4">
              <div>
                <p className="text-xs text-[#7A616D]">
                  {lightboxItem.categoryLabel} · {lightboxItem.subcategoryName} · {lightboxItem.location}
                </p>
                <h3 id="services-lightbox-title" className="font-display text-2xl font-semibold text-[#2D1E26]">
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
                  onSelectForEnquiry(chosen.categoryId, chosen.subcategoryName);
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
