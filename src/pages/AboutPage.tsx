import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import {
  BRAND_IMAGES,
  COMPANY_INFO,
  WHY_EXPATH_PILLARS,
} from '../data/brand';
import { AccreditationsSection } from '../components/AccreditationsSection';
import { EditorialImage } from '../components/EditorialImage';
import { TeamShowcaseSection } from '../components/TeamShowcaseSection';
import { TestimonialsShowcase } from '../components/TestimonialsShowcase';

export function AboutPage() {
  return (
    <div className="bg-[#F6F5F0] text-[#111111]">
      {/* Editorial Hero */}
      <header className="pt-32 sm:pt-40 pb-16 sm:pb-24 border-b border-[#101C34]/12">
        <div className="editorial-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-end">
            <div className="lg:col-span-8 space-y-6">
              <p className="type-label text-[#4A5262]">
                About {COMPANY_INFO.legalName}
              </p>
              <h1 className="type-section sm:text-[clamp(2.8rem,5.4vw,5.4rem)] font-normal text-[#101C34]">
                Personal guidance for{' '}
                <em className="font-serif italic font-normal text-[#101C34]/80">
                  life in the Philippines.
                </em>
              </h1>
              <p className="text-lg sm:text-[1.2rem] leading-relaxed text-[#4A5262] max-w-2xl">
                Based in Cebu IT Park, Cebu City, Expath Philippine Visa
                Consultancy is a duly accredited marketer of the Philippine
                Retirement Authority (PRA) and a dedicated consultancy partner
                for Bureau of Immigration transactions.
              </p>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <p className="text-xs uppercase tracking-[0.16em] text-[#4A5262]">
                Cebu IT Park · Cebu City 6000
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Meet the Team Spread (Official Expath Team Photo) */}
      <TeamShowcaseSection variant="about" background="paper" />

      {/* Official Accreditations (PRA & BI Seals) */}
      <AccreditationsSection background="white" id="about-accreditations" />

      {/* Verified Approach & Commitments */}
      <section className="bg-[#101C34] text-white py-20 sm:py-28">
        <div className="editorial-container space-y-14">
          <div className="max-w-2xl space-y-4">
            <p className="type-label text-[#F5C400]">How We Work</p>
            <h2 className="type-subhead sm:text-[2.8rem] font-normal text-white">
              Four commitments behind every consultation.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-12">
            {WHY_EXPATH_PILLARS.map((pillar) => (
              <div
                key={pillar.index}
                className="pt-6 border-t border-white/15 space-y-3"
              >
                <span className="text-xs font-semibold tracking-[0.16em] text-[#F5C400] tabular-nums">
                  {pillar.index}
                </span>
                <h3 className="text-xl font-medium text-white">
                  {pillar.title}
                </h3>
                <p className="text-[0.98rem] leading-[1.75] text-white/75">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Genuine Uploaded Client Testimonials */}
      <TestimonialsShowcase background="white" id="about-testimonials" />

      {/* Cebu Office Details & CTA */}
      <section className="py-20 sm:py-28 border-t border-[#101C34]/10">
        <div className="editorial-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="type-label text-[#4A5262]">Visit or Reach Us</p>
              <h2 className="type-subhead font-normal text-[#101C34]">
                Expath Cebu City Office
              </h2>
              <div className="space-y-4 text-[1rem] text-[#4A5262]">
                <p className="flex items-start gap-3">
                  <MapPin
                    size={18}
                    className="text-[#101C34] shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <span>{COMPANY_INFO.addressFull}</span>
                </p>
                <p className="flex items-center gap-3">
                  <Phone
                    size={18}
                    className="text-[#101C34] shrink-0"
                    aria-hidden="true"
                  />
                  <a
                    href={COMPANY_INFO.phoneHref}
                    className="text-[#101C34] font-medium editorial-link"
                  >
                    {COMPANY_INFO.phoneDisplay}
                  </a>
                </p>
                <p className="flex items-center gap-3">
                  <Mail
                    size={18}
                    className="text-[#101C34] shrink-0"
                    aria-hidden="true"
                  />
                  <a
                    href={`mailto:${COMPANY_INFO.emailPrimary}`}
                    className="text-[#101C34] font-medium editorial-link"
                  >
                    {COMPANY_INFO.emailPrimary}
                  </a>
                </p>
              </div>
              <p className="text-sm text-[#4A5262]">
                {COMPANY_INFO.consultationNote}
              </p>
              <div className="pt-2">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#101C34] editorial-link"
                >
                  <span>Schedule an initial assessment</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <EditorialImage
                src={BRAND_IMAGES.heroCoast}
                alt="Golden hour view of the Cebu coastal horizon in the Philippines"
                aspectClassName="aspect-[16/10]"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
