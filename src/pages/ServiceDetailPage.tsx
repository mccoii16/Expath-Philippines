import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronRight, Info } from 'lucide-react';
import {
  getRelatedServices,
  getServiceBySlug,
  type VisaService,
} from '../data/services';
import { COMPANY_INFO } from '../data/brand';
import { ServiceAccreditationNote } from '../components/AccreditationsSection';
import { ConsultationForm } from '../components/ConsultationForm';
import { EditorialImage } from '../components/EditorialImage';
import { FaqAccordion } from '../components/FaqAccordion';
import { MagneticButton } from '../components/MagneticButton';
import { NotFoundPage } from './NotFoundPage';

interface ServiceDetailPageProps {
  slug: string;
}

interface TocSection {
  id: string;
  label: string;
}

export function ServiceDetailPage({ slug }: ServiceDetailPageProps) {
  const service = getServiceBySlug(slug);

  if (!service) {
    return <NotFoundPage />;
  }

  return <ServiceDetailContent key={service.slug} service={service} />;
}

function ServiceDetailContent({ service }: { service: VisaService }) {
  const tocSections = useMemo<TocSection[]>(() => {
    const base: TocSection[] = [
      { id: 'overview', label: 'Overview' },
      ...(service.subOptions && service.subOptions.length > 0
        ? [{ id: 'options', label: 'Categories & Tracks' }]
        : []),
      { id: 'eligibility', label: 'Eligibility' },
      { id: 'benefits', label: 'Benefits & Purpose' },
      { id: 'documents', label: 'Document Checklist' },
      { id: 'process', label: 'Application Process' },
      { id: 'fees', label: 'Fees & Processing' },
      { id: 'faqs', label: 'FAQs' },
      { id: 'consult', label: 'Consultation' },
    ];
    return base;
  }, [service.subOptions]);

  const [activeId, setActiveId] = useState<string>(tocSections[0]?.id ?? 'overview');
  const [readProgress, setReadProgress] = useState(0);

  const related = getRelatedServices(service.relatedSlugs);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-18% 0px -65% 0px', threshold: 0 }
    );

    tocSections.forEach((sec) => {
      const el = document.getElementById(sec.id);
      if (el) observer.observe(el);
    });

    const onScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(0);
        return;
      }
      setReadProgress(Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)));
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [tocSections]);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 104;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  return (
    <article className="bg-[#F6F5F0] text-[#111111]">
      {/* Thin top reading progress bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-[55] h-[2px] bg-transparent pointer-events-none"
      >
        <div
          className="h-full bg-[#F5C400] transition-[width] duration-150 ease-out"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      {/* HERO VARIATION 1: Cinematic Full-Bleed Bottom */}
      {service.heroVariant === 'cinematic-bottom' ? (
        <header className="relative min-h-[82svh] flex flex-col justify-between bg-[#091224] text-white overflow-hidden">
          <div className="absolute inset-0">
            <img
              src={service.heroImage}
              alt={service.heroImageAlt}
              width={service.heroImageWidth}
              height={service.heroImageHeight}
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              style={{ objectPosition: service.heroObjectPosition }}
              className="w-full h-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#091224]/75 via-[#091224]/52 to-[#091224]/92"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#091224]/78 via-[#091224]/35 to-transparent"
            />
          </div>

          <div className="relative z-10 pt-28 sm:pt-32 editorial-container">
            <Breadcrumb light current={service.shortTitle} />
          </div>

          <div className="relative z-10 editorial-container py-14 sm:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-9 space-y-6">
                <p className="type-label text-[#F5C400]">
                  {service.heroLocation}
                </p>
                <h1 className="type-section sm:text-[clamp(2.8rem,5.4vw,5.2rem)] font-normal leading-[1.02] text-white">
                  {service.title}
                </h1>
                <p className="text-lg sm:text-[1.2rem] font-light leading-relaxed text-white/85 max-w-2xl">
                  {service.summary}
                </p>
                <div className="pt-3 flex flex-wrap gap-4">
                  <MagneticButton
                    onClick={() => jumpTo('consult')}
                    variant="yellow"
                  >
                    Book {service.code} Consultation
                  </MagneticButton>
                  <MagneticButton
                    onClick={() => jumpTo('documents')}
                    variant="outline-light"
                  >
                    Document Checklist
                  </MagneticButton>
                </div>
              </div>

              {service.slug === 'srrv-retirement-visa' ? (
                <div className="lg:col-span-3 lg:pb-1">
                  <div className="border-t-2 border-[#F5C400] pt-5 space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F5C400]">
                      Our Signature Offer
                    </p>
                    <p className="text-3xl sm:text-[2.15rem] font-semibold tracking-[-0.025em] leading-none text-[#F5C400]">
                      $0 Agency Fees
                    </p>
                    <p className="text-sm font-medium text-white pt-0.5">
                      Free SRRV Application Assistance
                    </p>
                    <p className="text-xs leading-relaxed text-white/80">
                      As an accredited marketer of the PRA, we handle your
                      entire SRRV visa process without charging any agency fees.
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </header>
      ) : null}

      {/* HERO VARIATION 2: Editorial Split (Warm Off-White Canvas) */}
      {service.heroVariant === 'editorial-split' ? (
        <header className="bg-[#F6F5F0] pt-28 sm:pt-36 pb-16 sm:pb-24 border-b border-[#101C34]/12">
          <div className="editorial-container space-y-10">
            <Breadcrumb light={false} current={service.shortTitle} />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
                <div className="space-y-5">
                  <p className="type-label text-[#4A5262]">
                    {service.heroLocation}
                  </p>
                  <h1 className="type-section sm:text-[clamp(2.6rem,4.7vw,4.7rem)] font-normal leading-[1.03] text-[#101C34]">
                    {service.title}
                  </h1>
                  <p className="text-lg sm:text-[1.15rem] leading-relaxed text-[#4A5262] max-w-xl">
                    {service.summary}
                  </p>
                </div>

                <div className="flex flex-wrap gap-4 pt-2">
                  <MagneticButton
                    onClick={() => jumpTo('consult')}
                    variant="navy"
                  >
                    Request {service.code} Assessment
                  </MagneticButton>
                  <MagneticButton
                    onClick={() => jumpTo('process')}
                    variant="outline-dark"
                  >
                    View Process Steps
                  </MagneticButton>
                </div>
              </div>

              <div className="lg:col-span-6">
                <EditorialImage
                  src={service.heroImage}
                  alt={service.heroImageAlt}
                  width={service.heroImageWidth}
                  height={service.heroImageHeight}
                  objectPosition={service.heroObjectPosition}
                  priority
                  className="h-full min-h-[320px] lg:min-h-[460px]"
                  imgClassName="lg:h-full"
                />
              </div>
            </div>
          </div>
        </header>
      ) : null}

      {/* HERO VARIATION 3: Architectural Deep Navy Split */}
      {service.heroVariant === 'architectural-dark' ? (
        <header className="bg-[#101C34] text-white pt-28 sm:pt-36 pb-16 sm:pb-24">
          <div className="editorial-container space-y-10">
            <Breadcrumb light current={service.shortTitle} />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <div className="lg:col-span-6 space-y-6">
                <p className="type-label text-[#F5C400]">
                  {service.heroLocation}
                </p>
                <h1 className="type-section sm:text-[clamp(2.6rem,4.6vw,4.6rem)] font-normal leading-[1.04] text-white">
                  {service.title}
                </h1>
                <p className="text-lg sm:text-[1.12rem] font-light leading-relaxed text-white/80 max-w-xl">
                  {service.summary}
                </p>
                <div className="flex flex-wrap gap-4 pt-2">
                  <MagneticButton
                    onClick={() => jumpTo('consult')}
                    variant="yellow"
                  >
                    Schedule Case Assessment
                  </MagneticButton>
                  <MagneticButton
                    onClick={() => jumpTo('eligibility')}
                    variant="outline-light"
                  >
                    Review Eligibility
                  </MagneticButton>
                </div>
              </div>

              <div className="lg:col-span-6">
                <EditorialImage
                  src={service.heroImage}
                  alt={service.heroImageAlt}
                  width={service.heroImageWidth}
                  height={service.heroImageHeight}
                  objectPosition={service.heroObjectPosition}
                  priority
                  aspectClassName="aspect-[16/10]"
                />
              </div>
            </div>
          </div>
        </header>
      ) : null}

      {/* Quick Information Overview Strip (Full-Width 4-Col Row Below Hero) */}
      <section
        aria-label="Quick overview"
        className="bg-white border-b border-[#101C34]/12"
      >
        <div className="editorial-container">
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#101C34]/12">
            {service.quickFacts.map((fact) => {
              const isZeroFeeHighlight = fact.label === 'Expath Agency Fee';
              return (
                <div
                  key={fact.label}
                  className="py-6 sm:px-6 first:sm:pl-0 last:sm:pr-0"
                >
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#4A5262]">
                    {fact.label}
                  </dt>
                  <dd
                    className={`mt-2 text-[0.98rem] leading-snug tabular-nums ${
                      isZeroFeeHighlight
                        ? 'font-semibold text-[#101C34] underline decoration-[#F5C400] decoration-2 underline-offset-4'
                        : 'font-medium text-[#101C34]'
                    }`}
                  >
                    {fact.value}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>
      </section>

      {/* Mobile Compact On-Page Section Control */}
      <div className="lg:hidden sticky top-[68px] z-30 bg-[#F6F5F0]/95 backdrop-blur-md border-b border-[#101C34]/12">
        <div className="editorial-container py-3 flex items-center justify-between gap-4">
          <label
            htmlFor="mobile-toc-select"
            className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4A5262] shrink-0"
          >
            Jump to
          </label>
          <select
            id="mobile-toc-select"
            value={activeId}
            onChange={(e) => jumpTo(e.target.value)}
            className="flex-1 bg-white border border-[#101C34]/20 px-3 py-2 text-sm font-medium text-[#101C34] rounded-[2px]"
          >
            {tocSections.map((sec) => (
              <option key={sec.id} value={sec.id}>
                {sec.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Long-Form Editorial Content + Sticky Desktop TOC */}
      <div className="editorial-container py-16 sm:py-24 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Sticky Desktop Table of Contents (3 Columns) */}
          <aside
            aria-label="On this page"
            className="hidden lg:block lg:col-span-3 lg:sticky lg:top-28 space-y-8"
          >
            <div className="space-y-4">
              <p className="type-label text-[#4A5262]">In This Guide</p>
              <nav className="border-l border-[#101C34]/15">
                <ul className="space-y-1">
                  {tocSections.map((sec) => {
                    const isActive = activeId === sec.id;
                    return (
                      <li key={sec.id}>
                        <button
                          type="button"
                          onClick={() => jumpTo(sec.id)}
                          className={`w-full text-left pl-4 py-2 text-sm transition-colors cursor-pointer -ml-[1px] border-l-2 ${
                            isActive
                              ? 'border-[#F5C400] text-[#101C34] font-semibold'
                              : 'border-transparent text-[#4A5262] hover:text-[#101C34]'
                          }`}
                        >
                          {sec.label}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>

            <ServiceAccreditationNote
              agency={service.slug === 'srrv-retirement-visa' ? 'pra' : 'bi'}
            />

            <div className="p-6 bg-[#101C34] text-white space-y-4">
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#F5C400]">
                Direct Assistance
              </p>
              <p className="text-sm leading-relaxed text-white/80">
                Have questions specific to your passport, timeline, or civil
                records? Speak directly with our Cebu consultants.
              </p>
              <button
                type="button"
                onClick={() => jumpTo('consult')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F5C400] editorial-link cursor-pointer"
              >
                <span>Book consultation</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </button>
            </div>
          </aside>

          {/* Editorial Main Reading Column (9 Columns) */}
          <div className="lg:col-span-9 space-y-20 sm:space-y-24">
            {/* Overview */}
            <section id="overview" className="scroll-mt-28 space-y-6">
              <p className="type-label text-[#4A5262]">01 · Overview</p>
              <h2 className="type-subhead sm:text-[2.6rem] font-normal text-[#101C34]">
                {service.overviewHeading}
              </h2>
              <div className="space-y-5 text-[1.06rem] leading-[1.8] text-[#4A5262] max-w-[68ch]">
                {service.overviewParagraphs.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
            </section>

            {/* Program Options / Tracks (SRRV, 13A, ECC) */}
            {service.subOptions && service.subOptions.length > 0 ? (
              <section
                id="options"
                className="scroll-mt-28 pt-12 border-t border-[#101C34]/12 space-y-8"
              >
                <div>
                  <p className="type-label text-[#4A5262] mb-3">
                    Categories & Tracks
                  </p>
                  <h2 className="type-subhead font-normal text-[#101C34]">
                    {service.subOptionsHeading ?? 'Available tracks'}
                  </h2>
                </div>

                <div className="space-y-6">
                  {service.subOptions.map((opt) => (
                    <div
                      key={opt.name}
                      className="bg-white border border-[#101C34]/12 p-7 sm:p-9 space-y-3"
                    >
                      <h3 className="text-xl sm:text-2xl font-medium text-[#101C34]">
                        {opt.name}
                      </h3>
                      <p className="text-xs uppercase tracking-[0.12em] text-[#4A5262]">
                        {opt.eligibility}
                      </p>
                      <p className="text-[1rem] leading-[1.75] text-[#4A5262] max-w-[68ch] pt-1">
                        {opt.details}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Eligibility */}
            <section
              id="eligibility"
              className="scroll-mt-28 pt-12 border-t border-[#101C34]/12 space-y-7"
            >
              <div>
                <p className="type-label text-[#4A5262] mb-3">Eligibility</p>
                <h2 className="type-subhead font-normal text-[#101C34]">
                  {service.eligibilityHeading}
                </h2>
              </div>
              <ul className="space-y-4 max-w-[70ch]">
                {service.eligibilityPoints.map((point, idx) => (
                  <li
                    key={point}
                    className="flex items-start gap-5 pb-4 border-b border-[#101C34]/10 last:border-b-0"
                  >
                    <span className="text-xs font-semibold tracking-[0.14em] tabular-nums text-[#101C34] mt-1.5 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[1.02rem] leading-[1.75] text-[#4A5262]">
                      {point}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Benefits or Purpose */}
            <section
              id="benefits"
              className="scroll-mt-28 pt-12 border-t border-[#101C34]/12 space-y-8"
            >
              <div>
                <p className="type-label text-[#4A5262] mb-3">
                  Benefits & Purpose
                </p>
                <h2 className="type-subhead font-normal text-[#101C34]">
                  {service.benefitsHeading}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
                {service.benefitsPoints.map((benefit, idx) => (
                  <div
                    key={benefit}
                    className="pt-5 border-t border-[#101C34]/18 space-y-2"
                  >
                    <span className="text-xs font-semibold tracking-[0.14em] tabular-nums text-[#4A5262]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <p className="text-[1rem] leading-[1.7] text-[#111111]">
                      {benefit}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Editorial Secondary Visual Break */}
            <div className="pt-4">
              <EditorialImage
                src={service.secondaryImage}
                alt={service.secondaryImageAlt}
                aspectClassName="aspect-[16/9]"
              />
            </div>

            {/* Document Requirements Checklist */}
            <section
              id="documents"
              className="scroll-mt-28 pt-12 border-t border-[#101C34]/12 space-y-8"
            >
              <div className="space-y-3">
                <p className="type-label text-[#4A5262]">Documentation</p>
                <h2 className="type-subhead font-normal text-[#101C34]">
                  {service.documentsHeading}
                </h2>
                <p className="text-[1.02rem] leading-[1.75] text-[#4A5262] max-w-[68ch]">
                  {service.documentsIntro}
                </p>
              </div>

              <div className="space-y-8">
                {service.documentGroups.map((group) => (
                  <div
                    key={group.groupTitle}
                    className="bg-white border border-[#101C34]/12 p-7 sm:p-9 space-y-5"
                  >
                    <h3 className="text-lg font-semibold text-[#101C34] pb-3 border-b border-[#101C34]/10">
                      {group.groupTitle}
                    </h3>
                    <ul className="space-y-3.5">
                      {group.items.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-3.5 text-[0.98rem] leading-[1.65] text-[#4A5262]"
                        >
                          <span
                            aria-hidden="true"
                            className="w-2 h-2 border border-[#101C34] mt-2 shrink-0"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {/* Application Process */}
            <section
              id="process"
              className="scroll-mt-28 pt-12 border-t border-[#101C34]/12 space-y-8"
            >
              <div>
                <p className="type-label text-[#4A5262] mb-3">
                  Application Sequence
                </p>
                <h2 className="type-subhead font-normal text-[#101C34]">
                  {service.processHeading}
                </h2>
              </div>

              <ol className="border-t border-[#101C34]/15">
                {service.processSteps.map((step) => (
                  <li
                    key={step.number}
                    className="py-7 border-b border-[#101C34]/12 grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-8"
                  >
                    <div className="sm:col-span-2">
                      <span className="text-3xl font-light tracking-[-0.03em] tabular-nums text-[#101C34]/40">
                        {step.number}
                      </span>
                    </div>
                    <div className="sm:col-span-10 space-y-2">
                      <h3 className="text-xl font-medium text-[#101C34]">
                        {step.title}
                      </h3>
                      <p className="text-[1rem] leading-[1.7] text-[#4A5262] max-w-[62ch]">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {/* Government Fees & Processing Considerations */}
            <section
              id="fees"
              className="scroll-mt-28 pt-12 border-t border-[#101C34]/12 space-y-7"
            >
              <div>
                <p className="type-label text-[#4A5262] mb-3">
                  Fees & Processing
                </p>
                <h2 className="type-subhead font-normal text-[#101C34]">
                  {service.feesHeading}
                </h2>
              </div>

              <div className="space-y-4 max-w-[68ch]">
                {service.feesPoints.map((item) => (
                  <p
                    key={item}
                    className="text-[1.02rem] leading-[1.75] text-[#4A5262]"
                  >
                    {item}
                  </p>
                ))}
              </div>

              <div className="bg-[#101C34]/[0.04] border border-[#101C34]/15 p-6 flex items-start gap-3.5 max-w-[70ch]">
                <Info
                  size={18}
                  className="text-[#101C34] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="text-sm leading-relaxed text-[#101C34]">
                  {service.governmentNotice}
                </p>
              </div>

              <div className="lg:hidden max-w-[70ch]">
                <ServiceAccreditationNote
                  agency={service.slug === 'srrv-retirement-visa' ? 'pra' : 'bi'}
                />
              </div>
            </section>

            {/* Service-Specific FAQs */}
            <section
              id="faqs"
              className="scroll-mt-28 pt-12 border-t border-[#101C34]/12 space-y-7"
            >
              <div>
                <p className="type-label text-[#4A5262] mb-3">
                  {service.code} Questions
                </p>
                <h2 className="type-subhead font-normal text-[#101C34]">
                  Frequently asked questions
                </h2>
              </div>
              <FaqAccordion items={service.faqs} defaultOpenIndex={0} />
            </section>

            {/* Related Services */}
            <section
              aria-labelledby="related-services-heading"
              className="pt-12 border-t border-[#101C34]/12 space-y-7"
            >
              <h2
                id="related-services-heading"
                className="type-label text-[#4A5262]"
              >
                Related Philippine Visa Services
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {related.map((rel) => (
                  <Link
                    key={rel.slug}
                    to={rel.path}
                    className="group bg-white border border-[#101C34]/12 overflow-hidden flex flex-col justify-between hover:border-[#101C34] transition-colors"
                  >
                    <div>
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[#101C34]">
                        <img
                          src={rel.heroImage}
                          alt={rel.heroImageAlt}
                          width={rel.heroImageWidth}
                          height={rel.heroImageHeight}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          style={{ objectPosition: rel.heroObjectPosition }}
                          className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="p-6 space-y-2">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4A5262]">
                          {rel.categoryLabel}
                        </span>
                        <h3 className="text-lg font-medium text-[#101C34] leading-snug">
                          {rel.shortTitle}
                        </h3>
                        <p className="text-sm leading-relaxed text-[#4A5262]">
                          {rel.navSubtitle}
                        </p>
                      </div>
                    </div>
                    <div className="px-6 pb-6 pt-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#101C34]">
                        <span>Read guide</span>
                        <ArrowUpRight
                          size={14}
                          aria-hidden="true"
                          className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Prefilled Service Consultation Band */}
      <section
        id="consult"
        aria-labelledby="service-consult-heading"
        className="scroll-mt-20 bg-[#101C34] text-white py-20 sm:py-28"
      >
        <div className="editorial-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-5 space-y-5">
              <p className="type-label text-[#F5C400]">
                {service.code} Consultation
              </p>
              <h2
                id="service-consult-heading"
                className="type-subhead sm:text-[2.85rem] font-normal leading-[1.08] text-white"
              >
                Speak with Expath about your {service.shortTitle}.
              </h2>
              <p className="text-[1rem] leading-[1.75] text-white/75 max-w-md">
                Share your timeline, nationality, and current Philippine stay
                status. Your service selection is prefilled below so our Cebu
                team can prepare relevant guidance.
              </p>
              <div className="pt-4 text-sm text-white/70 space-y-1">
                <p>{COMPANY_INFO.phoneDisplay}</p>
                <p>{COMPANY_INFO.emailPrimary}</p>
              </div>
            </div>

            <div className="lg:col-span-7 bg-[#091224]/60 border border-white/12 p-7 sm:p-10">
              <ConsultationForm
                defaultService={service.slug}
                theme="dark"
                idPrefix={`svc-${service.slug}`}
              />
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}

function Breadcrumb({ light, current }: { light: boolean; current: string }) {
  const muted = light ? 'text-white/65' : 'text-[#4A5262]';
  const active = light ? 'text-white' : 'text-[#101C34]';
  return (
    <nav aria-label="Breadcrumb">
      <ol className={`flex flex-wrap items-center gap-2 text-xs ${muted}`}>
        <li>
          <Link to="/" className="hover:underline underline-offset-4">
            Home
          </Link>
        </li>
        <li aria-hidden="true">
          <ChevronRight size={13} />
        </li>
        <li>
          <Link to="/services" className="hover:underline underline-offset-4">
            Services
          </Link>
        </li>
        <li aria-hidden="true">
          <ChevronRight size={13} />
        </li>
        <li aria-current="page" className={`font-medium ${active}`}>
          {current}
        </li>
      </ol>
    </nav>
  );
}
