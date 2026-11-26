import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { COMPANY_INFO, WHY_EXPATH_PILLARS } from '../data/brand';
import { HOMEPAGE_FAQS } from '../data/faq';
import { getServicesByCategory } from '../data/services';
import { AccreditationsSection } from '../components/AccreditationsSection';
import { ConsultationForm } from '../components/ConsultationForm';
import { FaqAccordion } from '../components/FaqAccordion';
import { MagneticButton } from '../components/MagneticButton';
import { TeamShowcaseSection } from '../components/TeamShowcaseSection';
import { TestimonialsShowcase } from '../components/TestimonialsShowcase';
import { BrandMarquee } from '../components/home/BrandMarquee';
import { HeroSection } from '../components/home/HeroSection';
import { PathwaysDiscoverySection } from '../components/home/PathwaysDiscoverySection';
import { ScrollProcessSection } from '../components/home/ScrollProcessSection';
import { VisaAssistantSection } from '../components/home/VisaAssistantSection';

gsap.registerPlugin(ScrollTrigger);

export function HomePage() {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const [selectedConsultationService, setSelectedConsultationService] =
    useState('');

  const immigrationAssistance = getServicesByCategory('immigration-assistance');

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.scroll-reveal').forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 84%',
            once: true,
          },
        });
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAssistantConsultation = (serviceLabel: string) => {
    setSelectedConsultationService(serviceLabel);
    scrollToSection('consultation-section');
  };

  return (
    <div ref={pageRef}>
      {/* SECTION 01: Immersive Full-Screen Hero */}
      <HeroSection
        onFindVisa={() => scrollToSection('find-your-visa')}
        onBookConsultation={() => scrollToSection('consultation-section')}
      />

      {/* SECTION 02: Brand Statement Marquee */}
      <BrandMarquee />

      {/* SECTION 03: Official Accreditations (PRA & BI Trust Band) */}
      <AccreditationsSection background="white" id="home-accreditations" />

      {/* SECTION 04: Meet the Real Expath Team (Editorial Introduction Spread) */}
      <TeamShowcaseSection variant="home" background="paper" />

      {/* SECTION 05: Find the Right Visa (Interactive Editorial List) */}
      <PathwaysDiscoverySection />

      {/* SECTION 06: Immigration Assistance (Deep Navy Contrast Section) */}
      <section
        aria-labelledby="assistance-heading"
        className="bg-[#101C34] text-white py-24 sm:py-32 lg:py-40"
      >
        <div className="editorial-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-5 space-y-6 scroll-reveal">
              <p className="type-label text-[#F5C400]">
                Bureau of Immigration Assistance
              </p>
              <h2
                id="assistance-heading"
                className="type-section font-normal text-white"
              >
                When immigration gets complicated,{' '}
                <em className="font-serif italic font-normal text-[#F5C400]">
                  clarity matters.
                </em>
              </h2>
              <p className="text-[1.04rem] leading-[1.75] text-white/75 max-w-md">
                Overstays, changing employers, cancelled sponsorships, and
                mandatory departure clearances demand calm, factual assessment.
                We review your Bureau of Immigration record and guide every
                lawful filing without unrealistic promises.
              </p>
              <div className="pt-4">
                <MagneticButton
                  to="/services#immigration-assistance"
                  variant="yellow"
                >
                  Explore Immigration Services
                </MagneticButton>
              </div>
            </div>

            <div className="lg:col-span-7 border-t border-white/15">
              {immigrationAssistance.map((service, idx) => (
                <Link
                  key={service.slug}
                  to={service.path}
                  className="group block py-7 sm:py-10 border-b border-white/15 hover:border-[#F5C400]/60 transition-colors duration-300"
                >
                  <div className="sm:hidden space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-baseline gap-3 min-w-0">
                        <span className="text-xs font-medium tracking-[0.14em] tabular-nums text-[#F5C400] shrink-0">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <h3 className="text-[1.45rem] font-medium tracking-[-0.02em] text-white group-hover:text-[#F5C400] transition-colors leading-snug">
                          {service.shortTitle}
                        </h3>
                      </div>
                      <ArrowUpRight
                        size={20}
                        aria-hidden="true"
                        className="text-white/60 shrink-0"
                      />
                    </div>
                    <p className="text-[0.95rem] leading-[1.68] text-white/70">
                      {service.summary}
                    </p>
                  </div>

                  <div className="hidden sm:flex items-start justify-between gap-6">
                    <div className="flex items-baseline gap-9">
                      <span className="text-sm font-medium tracking-[0.14em] tabular-nums text-[#F5C400] shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="space-y-2.5">
                        <h3 className="text-[1.9rem] font-medium tracking-[-0.02em] text-white group-hover:text-[#F5C400] transition-colors">
                          {service.shortTitle}
                        </h3>
                        <p className="text-[0.98rem] leading-relaxed text-white/70 max-w-xl">
                          {service.summary}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight
                      size={22}
                      aria-hidden="true"
                      className="text-white/60 shrink-0 mt-1 transition-all duration-300 group-hover:text-[#F5C400] group-hover:translate-x-1 group-hover:-translate-y-1"
                    />
                  </div>
                </Link>
              ))}
              <p className="pt-6 text-xs leading-relaxed text-white/55">
                Note: All immigration petitions, reconsiderations, downgrades,
                and clearances are subject to evaluation and approval by the
                Philippine Bureau of Immigration.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 07: Scroll-Driven Process Timeline */}
      <ScrollProcessSection />

      {/* SECTION 08: Why Expath (Editorial Trust Architecture) */}
      <section
        aria-labelledby="why-expath-heading"
        className="bg-[#F6F5F0] py-24 sm:py-32 lg:py-40 border-t border-[#101C34]/10"
      >
        <div className="editorial-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            <div className="lg:col-span-5 space-y-6 scroll-reveal">
              <p className="type-label text-[#4A5262]">Why Expath Philippines</p>
              <h2
                id="why-expath-heading"
                className="type-section font-normal text-[#101C34]"
              >
                Grounded in Cebu.{' '}
                <span className="block font-serif italic font-normal text-[#101C34]/80 mt-1">
                  Dedicated to every detail.
                </span>
              </h2>
              <p className="text-[1.03rem] leading-[1.75] text-[#4A5262] max-w-md">
                Rather than making lofty claims, we focus on what genuinely
                determines a stress-free relocation: accurate paperwork,
                in-person presence at government offices, and honest guidance.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-12">
              {WHY_EXPATH_PILLARS.map((pillar) => (
                <div
                  key={pillar.index}
                  className="pt-6 border-t border-[#101C34]/20 space-y-3 scroll-reveal"
                >
                  <span className="text-xs font-semibold tracking-[0.16em] tabular-nums text-[#4A5262]">
                    {pillar.index}
                  </span>
                  <h3 className="text-xl font-medium tracking-[-0.015em] text-[#101C34]">
                    {pillar.title}
                  </h3>
                  <p className="text-[0.96rem] leading-[1.7] text-[#4A5262]">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 09: Visa Discovery Assistant */}
      <VisaAssistantSection
        onSelectConsultationService={handleAssistantConsultation}
      />

      {/* SECTION 10: Genuine Uploaded Client Testimonials */}
      <TestimonialsShowcase background="paper" id="home-testimonials" />

      {/* SECTION 11: Frequently Asked Questions */}
      <section
        aria-labelledby="home-faq-heading"
        className="bg-white py-24 sm:py-32 lg:py-40 border-t border-[#101C34]/10"
      >
        <div className="editorial-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-5">
              <p className="type-label text-[#4A5262]">Common Questions</p>
              <h2
                id="home-faq-heading"
                className="type-subhead sm:text-[2.9rem] font-normal tracking-[-0.025em] leading-[1.06] text-[#101C34]"
              >
                Clear answers before you begin.
              </h2>
              <p className="text-[0.98rem] leading-relaxed text-[#4A5262]">
                Accurate guidance grounded in Philippine Bureau of Immigration
                and PRA procedures.
              </p>
              <div className="pt-2">
                <Link
                  to="/faq"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#101C34] editorial-link"
                >
                  <span>Browse full FAQ library</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-8">
              <FaqAccordion items={HOMEPAGE_FAQS} defaultOpenIndex={0} />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 12: Consultation & Contact Conversion Section */}
      <section
        id="consultation-section"
        aria-labelledby="consultation-heading"
        className="relative bg-[#101C34] text-white py-24 sm:py-32 lg:py-40 overflow-hidden"
      >
        <div className="editorial-container relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-start">
            <div className="lg:col-span-5 space-y-8">
              <div>
                <p className="type-label text-[#F5C400] mb-4">
                  Book a Consultation
                </p>
                <h2
                  id="consultation-heading"
                  className="type-section font-normal text-white"
                >
                  Let&apos;s make your{' '}
                  <em className="block font-serif italic font-normal text-[#F5C400] mt-1">
                    next chapter happen.
                  </em>
                </h2>
                <p className="mt-6 text-[1.02rem] leading-[1.75] text-white/75 max-w-md">
                  Tell us about your Philippine visa plans or immigration
                  question. Our Cebu consultancy desk reviews every inquiry
                  personally.
                </p>
              </div>

              <div className="pt-6 border-t border-white/15 space-y-4 text-sm text-white/80">
                <div className="flex items-start gap-3">
                  <MapPin
                    size={17}
                    className="text-[#F5C400] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-medium text-white">Cebu City Office</p>
                    <p className="text-white/70 mt-0.5">
                      {COMPANY_INFO.addressLine1}
                      <br />
                      {COMPANY_INFO.addressLine2}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone
                    size={17}
                    className="text-[#F5C400] shrink-0"
                    aria-hidden="true"
                  />
                  <a
                    href={COMPANY_INFO.phoneHref}
                    className="hover:text-[#F5C400] transition-colors"
                  >
                    {COMPANY_INFO.phoneDisplay}
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <Mail
                    size={17}
                    className="text-[#F5C400] shrink-0"
                    aria-hidden="true"
                  />
                  <a
                    href={`mailto:${COMPANY_INFO.emailPrimary}`}
                    className="hover:text-[#F5C400] transition-colors"
                  >
                    {COMPANY_INFO.emailPrimary}
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-[#091224]/60 border border-white/12 p-7 sm:p-11">
              <ConsultationForm
                defaultService={selectedConsultationService}
                theme="dark"
                idPrefix="home-consult"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
