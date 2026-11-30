import { useMemo, useState } from 'react';
import { COMPANY_INFO } from '../data/brand';
import { EXTENDED_FAQS, type FAQItem } from '../data/faq';
import { FaqAccordion } from '../components/FaqAccordion';
import { MagneticButton } from '../components/MagneticButton';

const CATEGORIES: ('All' | FAQItem['category'])[] = [
  'All',
  'General',
  'Residency',
  'Work & Travel',
  'Compliance',
];

export function FaqPage() {
  const [activeCategory, setActiveCategory] =
    useState<('All' | FAQItem['category'])>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EXTENDED_FAQS.filter((item) => {
      const catOk =
        activeCategory === 'All' || item.category === activeCategory;
      const textOk =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [activeCategory, query]);

  return (
    <div className="bg-[#F6F5F0] text-[#111111]">
      <header className="pt-32 sm:pt-40 pb-14 sm:pb-20 border-b border-[#101C34]/12">
        <div className="editorial-container space-y-6">
          <p className="type-label text-[#4A5262]">
            Philippine Immigration Knowledge Base
          </p>
          <h1 className="type-section sm:text-[clamp(2.8rem,5.2vw,5.2rem)] font-normal text-[#101C34] max-w-4xl">
            Frequently asked{' '}
            <em className="font-serif italic font-normal text-[#101C34]/80">
              questions.
            </em>
          </h1>
          <p className="text-lg leading-relaxed text-[#4A5262] max-w-2xl">
            Practical answers on SRRV retirement residency, 13(a) marriage
            visas, (9G) employment permits, 9(a) tourist extensions, overstays,
            and ECC exit clearance.
          </p>
        </div>
      </header>

      <section className="py-16 sm:py-24">
        <div className="editorial-container space-y-12">
          {/* Interactive Filter Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div
              role="tablist"
              aria-label="FAQ categories"
              className="flex flex-wrap gap-2"
            >
              {CATEGORIES.map((category) => {
                const isSelected = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveCategory(category)}
                    className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] rounded-[2px] border transition-colors cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#101C34] border-[#101C34] text-white'
                        : 'bg-white border-[#101C34]/15 text-[#101C34] hover:border-[#101C34]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <div className="w-full md:w-80">
              <label htmlFor="faq-search" className="sr-only">
                Filter questions
              </label>
              <input
                id="faq-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search visa topics (e.g. SRRV, ECC, 9G)..."
                className="w-full bg-white border border-[#101C34]/20 px-4 py-2.5 text-sm text-[#111111] placeholder:text-[#4A5262]/65 focus:border-[#101C34] focus:outline-none rounded-[2px]"
              />
            </div>
          </div>

          {filtered.length > 0 ? (
            <div className="bg-white border border-[#101C34]/10 px-6 sm:px-10 py-4">
              <FaqAccordion items={filtered} defaultOpenIndex={0} />
            </div>
          ) : (
            <div className="bg-white border border-[#101C34]/12 p-10 text-center space-y-4">
              <p className="text-lg font-medium text-[#101C34]">
                No questions matched “{query}”.
              </p>
              <p className="text-sm text-[#4A5262]">
                Clear your search filter or reach out directly to our Cebu
                consultancy team for case-specific guidance.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveCategory('All');
                }}
                className="text-sm font-semibold text-[#101C34] underline underline-offset-4 cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          )}

          {/* Bottom Consultation Prompt */}
          <div className="bg-[#101C34] text-white p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <p className="type-label text-[#F5C400]">Still have questions?</p>
              <h2 className="text-2xl sm:text-3xl font-normal">
                Speak directly with Expath Philippines.
              </h2>
              <p className="text-sm text-white/75 leading-relaxed">
                Immigration rules depend heavily on nationality, arrival stamps,
                and civil records. Request a tailored initial assessment.
              </p>
            </div>
            <MagneticButton
              href={COMPANY_INFO.consultationBookingUrl}
              variant="yellow"
            >
              Book a Consultation
            </MagneticButton>
          </div>
        </div>
      </section>
    </div>
  );
}
