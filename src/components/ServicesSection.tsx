import { useState } from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import type { ServiceCategory, ServiceId } from '../data/servicesData';
import { MediaFrame } from './ArtworkFallbacks';

interface ServicesSectionProps {
  services: ServiceCategory[];
  onSelectForEnquiry: (serviceId: ServiceId, subcategoryName?: string) => void;
  onSelectForWhatsApp: (serviceId: ServiceId, subcategoryName?: string) => void;
  onOpenServicesPage?: (serviceId: ServiceId) => void;
  onExploreSubcategories?: (serviceId: ServiceId) => void;
}

export function ServicesSection({
  services,
  onSelectForEnquiry,
  onSelectForWhatsApp,
  onOpenServicesPage,
  onExploreSubcategories,
}: ServicesSectionProps) {
  const [expandedServiceId, setExpandedServiceId] = useState<ServiceId>('flower-decoration');

  const handleExploreClick = (id: ServiceId) => {
    setExpandedServiceId(id);
    if (onExploreSubcategories) {
      onExploreSubcategories(id);
    }
  };

  const activeService: ServiceCategory =
    services.find((s) => s.id === expandedServiceId) ?? services[0];

  return (
    <section id="services" className="border-b border-[#E8DCD8] bg-[#FFFDFB] py-16 sm:py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#8C4563]">
              Signature Services · Amravati &amp; Yavatmal
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#2D1E26] text-balance">
              Curated Decoration, Ritual Art &amp; Bridal Styling
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#5E4753]">
            Select any service below to explore its subcategories and request a tailored quotation—no fixed template pricing.
          </p>
        </div>

        {/* 6 Main Services Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => {
            const isSelected = service.id === expandedServiceId;
            return (
              <article
                key={service.id}
                className={`flex flex-col overflow-hidden rounded-xl border transition-colors duration-150 ${
                  isSelected
                    ? 'border-[#6B2748] bg-[#FBF4F2]'
                    : 'border-[#E8DCD8] bg-[#FAF7F4] hover:border-[#C9A4B3]'
                }`}
              >
                <div className="aspect-[4/3] w-full overflow-hidden border-b border-[#E8DCD8]">
                  <MediaFrame
                    imageSrc={service.imageSrc}
                    artworkVariant={service.artworkVariant}
                    alt={service.imageAlt}
                    fallbackTitle={service.name}
                    imgClassName="transition-transform duration-300 hover:scale-[1.03]"
                  />
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-baseline justify-between gap-2 text-xs font-medium text-[#7A616D]">
                    <span>{service.editorialNumber}. Service</span>
                    <span>{service.subcategories.length} Subcategories</span>
                  </div>

                  <h3 className="mt-2 font-display text-2xl font-semibold text-[#2D1E26]">
                    {service.name}
                  </h3>

                  <p className="mt-1.5 text-sm font-medium text-[#6B2748]">
                    {service.shortTagline}
                  </p>

                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#523B46]">
                    {service.description}
                  </p>

                  <div className="mt-4 border-t border-[#E8DCD8] pt-4 text-xs text-[#6B5460]">
                    Includes:{' '}
                    {service.subcategories
                      .slice(0, 3)
                      .map((sub) => sub.name)
                      .join(' · ')}
                    {service.subcategories.length > 3 ? ` · +${service.subcategories.length - 3} more` : ''}
                  </div>

                  <div className="mt-5 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleExploreClick(service.id)}
                      className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-md bg-[#6B2748] px-4 py-2 text-sm font-medium text-[#FFFDFB] transition-colors duration-150 hover:bg-[#531C37] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B2748]"
                    >
                      <span>Explore Subcategories</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectForWhatsApp(service.id)}
                      aria-label={`WhatsApp enquiry for ${service.name}`}
                      className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-md border border-[#D8C4C0] bg-[#FFFDFB] px-3 text-[#4A1C33] transition-colors duration-150 hover:bg-[#F7EAE6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B2748]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Interactive Subcategory Explorer Panel */}
        <div
          id="subcategory-explorer"
          className="mt-10 rounded-2xl border border-[#DFC9C4] bg-[#FBF3F0] p-6 sm:p-8"
          aria-live="polite"
        >
          <div className="flex flex-col gap-4 border-b border-[#E5D3CE] pb-5 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-medium text-[#7A616D]">
                {activeService.editorialNumber}. Subcategory Catalogue · Enquiry for Price
              </p>
              <h3 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#2D1E26]">
                {activeService.name} Options
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {onOpenServicesPage && (
                <button
                  type="button"
                  onClick={() => onOpenServicesPage(activeService.id)}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md border border-[#D8C4C0] bg-[#FFFDFB] px-4 py-2.5 text-sm font-medium text-[#4A1C33] transition-colors duration-150 hover:bg-[#F7EAE6] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B2748]"
                >
                  <span>Full {activeService.name} Page</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onSelectForEnquiry(activeService.id, activeService.subcategories[0]?.name)}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#6B2748] px-5 py-2.5 text-sm font-medium text-[#FFFDFB] transition-colors duration-150 hover:bg-[#531C37] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B2748]"
              >
                <span>Get a Quote for {activeService.name}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activeService.subcategories.map((sub) => (
              <div
                key={sub.id}
                className="flex flex-col justify-between rounded-xl border border-[#E8DCD8] bg-[#FFFDFB] p-5"
              >
                <div>
                  <h4 className="font-display text-xl font-semibold text-[#2D1E26]">
                    {sub.name}
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5E4753]">
                    {sub.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#F0E6E3] pt-3.5">
                  <span className="text-xs font-medium text-[#7A616D]">Custom Quote</span>
                  <button
                    type="button"
                    onClick={() => onSelectForEnquiry(activeService.id, sub.name)}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[#6B2748] underline-offset-4 hover:underline whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B2748]"
                  >
                    <span>Enquire</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
