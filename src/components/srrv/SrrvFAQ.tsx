import { useMemo, useState } from 'react';
import { ArrowUpRight, Minus, Plus } from 'lucide-react';
import {
  SRRV_EDITORIAL_FAQS,
  SRRV_FAQ_TOPICS,
} from '../../data/srrvEditorial';
import { filterSrrvFaqs, type SrrvFaqTopic } from '../../lib/srrvPathway';

interface SrrvFAQProps {
  onConsult: () => void;
}

const INITIAL_VISIBLE_COUNT = 6;

export function SrrvFAQ({ onConsult }: SrrvFAQProps) {
  const [selectedTopic, setSelectedTopic] = useState<SrrvFaqTopic>('all');
  const [openId, setOpenId] = useState<string | null>(
    SRRV_EDITORIAL_FAQS[0]?.id ?? null
  );
  const [showAll, setShowAll] = useState(false);

  const filteredFaqs = useMemo(
    () => filterSrrvFaqs(SRRV_EDITORIAL_FAQS, selectedTopic),
    [selectedTopic]
  );

  const visibleFaqs =
    selectedTopic === 'all' && !showAll
      ? filteredFaqs.slice(0, INITIAL_VISIBLE_COUNT)
      : filteredFaqs;

  const hiddenCount =
    selectedTopic === 'all' && !showAll
      ? Math.max(0, filteredFaqs.length - INITIAL_VISIBLE_COUNT)
      : 0;

  return (
    <section
      id="faqs"
      aria-labelledby="srrv-faq-heading"
      className="scroll-mt-32 bg-white text-[#111111] py-20 sm:py-28 lg:py-36 border-t border-[#101C34]/10"
    >
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left 4 Columns: Sticky Editorial Heading & Topic Filter Controls */}
          <div className="lg:col-span-4 space-y-8 lg:sticky lg:top-36">
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4A5262]">
                07 / Common Questions
              </p>
              <h2
                id="srrv-faq-heading"
                className="text-[clamp(2.35rem,4.2vw,4.15rem)] font-light tracking-[-0.03em] leading-[1.04] text-[#101C34]"
              >
                Good to{' '}
                <span className="font-serif italic font-normal">know.</span>
              </h2>
              <p className="text-[1rem] leading-[1.75] text-[#4A5262] max-w-[38ch]">
                Clear, practical answers to the questions retirees ask most
                often. For questions tied to your nationality, pension letter,
                or civil records, speak directly with our Cebu team.
              </p>
            </div>

            {/* Interactive Topic Filter Buttons */}
            <div className="space-y-3 pt-2 border-t border-[#101C34]/12">
              <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#4A5262]">
                Filter by Topic
              </p>
              <div
                role="group"
                aria-label="Filter SRRV questions by topic"
                className="flex flex-wrap gap-2"
              >
                {SRRV_FAQ_TOPICS.map((topic) => {
                  const isActive = selectedTopic === topic.id;
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => {
                        setSelectedTopic(topic.id);
                        const nextList = filterSrrvFaqs(
                          SRRV_EDITORIAL_FAQS,
                          topic.id
                        );
                        if (
                          openId &&
                          !nextList.some((item) => item.id === openId)
                        ) {
                          setOpenId(nextList[0]?.id ?? null);
                        }
                      }}
                      className={`px-3.5 py-2 text-xs font-medium rounded-[2px] border whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[38px] ${
                        isActive
                          ? 'bg-[#101C34] text-white border-[#101C34]'
                          : 'bg-[#F6F5F0] text-[#4A5262] border-[#101C34]/15 hover:border-[#101C34] hover:text-[#101C34]'
                      }`}
                    >
                      {topic.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={onConsult}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101C34] editorial-link cursor-pointer"
              >
                <span>Ask a consultant directly</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right 8 Columns: Accessible Accordion */}
          <div className="lg:col-span-8">
            <div className="border-t border-[#101C34]/15 divide-y divide-[#101C34]/15">
              {visibleFaqs.map((item) => {
                const isOpen = openId === item.id;
                return (
                  <div key={item.id}>
                    <h3 className="m-0">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`srrv-faq-panel-${item.id}`}
                        onClick={() => setOpenId(isOpen ? null : item.id)}
                        className="w-full py-6 sm:py-7 flex items-start justify-between gap-6 text-left cursor-pointer group"
                      >
                        <div className="space-y-1.5 pr-2">
                          <span className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-[#4A5262]">
                            {item.topicLabel}
                          </span>
                          <span className="block text-lg sm:text-[1.22rem] font-medium leading-[1.35] text-[#101C34] group-hover:text-[#101C34]/80 transition-colors">
                            {item.question}
                          </span>
                        </div>

                        <span
                          aria-hidden="true"
                          className={`mt-1 w-9 h-9 shrink-0 inline-flex items-center justify-center border rounded-[2px] transition-colors duration-200 ${
                            isOpen
                              ? 'bg-[#101C34] border-[#101C34] text-[#F5C400]'
                              : 'border-[#101C34]/20 text-[#101C34] group-hover:border-[#101C34]'
                          }`}
                        >
                          {isOpen ? <Minus size={15} /> : <Plus size={15} />}
                        </span>
                      </button>
                    </h3>

                    <div
                      id={`srrv-faq-panel-${item.id}`}
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isOpen
                          ? 'grid-rows-[1fr] opacity-100'
                          : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="pb-7 pr-8 sm:pr-14 text-[0.98rem] sm:text-[1.03rem] leading-[1.8] text-[#4A5262] max-w-[66ch]">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {hiddenCount > 0 ? (
              <div className="pt-8">
                <button
                  type="button"
                  onClick={() => setShowAll(true)}
                  className="inline-flex items-center gap-2 border border-[#101C34]/25 hover:border-[#101C34] text-[#101C34] px-6 py-3 text-sm font-semibold rounded-[2px] transition-colors cursor-pointer min-h-[44px]"
                >
                  <span>Show {hiddenCount} more questions</span>
                  <Plus size={15} aria-hidden="true" />
                </button>
              </div>
            ) : selectedTopic === 'all' && showAll ? (
              <div className="pt-8">
                <button
                  type="button"
                  onClick={() => setShowAll(false)}
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#4A5262] hover:text-[#101C34] transition-colors cursor-pointer py-2"
                >
                  <span>Show fewer questions</span>
                  <Minus size={14} aria-hidden="true" />
                </button>
              </div>
            ) : null}

            {/* Screen-reader / crawlable archive of any folded questions */}
            {hiddenCount > 0 ? (
              <div className="sr-only">
                {filteredFaqs.slice(INITIAL_VISIBLE_COUNT).map((item) => (
                  <div key={`sr-faq-${item.id}`}>
                    <h3>{item.question}</h3>
                    <p>{item.answer}</p>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
