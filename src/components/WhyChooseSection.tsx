import { WHY_CHOOSE_POINTS } from '../data/servicesData';

export function WhyChooseSection() {
  return (
    <section id="why-us" className="border-b border-[#E8DCD8] bg-[#FAF7F4] py-16 sm:py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Narrative Column */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-wide text-[#8C4563]">
              Why Choose ASH EVENTS
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#2D1E26] text-balance">
              Thoughtful Planning Rooted in Tradition &amp; Craft
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#523B46]">
              Whether welcoming a newborn with pastel balloons or designing a fragrant floral mandap for a traditional Maharashtrian wedding, we treat every celebration as a once-in-a-lifetime family memory.
            </p>
            <div className="mt-6 rounded-xl border border-[#E8DCD8] bg-[#FFFDFB] p-5">
              <p className="text-xs font-semibold text-[#6B2748]">
                Transparent Quotation Policy
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#523B46]">
                We do not display rigid one-size-fits-all prices online. Every quotation is prepared after understanding your venue dimensions, floral palette, and ceremony schedule.
              </p>
            </div>
          </div>

          {/* Right 2x2 Asymmetric Editorial Pillars */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
            {WHY_CHOOSE_POINTS.map((point) => (
              <div
                key={point.number}
                className="rounded-xl border border-[#E8DCD8] bg-[#FFFDFB] p-6"
              >
                <span className="font-display text-2xl font-semibold text-[#8C4563] tabular-nums">
                  {point.number}.
                </span>
                <h3 className="mt-2 font-display text-xl font-semibold text-[#2D1E26]">
                  {point.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#523B46]">
                  {point.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
