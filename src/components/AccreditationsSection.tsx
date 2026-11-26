import { motion } from 'motion/react';
import { COMPANY_INFO, OFFICIAL_ASSETS } from '../data/brand';

interface AccreditationsSectionProps {
  background?: 'white' | 'paper';
  id?: string;
}

export function AccreditationsSection({
  background = 'white',
  id = 'accreditations',
}: AccreditationsSectionProps) {
  const bgClass = background === 'white' ? 'bg-white' : 'bg-[#F6F5F0]';
  const items = [
    OFFICIAL_ASSETS.accreditations.pra,
    OFFICIAL_ASSETS.accreditations.bi,
  ];

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={`${bgClass} border-b border-[#101C34]/10 py-16 sm:py-24`}
    >
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left 4 columns: Signature Offer Highlight inside existing column */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4 space-y-3.5"
          >
            <p className="type-label text-[#4A5262]">
              Our Signature Offer · PRA Accredited
            </p>
            <h2
              id={`${id}-heading`}
              className="text-3xl sm:text-[2.35rem] font-semibold tracking-[-0.03em] leading-[1.08] text-[#101C34]"
            >
              <span className="inline-block border-b-[3px] border-[#F5C400] pb-1">
                $0 Agency Fees
              </span>
              <span className="block text-xl sm:text-[1.35rem] font-normal tracking-[-0.015em] text-[#101C34]/85 mt-2">
                for SRRV Applications
              </span>
            </h2>
            <p className="text-sm leading-relaxed text-[#4A5262]">
              As an accredited marketer of the{' '}
              <strong className="font-semibold text-[#101C34]">
                Philippine Retirement Authority (PRA)
              </strong>
              , we take care of your entire SRRV visa process{' '}
              <span className="font-semibold text-[#101C34]">
                without charging any agency fees.
              </span>
            </p>
          </motion.div>

          {/* Right 8 columns: Side-by-side PRA (SRRV Services) and BI (BI Services) Official Seals */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-10 sm:gap-12 lg:pl-8 lg:border-l lg:border-[#101C34]/10">
            {items.map((agency, idx) => {
              const isPra = agency.shortName === 'PRA';
              return (
                <motion.div
                  key={agency.shortName}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.65,
                    delay: idx * 0.12,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="flex items-start gap-6"
                >
                  <div className="shrink-0 w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center">
                    <picture>
                      <source srcSet={agency.webp} type="image/webp" />
                      <img
                        src={agency.png}
                        alt={agency.alt}
                        width={agency.width}
                        height={agency.height}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-contain"
                      />
                    </picture>
                  </div>

                  <div className="space-y-1.5 pt-0.5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#4A5262]">
                      {isPra
                        ? 'SRRV Services · PRA Accredited'
                        : 'BI Services · Consultancy Partner'}
                    </p>
                    <h3 className="text-base sm:text-[1.08rem] font-semibold text-[#101C34] leading-snug">
                      {isPra
                        ? 'Save Big: Zero Agency Fees'
                        : 'Expert Immigration Assistance'}
                    </h3>
                    <p className="text-xs font-medium text-[#101C34]/75">
                      {agency.name}
                    </p>
                    <p className="text-sm leading-relaxed text-[#4A5262]">
                      {agency.caption}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Independent Consultancy Clarification */}
        <p className="mt-10 pt-6 border-t border-[#101C34]/8 text-xs leading-relaxed text-[#4A5262]/90 max-w-4xl">
          {COMPANY_INFO.agencyDisclaimer}
        </p>
      </div>
    </section>
  );
}

interface ServiceAccreditationBadgeProps {
  agency: 'pra' | 'bi';
}

export function ServiceAccreditationNote({
  agency,
}: ServiceAccreditationBadgeProps) {
  const data = OFFICIAL_ASSETS.accreditations[agency];

  return (
    <div className="bg-white border border-[#101C34]/12 p-5 space-y-3.5">
      <div className="flex items-center gap-3.5">
        <div className="w-12 h-12 shrink-0 flex items-center justify-center">
          <picture>
            <source srcSet={data.webp} type="image/webp" />
            <img
              src={data.png}
              alt={data.alt}
              width={data.width}
              height={data.height}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-contain"
            />
          </picture>
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#4A5262]">
            {data.relationship}
          </p>
          <p className="text-xs font-semibold text-[#101C34] leading-snug mt-0.5">
            {data.name}
          </p>
        </div>
      </div>
      <p className="text-xs leading-relaxed text-[#4A5262]">{data.caption}</p>
    </div>
  );
}

export function FooterAccreditations() {
  const items = [
    OFFICIAL_ASSETS.accreditations.pra,
    OFFICIAL_ASSETS.accreditations.bi,
  ];

  return (
    <div className="pt-4 border-t border-white/10 space-y-3">
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/55">
        Accreditations &amp; Agency Coordination
      </p>
      <div className="flex flex-wrap items-center gap-5">
        {items.map((agency) => (
          <div key={agency.shortName} className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-full bg-white p-1 shrink-0 inline-flex items-center justify-center">
              <picture>
                <source srcSet={agency.webp} type="image/webp" />
                <img
                  src={agency.png}
                  alt={agency.alt}
                  width={agency.width}
                  height={agency.height}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain"
                />
              </picture>
            </span>
            <div className="leading-tight">
              <span className="block text-xs font-semibold text-white">
                {agency.shortName}
              </span>
              <span className="block text-[11px] text-white/60">
                {agency.shortName === 'PRA'
                  ? 'Accredited Marketer'
                  : 'Consultancy Partner'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
