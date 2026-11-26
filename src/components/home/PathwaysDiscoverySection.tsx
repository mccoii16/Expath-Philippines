import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { VISA_SERVICES } from '../../data/services';

const PRIMARY_SLUGS = [
  'srrv-retirement-visa',
  '13a-marriage-visa',
  '9g-working-visa',
  '9a-tourist-visa-extension',
];

export function PathwaysDiscoverySection() {
  const pathways = PRIMARY_SLUGS.map((slug) =>
    VISA_SERVICES.find((s) => s.slug === slug)
  ).filter((s): s is NonNullable<typeof s> => Boolean(s));

  const [activeIndex, setActiveIndex] = useState(0);
  const activeService = pathways[activeIndex] ?? pathways[0];

  useEffect(() => {
    const preloaded = pathways.map((svc) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = svc.heroImage;
      return img;
    });
    return () => {
      preloaded.length = 0;
    };
  }, []);

  return (
    <section
      id="find-your-visa"
      aria-labelledby="pathways-heading"
      className="bg-white py-24 sm:py-32 lg:py-40 border-y border-[#101C34]/10"
    >
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end pb-14 sm:pb-20">
          <div className="lg:col-span-8">
            <p className="type-label text-[#4A5262] mb-4">
              Primary Visa Pathways
            </p>
            <h2
              id="pathways-heading"
              className="type-section font-normal text-[#101C34]"
            >
              Different journeys.{' '}
              <span className="block font-serif italic font-normal text-[#101C34]/80 mt-1">
                The right visa for yours.
              </span>
            </h2>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#101C34] editorial-link"
            >
              <span>Compare all 7 services</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Asymmetric editorial interactive split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left 7 columns: 4 Oversized Interactive Rows */}
          <div className="lg:col-span-7 border-t border-[#101C34]/15">
            {pathways.map((service, idx) => {
              const isActive = idx === activeIndex;
              return (
                <div
                  key={service.slug}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  className={`group relative border-b border-[#101C34]/15 transition-colors duration-300 ${
                    isActive ? 'bg-[#F6F5F0]/80' : 'hover:bg-[#F6F5F0]/50'
                  }`}
                >
                  <Link
                    to={service.path}
                    className="block py-7 sm:py-10 px-1 sm:px-5"
                  >
                    {/* Mobile layout: 1-line metadata bar + full-width editorial copy */}
                    <div className="sm:hidden space-y-3.5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`text-xs font-medium tracking-[0.1em] tabular-nums shrink-0 ${
                              isActive ? 'text-[#101C34]' : 'text-[#4A5262]/65'
                            }`}
                          >
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <p className="text-[10.5px] font-medium tracking-[0.09em] uppercase text-[#4A5262] whitespace-nowrap truncate">
                            {service.slug === 'srrv-retirement-visa' ? (
                              <>
                                {service.code} ·{' '}
                                <span className="font-semibold text-[#101C34]">
                                  $0 Agency Fees
                                </span>
                              </>
                            ) : (
                              `${service.code} · ${service.categoryLabel}`
                            )}
                          </p>
                        </div>
                        <span
                          aria-hidden="true"
                          className={`w-9 h-9 rounded-[2px] flex items-center justify-center shrink-0 border transition-all duration-300 ${
                            isActive
                              ? 'bg-[#101C34] border-[#101C34] text-[#F5C400]'
                              : 'border-[#101C34]/20 text-[#101C34]'
                          }`}
                        >
                          <ArrowUpRight size={16} />
                        </span>
                      </div>

                      <h3 className="text-[1.55rem] font-medium tracking-[-0.02em] text-[#101C34] leading-[1.18]">
                        {service.pathwayPrompt}
                      </h3>
                      <p className="text-[0.95rem] leading-[1.68] text-[#4A5262]">
                        {service.summary}
                      </p>
                    </div>

                    {/* Tablet & Desktop editorial asymmetric row */}
                    <div className="hidden sm:flex items-start justify-between gap-6">
                      <div className="flex items-baseline gap-8">
                        <span
                          className={`text-base font-medium tracking-[0.12em] tabular-nums transition-colors duration-200 shrink-0 ${
                            isActive ? 'text-[#101C34]' : 'text-[#4A5262]/65'
                          }`}
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="space-y-2.5">
                          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#4A5262] whitespace-nowrap">
                            {service.code} · {service.categoryLabel}
                            {service.slug === 'srrv-retirement-visa' ? (
                              <span className="ml-2.5 text-[#101C34] font-semibold underline decoration-[#F5C400] decoration-2 underline-offset-4">
                                $0 Agency Fees
                              </span>
                            ) : null}
                          </p>
                          <h3 className="text-[2rem] font-medium tracking-[-0.02em] text-[#101C34] leading-tight">
                            {service.pathwayPrompt}
                          </h3>
                          <p className="text-[1.02rem] leading-relaxed text-[#4A5262] max-w-xl">
                            {service.summary}
                          </p>
                        </div>
                      </div>

                      <span
                        aria-hidden="true"
                        className={`w-11 h-11 rounded-[2px] flex items-center justify-center shrink-0 border transition-all duration-300 ${
                          isActive
                            ? 'bg-[#101C34] border-[#101C34] text-[#F5C400]'
                            : 'border-[#101C34]/20 text-[#101C34] group-hover:bg-[#101C34] group-hover:text-white'
                        }`}
                      >
                        <ArrowUpRight
                          size={18}
                          className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </span>
                    </div>

                    {/* Mobile inline photography preview on active row */}
                    <div className="mt-6 lg:hidden overflow-hidden aspect-[16/10] bg-[#101C34]">
                      <img
                        src={service.heroImage}
                        alt={service.heroImageAlt}
                        width={service.heroImageWidth}
                        height={service.heroImageHeight}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        style={{ objectPosition: service.heroObjectPosition }}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>

          {/* Right 5 columns: Dedicated Sticky Photographic Preview (Desktop) */}
          <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-28">
            <div className="space-y-6">
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#101C34]">
                <AnimatePresence initial={false}>
                  <motion.img
                    key={activeService.slug}
                    src={activeService.heroImage}
                    alt={activeService.heroImageAlt}
                    width={activeService.heroImageWidth}
                    height={activeService.heroImageHeight}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    style={{
                      objectPosition: activeService.heroPortraitPosition,
                    }}
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                </AnimatePresence>
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#091224]/72 via-[#091224]/15 to-transparent"
                />
                <div className="absolute bottom-6 inset-x-6 text-white">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#F5C400]">
                    {activeService.code} Pathway
                  </p>
                  <p className="mt-1.5 text-xl font-medium">
                    {activeService.title}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6 pt-2 border-t border-[#101C34]/12">
                {activeService.quickFacts.slice(0, 2).map((fact) => (
                  <div key={fact.label}>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#4A5262]">
                      {fact.label}
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#101C34]">
                      {fact.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
