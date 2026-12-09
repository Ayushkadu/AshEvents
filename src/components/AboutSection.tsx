import { MapPin } from 'lucide-react';
import { SpecialOccasionsArtwork } from './ArtworkFallbacks';

interface AboutSectionProps {
  onEnquireClick: () => void;
}

export function AboutSection({ onEnquireClick }: AboutSectionProps) {
  return (
    <section id="about" className="border-b border-[#E8DCD8] bg-[#FBF4F2] py-16 sm:py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="overflow-hidden rounded-2xl border border-[#E5D3CE] bg-[#FFFDFB] lg:col-span-5">
            <SpecialOccasionsArtwork className="h-full min-h-[280px] w-full" />
          </div>

          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-xs font-semibold tracking-wide text-[#8C4563]">
              About ASH EVENTS
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#2D1E26] text-balance">
              Celebrating Vidarbha’s Cherished Milestones with Warmth &amp; Precision
            </h2>

            <p className="mt-4 text-base leading-relaxed text-[#523B46]">
              ASH EVENTS is an event planning, decoration, and bridal beauty studio serving families across <strong>Amravati</strong> and <strong>Yavatmal, Maharashtra</strong>. We bridge classic Maharashtrian ceremonial traditions—such as Sanskar Bharti rangoli, Munja / Wartabandh, Vastu Shanti, and Barsa naming rituals—with soft pastel floral stages, organic balloon arches, and luminous bridal artistry.
            </p>

            <p className="mt-3 text-base leading-relaxed text-[#523B46]">
              Whether transforming a family living room for a surprise birthday or styling a grand wedding mandap, our team coordinates every floral stem, drape, and bridal detail with personal care.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E5D3CE] bg-[#FFFDFB] p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#4A1C33]">
                  <MapPin className="h-4 w-4 text-[#8C4563]" aria-hidden="true" />
                  <span>Amravati Service Zone</span>
                </div>
                <p className="mt-1 text-sm text-[#5E4753]">
                  Home celebrations, banquet lawns, wedding mandaps, and bridal home visits across Amravati city and nearby towns.
                </p>
              </div>

              <div className="rounded-xl border border-[#E5D3CE] bg-[#FFFDFB] p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#4A1C33]">
                  <MapPin className="h-4 w-4 text-[#8C4563]" aria-hidden="true" />
                  <span>Yavatmal Service Zone</span>
                </div>
                <p className="mt-1 text-sm text-[#5E4753]">
                  Full decoration, rangoli, mehndi, and makeup bookings across Yavatmal venues and family residences.
                </p>
              </div>
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={onEnquireClick}
                className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#6B2748] px-6 py-2.5 text-sm font-medium text-[#FFFDFB] transition-colors duration-150 hover:bg-[#531C37] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B2748]"
              >
                Plan Your Occasion With Us
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
