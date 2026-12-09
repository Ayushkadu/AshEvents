import { ArrowRight, MessageCircle } from 'lucide-react';
import { resolveHeroImageUrl } from '../config/businessConfig';

interface HeroSectionProps {
  heroImageSrc?: string;
  onEnquireClick: () => void;
  onWhatsAppClick: () => void;
}

const REGION_HIGHLIGHTS = [
  { label: 'Service Cities', value: 'Amravati & Yavatmal' },
  { label: 'Specialisations', value: '6 Event & Beauty Pillars' },
  { label: 'Pricing Model', value: 'Customised Quotations' },
  { label: 'Design Approach', value: 'Floral & Traditional Elegance' },
];

export function HeroSection({ heroImageSrc, onEnquireClick, onWhatsAppClick }: HeroSectionProps) {
  const activeHeroSrc = resolveHeroImageUrl(heroImageSrc);

  return (
    <section id="top" className="border-b border-[#E8DCD8] bg-[#FAF7F4]">
      <div className="mx-auto max-w-[1200px] px-4 pt-6 pb-10 sm:px-6 lg:px-8 lg:pt-8 lg:pb-12">
        {/* Dominant Editorial Hero Carrier */}
        <div className="relative overflow-hidden rounded-2xl border border-[#E5D5CF] bg-[#24131D]">
          <div className="relative aspect-[16/10] sm:aspect-[16/9] lg:aspect-[21/10] w-full">
            <img
              src={activeHeroSrc}
              alt="ASH EVENTS luxury pastel floral wedding mandap with blush roses, peach florals, jasmine garlands, and brass lanterns"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#24131D]/90 via-[#24131D]/35 to-[#24131D]/10 sm:via-[#24131D]/45 sm:to-[#24131D]/15"
              aria-hidden="true"
            />
          </div>

          <div className="relative bg-[#24131D] p-6 sm:absolute sm:inset-x-0 sm:bottom-0 sm:bg-transparent sm:p-10 lg:p-12">
            <div className="max-w-2xl">
              <p className="text-xs sm:text-sm font-medium tracking-wide text-[#F6DFD8]">
                Amravati &amp; Yavatmal, Maharashtra · Event Planning, Decoration &amp; Beauty
              </p>

              <h1
                className="mt-2.5 sm:mt-3 font-display font-semibold leading-[1.06] tracking-tight text-[#FFFDFB] text-balance"
                style={{ fontSize: 'clamp(2.15rem, 4.4vw, 3.85rem)' }}
              >
                Beautiful Moments. Beautifully Decorated.
              </h1>

              <p className="mt-3 sm:mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-[#F5ECE8]">
                Bespoke balloon and fresh flower installations, Sanskar Bharti rangoli, bridal mehndi, and timeless bridal makeup crafted for cherished family celebrations across Vidarbha.
              </p>

              <div className="mt-5 sm:mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onEnquireClick}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#FAF7F4] px-6 py-3 text-sm font-semibold text-[#4A1C33] transition-colors duration-150 hover:bg-[#F3E1DA] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFFDFB]"
                >
                  <span>Enquire for Quote</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onWhatsAppClick}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#FFFDFB]/55 bg-[#24131D]/55 px-5 py-3 text-sm font-medium text-[#FFFDFB] backdrop-blur-xs transition-colors duration-150 hover:bg-[#24131D]/80 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFFDFB]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>WhatsApp Enquiry</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column regional & craft overview strip below the hero */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:mt-6 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {REGION_HIGHLIGHTS.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-[#E8DCD8] bg-[#FFFDFB] px-4 py-3.5 sm:px-5 sm:py-4"
            >
              <p className="text-xs font-medium text-[#7A616D]">{item.label}</p>
              <p className="mt-1 font-display text-lg sm:text-xl font-semibold text-[#2D1E26]">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
