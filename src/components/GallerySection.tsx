import { useMemo, useState } from 'react';
import { ArrowRight, Maximize2, X } from 'lucide-react';
import type { GalleryItem, ServiceCategory, ServiceId } from '../data/servicesData';
import { filterGalleryItems } from '../utils/enquiryLogic';
import { MediaFrame } from './ArtworkFallbacks';

interface GallerySectionProps {
  services: ServiceCategory[];
  gallery: GalleryItem[];
  onEnquireAboutLook: (serviceId: ServiceId, subcategoryName: string) => void;
  onOpenGalleryPage?: () => void;
}

export function GallerySection({
  services,
  gallery,
  onEnquireAboutLook,
  onOpenGalleryPage,
}: GallerySectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<ServiceId | 'all'>('all');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const filterTabs = useMemo<Array<{ id: ServiceId | 'all'; label: string }>>(
    () => [
      { id: 'all', label: 'All Work' },
      ...services.map((service) => ({
        id: service.id,
        label: service.name,
      })),
    ],
    [services]
  );

  const filteredAll = filterGalleryItems(gallery, selectedCategory);
  const visibleItems = selectedCategory === 'all' ? filteredAll.slice(0, 7) : filteredAll;

  return (
    <section id="gallery" className="border-b border-[#E8DCD8] bg-[#FFFDFB] py-16 sm:py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#8C4563]">
              Event Showcase · Portfolio Preview
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#2D1E26] text-balance">
              Celebrations Across Amravati &amp; Yavatmal
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <p className="text-sm text-[#5E4753] tabular-nums">
              Showing {visibleItems.length} of {gallery.length} curated setups
            </p>
            {onOpenGalleryPage && (
              <button
                type="button"
                onClick={onOpenGalleryPage}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md border border-[#D8C4C0] bg-[#FAF7F4] px-4 py-2 text-sm font-medium text-[#4A1C33] transition-colors duration-150 hover:bg-[#F5E7E3] whitespace-nowrap shrink-0"
              >
                <span>Open Full Category Gallery</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="mt-8 flex flex-wrap items-center gap-2 border-b border-[#E8DCD8] pb-4"
          role="tablist"
          aria-label="Filter gallery by service category"
        >
          {filterTabs.map((tab) => {
            const isActive = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(tab.id)}
                className={`min-h-[40px] rounded-md px-3.5 py-2 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B2748] ${
                  isActive
                    ? 'bg-[#6B2748] text-[#FFFDFB]'
                    : 'border border-[#E8DCD8] bg-[#FAF7F4] text-[#4A323D] hover:bg-[#F5E7E3]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Gallery Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item, idx) => (
            <article
              key={item.id}
              className={`group flex flex-col overflow-hidden rounded-xl border border-[#E8DCD8] bg-[#FAF7F4] ${
                selectedCategory === 'all' && idx === 0 ? 'sm:col-span-2 lg:col-span-2' : ''
              }`}
            >
              <div
                className={`relative overflow-hidden border-b border-[#E8DCD8] ${
                  selectedCategory === 'all' && idx === 0 ? 'aspect-[16/9]' : 'aspect-[4/3]'
                }`}
              >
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
                  className="absolute right-3 bottom-3 inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#FFFDFB]/50 bg-[#24131D]/70 text-[#FFFDFB] backdrop-blur-xs transition-colors duration-150 hover:bg-[#24131D]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFFDFB]"
                >
                  <Maximize2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#7A616D]">
                    <span className="font-medium text-[#6B2748]">{item.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.subcategoryName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.location}</span>
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-semibold text-[#2D1E26]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#523B46]">
                    {item.caption}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#EAE0DC]">
                  <button
                    type="button"
                    onClick={() => onEnquireAboutLook(item.categoryId, item.subcategoryName)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B2748] underline-offset-4 hover:underline whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B2748]"
                  >
                    <span>Enquire About This Look</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Lightbox Dialog */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1218]/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
        >
          <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-[#E8DCD8] bg-[#FFFDFB]">
            <div className="flex items-center justify-between border-b border-[#E8DCD8] px-6 py-4">
              <div>
                <p className="text-xs text-[#7A616D]">
                  {lightboxItem.categoryLabel} · {lightboxItem.subcategoryName} · {lightboxItem.location}
                </p>
                <h3 id="lightbox-title" className="font-display text-2xl font-semibold text-[#2D1E26]">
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
    </section>
  );
}
