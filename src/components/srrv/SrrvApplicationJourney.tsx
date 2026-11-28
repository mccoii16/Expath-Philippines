import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Minus, Plus } from 'lucide-react';
import { SRRV_JOURNEY_STAGES } from '../../data/srrvEditorial';

const EASE_EDITORIAL = [0.16, 1, 0.3, 1] as const;

export function SrrvApplicationJourney() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [mobileOpenIndex, setMobileOpenIndex] = useState<number>(0);

  const currentStage = SRRV_JOURNEY_STAGES[activeIndex];
  const progressPercent =
    ((activeIndex + 1) / SRRV_JOURNEY_STAGES.length) * 100;

  const goPrev = () => {
    setActiveIndex((prev) =>
      prev > 0 ? prev - 1 : SRRV_JOURNEY_STAGES.length - 1
    );
  };

  const goNext = () => {
    setActiveIndex((prev) =>
      prev < SRRV_JOURNEY_STAGES.length - 1 ? prev + 1 : 0
    );
  };

  return (
    <section
      id="application"
      aria-labelledby="srrv-journey-heading"
      className="scroll-mt-32 bg-white text-[#111111] py-20 sm:py-28 lg:py-36 border-t border-[#101C34]/10"
    >
      <div className="editorial-container space-y-12 sm:space-y-16">
        {/* Section Opening */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4A5262]">
              04 / The Journey
            </p>
            <h2
              id="srrv-journey-heading"
              className="text-[clamp(2.35rem,4.4vw,4.35rem)] font-light tracking-[-0.03em] leading-[1.04] text-[#101C34]"
            >
              From your first question
              <span className="block font-serif italic font-normal mt-1">
                to your next home.
              </span>
            </h2>
          </div>

          <div className="lg:col-span-5 lg:pb-1 space-y-2">
            <p className="text-[1.02rem] leading-[1.75] text-[#4A5262] max-w-[46ch]">
              Five structured stages taking you from initial eligibility review
              and bank deposit remittance through PRA endorsement, Bureau of
              Immigration stamping, and SRRV ID issuance.
            </p>
          </div>
        </div>

        {/* DESKTOP: Horizontal Interactive Progress Line & Stage Showcase */}
        <div className="hidden lg:block space-y-12">
          {/* Wide Progress Rail + Clickable Numbered Stages */}
          <div className="space-y-6">
            <div className="relative h-[2px] w-full bg-[#101C34]/12 overflow-hidden">
              <motion.div
                aria-hidden="true"
                className="absolute inset-y-0 left-0 bg-[#F5C400]"
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.4, ease: EASE_EDITORIAL }}
              />
            </div>

            <div
              role="tablist"
              aria-label="SRRV application stages"
              className="grid grid-cols-5 gap-6"
            >
              {SRRV_JOURNEY_STAGES.map((stage, idx) => {
                const isActive = idx === activeIndex;
                const isPast = idx < activeIndex;
                return (
                  <button
                    key={stage.number}
                    type="button"
                    role="tab"
                    id={`journey-tab-${stage.number}`}
                    aria-selected={isActive}
                    aria-controls="srrv-journey-detail-panel"
                    onClick={() => setActiveIndex(idx)}
                    className={`text-left pt-2 pb-3 transition-colors cursor-pointer group ${
                      isActive
                        ? 'text-[#101C34]'
                        : isPast
                        ? 'text-[#101C34]/75 hover:text-[#101C34]'
                        : 'text-[#4A5262]/65 hover:text-[#101C34]'
                    }`}
                  >
                    <span
                      className={`block font-serif text-[clamp(2.25rem,3.4vw,3.4rem)] leading-none tabular-nums transition-colors ${
                        isActive
                          ? 'text-[#101C34]'
                          : 'text-[#101C34]/25 group-hover:text-[#101C34]/60'
                      }`}
                    >
                      {stage.number}
                    </span>
                    <span
                      className={`block mt-3 text-sm tracking-[-0.01em] transition-colors ${
                        isActive ? 'font-semibold text-[#101C34]' : 'font-medium'
                      }`}
                    >
                      {stage.shortTitle}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Stage Asymmetric Showcase */}
          <div
            id="srrv-journey-detail-panel"
            role="tabpanel"
            aria-labelledby={`journey-tab-${currentStage.number}`}
            className="pt-8 border-t border-[#101C34]/12 grid grid-cols-12 gap-12 items-stretch"
          >
            {/* Left 7 Columns: Editorial Explanation & Milestones */}
            <div className="col-span-7 flex flex-col justify-between space-y-8 pr-4">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={currentStage.number}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
                  className="space-y-6"
                >
                  <div className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#4A5262]">
                    <span className="text-[#101C34] tabular-nums">
                      Stage {currentStage.number} of 05
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{currentStage.shortTitle}</span>
                  </div>

                  <h3 className="text-[clamp(1.75rem,2.6vw,2.5rem)] font-normal tracking-[-0.02em] leading-[1.16] text-[#101C34] max-w-[26ch]">
                    {currentStage.headline}
                  </h3>

                  <p className="text-[1.06rem] leading-[1.8] text-[#4A5262] max-w-[60ch]">
                    {currentStage.description}
                  </p>

                  <ul className="pt-4 border-t border-[#101C34]/10 space-y-3">
                    {currentStage.milestones.map((milestone) => (
                      <li
                        key={milestone}
                        className="flex items-start gap-3 text-sm sm:text-[0.96rem] text-[#101C34]"
                      >
                        <span
                          aria-hidden="true"
                          className="w-2 h-[2px] bg-[#F5C400] mt-2.5 shrink-0"
                        />
                        <span>{milestone}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>

              {/* Footer Controls & Coordination Note */}
              <div className="pt-6 border-t border-[#101C34]/10 flex items-center justify-between gap-6">
                <p className="text-xs leading-relaxed text-[#4A5262] max-w-[44ch]">
                  {currentStage.coordinationNote}
                </p>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous application stage"
                    className="w-11 h-11 inline-flex items-center justify-center border border-[#101C34]/20 text-[#101C34] hover:bg-[#101C34] hover:text-white hover:border-[#101C34] rounded-[2px] transition-colors cursor-pointer"
                  >
                    <ArrowLeft size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next application stage"
                    className="w-11 h-11 inline-flex items-center justify-center border border-[#101C34]/20 text-[#101C34] hover:bg-[#101C34] hover:text-white hover:border-[#101C34] rounded-[2px] transition-colors cursor-pointer"
                  >
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right 5 Columns: Instant Crossfade Stacked Editorial Photography */}
            <div className="col-span-5">
              <div className="relative h-full min-h-[380px] overflow-hidden bg-[#EAE7DF]">
                {SRRV_JOURNEY_STAGES.map((stage, idx) => {
                  const isCurrent = idx === activeIndex;
                  return (
                    <img
                      key={stage.number}
                      src={stage.image}
                      alt={isCurrent ? stage.imageAlt : ''}
                      aria-hidden={!isCurrent}
                      loading="eager"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className={`absolute inset-0 w-full h-full object-cover transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isCurrent
                          ? 'opacity-100 scale-100 z-10'
                          : 'opacity-0 scale-[1.03] z-0 pointer-events-none'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* MOBILE & TABLET: Clean Vertical Editorial Journey with Expandable Stages */}
        <ol className="lg:hidden border-t border-[#101C34]/15 divide-y divide-[#101C34]/12">
          {SRRV_JOURNEY_STAGES.map((stage, idx) => {
            const isOpen = mobileOpenIndex === idx;
            return (
              <li key={stage.number} className="py-1">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`mobile-journey-${stage.number}`}
                  onClick={() => setMobileOpenIndex(isOpen ? -1 : idx)}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <div className="flex items-baseline gap-4">
                    <span className="font-serif text-3xl leading-none tabular-nums text-[#101C34]/35">
                      {stage.number}
                    </span>
                    <span className="text-lg font-medium text-[#101C34]">
                      {stage.shortTitle}
                    </span>
                  </div>
                  <span
                    aria-hidden="true"
                    className={`w-9 h-9 shrink-0 inline-flex items-center justify-center border rounded-[2px] ${
                      isOpen
                        ? 'bg-[#101C34] border-[#101C34] text-[#F5C400]'
                        : 'border-[#101C34]/20 text-[#101C34]'
                    }`}
                  >
                    {isOpen ? <Minus size={15} /> : <Plus size={15} />}
                  </span>
                </button>

                <div
                  id={`mobile-journey-${stage.number}`}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isOpen
                      ? 'grid-rows-[1fr] opacity-100'
                      : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="pb-6 space-y-4">
                      <h3 className="text-base font-semibold text-[#101C34] leading-snug">
                        {stage.headline}
                      </h3>
                      <p className="text-sm leading-[1.7] text-[#4A5262]">
                        {stage.description}
                      </p>
                      <ul className="space-y-2 pt-2">
                        {stage.milestones.map((m) => (
                          <li
                            key={m}
                            className="flex items-start gap-2.5 text-sm text-[#101C34]"
                          >
                            <span
                              aria-hidden="true"
                              className="w-2 h-[2px] bg-[#F5C400] mt-2.5 shrink-0"
                            />
                            <span>{m}</span>
                          </li>
                        ))}
                      </ul>
                      <p className="text-xs text-[#4A5262] pt-2 border-t border-[#101C34]/10">
                        {stage.coordinationNote}
                      </p>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        {/* Crawl-accessible Complete Stage Summary (Screen-reader / No-JS parity on desktop) */}
        <div className="sr-only">
          <h3>Complete 5-Stage SRRV Application Sequence</h3>
          <ol>
            {SRRV_JOURNEY_STAGES.map((stage) => (
              <li key={`sr-${stage.number}`}>
                {stage.number}. {stage.shortTitle}: {stage.headline} —{' '}
                {stage.description}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
