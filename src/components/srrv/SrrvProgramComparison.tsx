import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  SRRV_PROGRAMS,
  type SrrvProgramTabId,
} from '../../data/srrvEditorial';
import { SrrvPathwayFinder } from './SrrvPathwayFinder';

interface SrrvProgramComparisonProps {
  onConsult: () => void;
}

type ActiveTab = SrrvProgramTabId | 'compare';

const EASE_EDITORIAL = [0.16, 1, 0.3, 1] as const;

export function SrrvProgramComparison({
  onConsult,
}: SrrvProgramComparisonProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('classic-50');

  const activeProgram =
    SRRV_PROGRAMS.find((p) => p.id === activeTab) ?? SRRV_PROGRAMS[0];

  const handleSelectProgramFromFinder = (tabId: ActiveTab) => {
    setActiveTab(tabId);
    const el = document.getElementById('visa-options');
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  return (
    <section
      id="visa-options"
      aria-labelledby="srrv-pathways-heading"
      className="scroll-mt-32 bg-[#101C34] text-white py-20 sm:py-28 lg:py-36"
    >
      <div className="editorial-container space-y-12 sm:space-y-16">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F5C400]">
              02 / Find Your Pathway
            </p>
            <h2
              id="srrv-pathways-heading"
              className="text-[clamp(2.35rem,4.4vw,4.35rem)] font-light tracking-[-0.03em] leading-[1.04] text-white"
            >
              Retirement isn’t{' '}
              <span className="font-serif italic font-normal text-[#F5C400]">
                one-size-fits-all.
              </span>
            </h2>
          </div>

          <div className="lg:col-span-5 lg:pb-1">
            <p className="text-[1.02rem] sm:text-[1.08rem] leading-[1.75] text-white/75 max-w-[48ch]">
              Explore the verified SRRV tracks currently open under the
              Philippine Retirement Authority’s Expanded SRRV framework, or
              compare all categories side by side.
            </p>
          </div>
        </div>

        {/* Interactive Horizontal Program Tabs */}
        <div
          role="tablist"
          aria-label="SRRV visa program tracks"
          className="flex items-center gap-6 sm:gap-10 border-b border-white/15 overflow-x-auto"
          style={{ scrollbarWidth: 'none' }}
        >
          {SRRV_PROGRAMS.map((program) => {
            const isSelected = activeTab === program.id;
            return (
              <button
                key={program.id}
                type="button"
                role="tab"
                id={`tab-${program.id}`}
                aria-selected={isSelected}
                aria-controls="srrv-program-panel"
                onClick={() => setActiveTab(program.id)}
                className={`relative pb-4 pt-2 text-sm sm:text-base font-medium tracking-[0.01em] whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[46px] ${
                  isSelected
                    ? 'text-white font-semibold'
                    : 'text-white/55 hover:text-white/85'
                }`}
              >
                <span>{program.tabLabel}</span>
                {isSelected ? (
                  <motion.span
                    layoutId="srrv-program-tab-underline"
                    transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
                    aria-hidden="true"
                    className="absolute bottom-0 inset-x-0 h-[2px] bg-[#F5C400]"
                  />
                ) : null}
              </button>
            );
          })}

          <button
            type="button"
            role="tab"
            id="tab-compare"
            aria-selected={activeTab === 'compare'}
            aria-controls="srrv-program-panel"
            onClick={() => setActiveTab('compare')}
            className={`relative pb-4 pt-2 text-sm sm:text-base font-medium tracking-[0.01em] whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[46px] ${
              activeTab === 'compare'
                ? 'text-[#F5C400] font-semibold'
                : 'text-white/55 hover:text-white/85'
            }`}
          >
            <span>Compare All Programs</span>
            {activeTab === 'compare' ? (
              <motion.span
                layoutId="srrv-program-tab-underline"
                transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
                aria-hidden="true"
                className="absolute bottom-0 inset-x-0 h-[2px] bg-[#F5C400]"
              />
            ) : null}
          </button>
        </div>

        {/* Active Tab Panel */}
        <div
          id="srrv-program-panel"
          role="tabpanel"
          aria-labelledby={`tab-${activeTab}`}
        >
          <AnimatePresence mode="wait">
            {activeTab === 'compare' ? (
              <motion.div
                key="compare"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.32, ease: EASE_EDITORIAL }}
                className="space-y-6"
              >
                <div className="overflow-x-auto -mx-2 px-2">
                  <table className="w-full min-w-[740px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-white/20 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F5C400]">
                        <th scope="col" className="py-4 pr-6 font-semibold">
                          Criteria
                        </th>
                        {SRRV_PROGRAMS.map((p) => (
                          <th
                            key={p.id}
                            scope="col"
                            className="py-4 px-5 font-semibold text-white"
                          >
                            {p.tabLabel}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/12 text-sm leading-relaxed text-white/80">
                      <tr>
                        <th
                          scope="row"
                          className="py-5 pr-6 text-xs uppercase tracking-[0.12em] text-white/55 font-medium align-top"
                        >
                          Age Requirement
                        </th>
                        {SRRV_PROGRAMS.map((p) => (
                          <td key={p.id} className="py-5 px-5 align-top font-medium text-white">
                            {p.ageRequirement}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <th
                          scope="row"
                          className="py-5 pr-6 text-xs uppercase tracking-[0.12em] text-white/55 font-medium align-top"
                        >
                          Deposit (With Pension)
                        </th>
                        {SRRV_PROGRAMS.map((p) => (
                          <td
                            key={p.id}
                            className="py-5 px-5 align-top text-lg font-semibold text-[#F5C400] tabular-nums"
                          >
                            {p.depositWithPension}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <th
                          scope="row"
                          className="py-5 pr-6 text-xs uppercase tracking-[0.12em] text-white/55 font-medium align-top"
                        >
                          Deposit (Without Pension)
                        </th>
                        {SRRV_PROGRAMS.map((p) => (
                          <td
                            key={p.id}
                            className="py-5 px-5 align-top text-lg font-medium text-white tabular-nums"
                          >
                            {p.depositWithoutPension}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <th
                          scope="row"
                          className="py-5 pr-6 text-xs uppercase tracking-[0.12em] text-white/55 font-medium align-top"
                        >
                          Pension Rules
                        </th>
                        {SRRV_PROGRAMS.map((p) => (
                          <td key={p.id} className="py-5 px-5 align-top text-white/75">
                            {p.pensionRequirement}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <th
                          scope="row"
                          className="py-5 pr-6 text-xs uppercase tracking-[0.12em] text-white/55 font-medium align-top"
                        >
                          Dependents Covered
                        </th>
                        {SRRV_PROGRAMS.map((p) => (
                          <td key={p.id} className="py-5 px-5 align-top text-white/75">
                            {p.dependentsRule}
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>

                <p className="text-xs leading-relaxed text-white/60 max-w-3xl">
                  Note: Previous PRA categories (SRRV Smile and SRRV Human Touch)
                  have been phased out for new enrollments. Exact deposit and
                  pension criteria are verified against active PRA circulars at
                  consultation.
                </p>
              </motion.div>
            ) : (
              <motion.div
                key={activeProgram.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.32, ease: EASE_EDITORIAL }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start"
              >
                {/* Left 5 Columns: Program Identity & Key Deposit Figures */}
                <div className="lg:col-span-5 space-y-8">
                  <div className="space-y-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/60">
                      {activeProgram.shortLabel}
                    </p>
                    <h3 className="text-[clamp(1.75rem,2.8vw,2.65rem)] font-light tracking-[-0.025em] leading-[1.1] text-white">
                      {activeProgram.officialName}
                    </h3>
                    <p className="text-base leading-[1.75] text-white/75">
                      {activeProgram.tagline}
                    </p>
                  </div>

                  {/* Deposit Figures — Clean Architectural Split */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-white/15">
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-white/55">
                        With Qualifying Pension
                      </p>
                      <p className="text-3xl sm:text-[2.25rem] font-light tracking-[-0.03em] text-[#F5C400] tabular-nums">
                        {activeProgram.depositWithPension}
                      </p>
                      <p className="text-xs text-white/60">
                        Required PRA bank deposit
                      </p>
                    </div>

                    <div className="space-y-1.5 sm:border-l sm:border-white/15 sm:pl-6">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-white/55">
                        Without Pension
                      </p>
                      <p className="text-3xl sm:text-[2.25rem] font-light tracking-[-0.03em] text-white tabular-nums">
                        {activeProgram.depositWithoutPension}
                      </p>
                      <p className="text-xs text-white/60">
                        Required PRA bank deposit
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right 7 Columns: Structured Specification Ledger */}
                <div className="lg:col-span-7 border-t border-white/15">
                  <dl className="divide-y divide-white/12">
                    <div className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6">
                      <dt className="sm:col-span-4 text-xs font-semibold uppercase tracking-[0.14em] text-white/55 pt-1">
                        Intended Profile
                      </dt>
                      <dd className="sm:col-span-8 text-[0.98rem] leading-[1.7] text-white/85">
                        {activeProgram.applicantProfile}
                      </dd>
                    </div>

                    <div className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6">
                      <dt className="sm:col-span-4 text-xs font-semibold uppercase tracking-[0.14em] text-white/55 pt-1">
                        Age Criteria
                      </dt>
                      <dd className="sm:col-span-8 text-[0.98rem] leading-[1.7] text-white font-medium">
                        {activeProgram.ageRequirement}
                      </dd>
                    </div>

                    <div className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6">
                      <dt className="sm:col-span-4 text-xs font-semibold uppercase tracking-[0.14em] text-white/55 pt-1">
                        Pension Notes
                      </dt>
                      <dd className="sm:col-span-8 text-[0.98rem] leading-[1.7] text-white/80">
                        {activeProgram.pensionRequirement}
                      </dd>
                    </div>

                    <div className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6">
                      <dt className="sm:col-span-4 text-xs font-semibold uppercase tracking-[0.14em] text-white/55 pt-1">
                        Dependents
                      </dt>
                      <dd className="sm:col-span-8 text-[0.98rem] leading-[1.7] text-white/80">
                        {activeProgram.dependentsRule}
                      </dd>
                    </div>

                    <div className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6">
                      <dt className="sm:col-span-4 text-xs font-semibold uppercase tracking-[0.14em] text-white/55 pt-1">
                        Key Conditions
                      </dt>
                      <dd className="sm:col-span-8 space-y-2.5 text-sm leading-[1.7] text-white/80">
                        {activeProgram.conditions.map((item) => (
                          <p key={item}>{item}</p>
                        ))}
                      </dd>
                    </div>

                    <div className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6">
                      <dt className="sm:col-span-4 text-xs font-semibold uppercase tracking-[0.14em] text-white/55 pt-1">
                        Important Exceptions
                      </dt>
                      <dd className="sm:col-span-8 space-y-2 text-sm leading-[1.7] text-white/70">
                        {activeProgram.exceptions.map((item) => (
                          <p key={item}>{item}</p>
                        ))}
                      </dd>
                    </div>
                  </dl>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Compact Privacy-Friendly Preliminary Pathway Finder */}
        <SrrvPathwayFinder
          onSelectProgramTab={handleSelectProgramFromFinder}
          onConsult={onConsult}
        />
      </div>
    </section>
  );
}
