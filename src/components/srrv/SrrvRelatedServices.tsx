import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { getRelatedServices } from '../../data/services';

const RELATED_SLUGS = [
  '13a-marriage-visa',
  '9a-tourist-visa-extension',
  'ecc',
];

export function SrrvRelatedServices() {
  const related = getRelatedServices(RELATED_SLUGS);

  return (
    <section
      aria-labelledby="srrv-related-heading"
      className="bg-[#F6F5F0] text-[#111111] py-20 sm:py-28 lg:py-32 border-t border-[#101C34]/10"
    >
      <div className="editorial-container space-y-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4A5262]">
              Other Residency &amp; Stay Pathways
            </p>
            <h2
              id="srrv-related-heading"
              className="text-[clamp(2rem,3.6vw,3.4rem)] font-light tracking-[-0.03em] leading-[1.06] text-[#101C34]"
            >
              Explore another{' '}
              <span className="font-serif italic font-normal">
                way forward.
              </span>
            </h2>
          </div>

          <Link
            to="/services"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#101C34] editorial-link whitespace-nowrap shrink-0"
          >
            <span>View all Philippine visa services</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>

        {/* Restrained Editorial Index List — No Repetitive Card Grid */}
        <ul className="border-t border-[#101C34]/15 divide-y divide-[#101C34]/15">
          {related.map((service, idx) => (
            <li key={service.slug}>
              <Link
                to={service.path}
                className="group py-7 sm:py-9 grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8 items-center transition-colors hover:bg-[#101C34]/[0.025] -mx-3 px-3 sm:-mx-4 sm:px-4"
              >
                <div className="md:col-span-1">
                  <span className="font-serif text-2xl sm:text-3xl tabular-nums text-[#101C34]/30 group-hover:text-[#101C34] transition-colors">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>

                <div className="md:col-span-5 space-y-1">
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-[#4A5262]">
                    {service.categoryLabel}
                  </span>
                  <h3 className="text-2xl sm:text-[1.85rem] font-normal tracking-[-0.02em] text-[#101C34] leading-snug">
                    {service.shortTitle}
                  </h3>
                </div>

                <div className="md:col-span-4">
                  <p className="text-sm sm:text-[0.96rem] leading-relaxed text-[#4A5262]">
                    {service.navSubtitle}
                  </p>
                </div>

                <div className="md:col-span-2 flex items-center md:justify-end gap-4">
                  <div className="hidden lg:block w-24 aspect-[16/10] overflow-hidden bg-[#101C34]/10 shrink-0">
                    <img
                      src={service.heroImage}
                      alt={service.heroImageAlt}
                      width={service.heroImageWidth}
                      height={service.heroImageHeight}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      style={{ objectPosition: service.heroObjectPosition }}
                      className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                    />
                  </div>
                  <span
                    aria-hidden="true"
                    className="w-10 h-10 shrink-0 inline-flex items-center justify-center border border-[#101C34]/20 text-[#101C34] group-hover:bg-[#101C34] group-hover:text-[#F5C400] group-hover:border-[#101C34] rounded-[2px] transition-colors"
                  >
                    <ArrowUpRight size={17} />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
