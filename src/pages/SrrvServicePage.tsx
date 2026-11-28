import { useCallback, useEffect, useRef, useState } from 'react';
import { SRRV_SECTION_NAV } from '../data/srrvEditorial';
import { SrrvEditorialHero } from '../components/srrv/SrrvEditorialHero';
import { SrrvSectionNavigation } from '../components/srrv/SrrvSectionNavigation';
import { SrrvBenefits } from '../components/srrv/SrrvBenefits';
import { SrrvProgramComparison } from '../components/srrv/SrrvProgramComparison';
import { SrrvDocumentChecklist } from '../components/srrv/SrrvDocumentChecklist';
import { SrrvApplicationJourney } from '../components/srrv/SrrvApplicationJourney';
import { SrrvFinancialOverview } from '../components/srrv/SrrvFinancialOverview';
import { SrrvExpathAssistance } from '../components/srrv/SrrvExpathAssistance';
import { SrrvFAQ } from '../components/srrv/SrrvFAQ';
import { SrrvConsultation } from '../components/srrv/SrrvConsultation';
import { SrrvRelatedServices } from '../components/srrv/SrrvRelatedServices';

export function SrrvServicePage() {
  const [activeSectionId, setActiveSectionId] = useState<string>(
    SRRV_SECTION_NAV[0].id
  );
  const [showSectionNav, setShowSectionNav] = useState(false);
  const [headerHeight, setHeaderHeight] = useState(66);
  const heroWrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const updateNavState = () => {
      const headerEl = document.querySelector('header');
      const measuredHeader = headerEl
        ? Math.round(headerEl.getBoundingClientRect().height)
        : 66;
      setHeaderHeight(measuredHeader);

      const heroEl = heroWrapperRef.current;
      if (heroEl) {
        const heroBottom = heroEl.getBoundingClientRect().bottom;
        setShowSectionNav(heroBottom <= measuredHeader + 16);
      }

      // Deterministic scroll-spy so active chapter updates on programmatic or smooth scroll
      const anchorLine = measuredHeader + 130;
      let current = SRRV_SECTION_NAV[0].id;
      for (const sec of SRRV_SECTION_NAV) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= anchorLine) {
          current = sec.id;
        }
      }
      setActiveSectionId(current);
    };

    updateNavState();
    window.addEventListener('scroll', updateNavState, { passive: true });
    window.addEventListener('resize', updateNavState, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateNavState);
      window.removeEventListener('resize', updateNavState);
    };
  }, []);

  const scrollToSection = useCallback(
    (sectionId: string) => {
      const el = document.getElementById(sectionId);
      if (!el) return;
      const offset = sectionId === 'consult' ? headerHeight + 24 : headerHeight + 52;
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    },
    [headerHeight]
  );

  const handleExploreOptions = useCallback(
    () => scrollToSection('visa-options'),
    [scrollToSection]
  );

  const handleConsult = useCallback(
    () => scrollToSection('consult'),
    [scrollToSection]
  );

  return (
    <article className="bg-[#F6F5F0] text-[#111111]">
      {/* SECTION 01: Editorial Hero */}
      <div ref={heroWrapperRef}>
        <SrrvEditorialHero
          onExploreOptions={handleExploreOptions}
          onConsult={handleConsult}
        />
      </div>

      {/* Compact Sticky Horizontal Section Navigation */}
      <SrrvSectionNavigation
        activeSectionId={activeSectionId}
        isVisible={showSectionNav}
        topOffset={headerHeight}
        onSelectSection={scrollToSection}
        onConsult={handleConsult}
      />

      {/* SECTION 02: Life With an SRRV */}
      <SrrvBenefits />

      {/* SECTION 03: Interactive Retirement Pathway Comparison + Pathway Finder */}
      <SrrvProgramComparison onConsult={handleConsult} />

      {/* SECTION 04: Eligibility & Document Preparation */}
      <SrrvDocumentChecklist />

      {/* SECTION 05: Interactive Application Journey */}
      <SrrvApplicationJourney />

      {/* SECTION 06: Deposits, Fees & Financial Planning */}
      <SrrvFinancialOverview onConsult={handleConsult} />

      {/* SECTION 07: Expath's Retirement Visa Assistance + Verified SRRV Reviews */}
      <SrrvExpathAssistance />

      {/* SECTION 08: Editorial FAQ */}
      <SrrvFAQ onConsult={handleConsult} />

      {/* SECTION 09: Personalized Consultation */}
      <SrrvConsultation />

      {/* SECTION 10: Explore Other Residency Options */}
      <SrrvRelatedServices />
    </article>
  );
}
