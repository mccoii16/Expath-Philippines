import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { COMPANY_INFO } from '../data/brand';
import { SERVICE_CATEGORIES, getServicesByCategory } from '../data/services';
import { EditorialImage } from '../components/EditorialImage';
import { MagneticButton } from '../components/MagneticButton';

export function ServicesOverviewPage() {
  return (
    <div className="bg-[#F6F5F0] text-[#111111]">
      {/* Editorial Header */}
      <header className="pt-32 sm:pt-40 pb-16 sm:pb-24 border-b border-[#101C34]/12">
        <div className="editorial-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-5">
              <p className="type-label text-[#4A5262]">
                Philippine Visa & Immigration Services
              </p>
              <h1 className="type-section sm:text-[clamp(2.8rem,5.4vw,5.4rem)] font-normal text-[#101C34]">
                Every pathway,{' '}
                <em className="font-serif italic font-normal text-[#101C34]/80">
                  structured with clarity.
                </em>
              </h1>
            </div>
            <div className="lg:col-span-4 space-y-4">
              <p className="text-[1.02rem] leading-relaxed text-[#4A5262]">
                From indefinite retirement and spousal residency to employment
                permits, tourist extensions, and sensitive Bureau of Immigration
                representation.
              </p>
              <MagneticButton
                href={COMPANY_INFO.consultationBookingUrl}
                variant="navy"
              >
                Book a Consultation
              </MagneticButton>
            </div>
          </div>
        </div>
      </header>

      {/* Categorized Service Directory */}
      <div className="editorial-container py-20 sm:py-28 space-y-24 sm:space-y-32">
        {SERVICE_CATEGORIES.map((category, catIdx) => {
          const items = getServicesByCategory(category.key);
          return (
            <section
              key={category.key}
              id={category.key}
              aria-labelledby={`cat-${category.key}`}
              className="scroll-mt-28 space-y-12"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-8 border-b border-[#101C34]/15">
                <div className="lg:col-span-7 space-y-2">
                  <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#4A5262] tabular-nums">
                    Category 0{catIdx + 1}
                  </p>
                  <h2
                    id={`cat-${category.key}`}
                    className="type-subhead sm:text-[2.75rem] font-normal text-[#101C34]"
                  >
                    {category.label}
                  </h2>
                </div>
                <p className="lg:col-span-5 text-[1rem] leading-relaxed text-[#4A5262]">
                  {category.description}
                </p>
              </div>

              <div className="space-y-12">
                {items.map((service) => (
                  <div
                    key={service.slug}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-white border border-[#101C34]/10 p-6 sm:p-10"
                  >
                    <div className="lg:col-span-5">
                      <EditorialImage
                        src={service.heroImage}
                        alt={service.heroImageAlt}
                        width={service.heroImageWidth}
                        height={service.heroImageHeight}
                        objectPosition={service.heroObjectPosition}
                        aspectClassName="aspect-[16/10]"
                      />
                    </div>
                    <div className="lg:col-span-7 space-y-5">
                      <div className="flex items-center gap-3 text-xs uppercase tracking-[0.15em] text-[#4A5262]">
                        <span className="font-semibold text-[#101C34]">
                          {service.code}
                        </span>
                        <span aria-hidden="true">/</span>
                        <span>{service.quickFacts[0]?.value}</span>
                      </div>

                      <h3 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#101C34]">
                        {service.title}
                      </h3>

                      <p className="text-[1rem] leading-[1.7] text-[#4A5262] max-w-2xl">
                        {service.summary}
                      </p>

                      <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2">
                        <Link
                          to={service.path}
                          className="group inline-flex items-center min-h-[44px] min-w-[44px] py-2 text-sm font-semibold text-[#101C34]"
                        >
                          <span className="inline-flex items-center gap-2 border-b border-transparent group-hover:border-[#101C34] transition-colors pb-0.5">
                            <span>Explore full {service.code} guide</span>
                            <ArrowUpRight size={16} aria-hidden="true" />
                          </span>
                        </Link>
                        <Link
                          to={`/contact?service=${encodeURIComponent(service.slug)}`}
                          className="inline-flex items-center min-h-[44px] min-w-[44px] py-2 text-sm text-[#4A5262] hover:text-[#101C34] transition-colors"
                        >
                          Inquire about {service.code}
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}

        {/* Additional Verified Bureau of Immigration & Compliance Services */}
        <section
          aria-labelledby="additional-services-heading"
          className="bg-[#101C34] text-white p-8 sm:p-14"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="type-label text-[#F5C400]">
                Additional Compliance Support
              </p>
              <h2
                id="additional-services-heading"
                className="type-subhead font-normal text-white"
              >
                Other Philippine immigration transactions we coordinate.
              </h2>
              <p className="text-[0.98rem] leading-relaxed text-white/75">
                Beyond our seven core visa and clearance guides, Expath assists
                clients in Cebu with ongoing Bureau of Immigration compliance
                and civil documentation.
              </p>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {COMPANY_INFO.additionalServices.map((item) => (
                <div
                  key={item}
                  className="py-4 px-5 border border-white/15 text-sm font-medium text-white/90"
                >
                  {item}
                </div>
              ))}
              <div className="sm:col-span-2 pt-4">
                <MagneticButton to="/contact" variant="yellow">
                  Ask About Custom Immigration Support
                </MagneticButton>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
