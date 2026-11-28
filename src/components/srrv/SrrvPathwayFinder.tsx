import { useMemo, useState } from 'react';
import { ArrowUpRight, Info } from 'lucide-react';
import {
  evaluateSrrvPathway,
  type SrrvAgeBand,
  type SrrvCourtesyProfile,
  type SrrvDependentBand,
  type SrrvPensionStatus,
} from '../../lib/srrvPathway';

interface SrrvPathwayFinderProps {
  onSelectProgramTab: (tabId: 'classic-50' | 'classic-40' | 'courtesy' | 'compare') => void;
  onConsult: () => void;
}

const AGE_OPTIONS: { value: SrrvAgeBand; label: string }[] = [
  { value: '50plus', label: '50 or older' },
  { value: '40-49', label: '40 to 49' },
  { value: 'under40', label: 'Under 40' },
];

const PENSION_OPTIONS: { value: SrrvPensionStatus; label: string }[] = [
  { value: 'yes', label: 'Yes — lifetime pension' },
  { value: 'no', label: 'No pension' },
  { value: 'unsure', label: 'Not sure yet' },
];

const COURTESY_OPTIONS: { value: SrrvCourtesyProfile; label: string }[] = [
  { value: 'none', label: 'Standard foreign retiree' },
  { value: 'former_filipino', label: 'Former Filipino citizen' },
  { value: 'diplomat_io', label: 'Retired diplomat / UN / ADB' },
  { value: 'retired_military', label: 'Retired military (bilateral)' },
];

const DEPENDENT_OPTIONS: { value: SrrvDependentBand; label: string }[] = [
  { value: '0', label: 'Principal only' },
  { value: '1-2', label: '1–2 dependents' },
  { value: '3plus', label: '3 or more dependents' },
];

export function SrrvPathwayFinder({
  onSelectProgramTab,
  onConsult,
}: SrrvPathwayFinderProps) {
  const [ageBand, setAgeBand] = useState<SrrvAgeBand>('50plus');
  const [hasPension, setHasPension] = useState<SrrvPensionStatus>('yes');
  const [courtesyProfile, setCourtesyProfile] =
    useState<SrrvCourtesyProfile>('none');
  const [dependents, setDependents] = useState<SrrvDependentBand>('0');

  const recommendation = useMemo(
    () =>
      evaluateSrrvPathway({
        ageBand,
        hasPension,
        courtesyProfile,
        dependents,
      }),
    [ageBand, hasPension, courtesyProfile, dependents]
  );

  const optionButtonClass = (active: boolean) =>
    `px-3.5 py-2.5 text-xs sm:text-[0.8125rem] font-medium rounded-[2px] border transition-colors duration-200 cursor-pointer text-left min-h-[42px] ${
      active
        ? 'bg-[#F5C400] text-[#101C34] border-[#F5C400] font-semibold'
        : 'bg-white/[0.03] text-white/80 border-white/15 hover:border-white/40 hover:text-white'
    }`;

  return (
    <div className="pt-14 sm:pt-20 border-t border-white/15">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left 7 Columns: Lightweight Non-Identifying Questions */}
        <div className="lg:col-span-7 space-y-7">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F5C400]">
              Preliminary Pathway Orientation
            </p>
            <h3 className="text-2xl sm:text-[1.9rem] font-light tracking-[-0.02em] leading-[1.15] text-white">
              Not sure which SRRV track fits your situation?
            </h3>
            <p className="text-sm sm:text-[0.95rem] leading-relaxed text-white/70 max-w-[58ch]">
              Select four quick non-identifying details below for an instant
              orientation — no email or personal details required.
            </p>
          </div>

          <div className="space-y-6">
            <fieldset className="space-y-2.5">
              <legend className="text-xs font-medium uppercase tracking-[0.14em] text-white/70">
                1. Principal applicant age range
              </legend>
              <div className="flex flex-wrap gap-2.5">
                {AGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={ageBand === opt.value}
                    onClick={() => setAgeBand(opt.value)}
                    className={optionButtonClass(ageBand === opt.value)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-2.5">
              <legend className="text-xs font-medium uppercase tracking-[0.14em] text-white/70">
                2. Qualifying lifetime monthly pension
              </legend>
              <div className="flex flex-wrap gap-2.5">
                {PENSION_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={hasPension === opt.value}
                    onClick={() => setHasPension(opt.value)}
                    className={optionButtonClass(hasPension === opt.value)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-2.5">
              <legend className="text-xs font-medium uppercase tracking-[0.14em] text-white/70">
                3. Special Courtesy background (if applicable)
              </legend>
              <div className="flex flex-wrap gap-2.5">
                {COURTESY_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={courtesyProfile === opt.value}
                    onClick={() => setCourtesyProfile(opt.value)}
                    className={optionButtonClass(courtesyProfile === opt.value)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-2.5">
              <legend className="text-xs font-medium uppercase tracking-[0.14em] text-white/70">
                4. Accompanying eligible dependents
              </legend>
              <div className="flex flex-wrap gap-2.5">
                {DEPENDENT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={dependents === opt.value}
                    onClick={() => setDependents(opt.value)}
                    className={optionButtonClass(dependents === opt.value)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
        </div>

        {/* Right 5 Columns: Instant Preliminary Result */}
        <div
          aria-live="polite"
          className="lg:col-span-5 bg-[#091224] border border-white/15 p-7 sm:p-9 space-y-6"
        >
          <div className="space-y-2 pb-5 border-b border-white/12">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F5C400]">
              {recommendation.status === 'matched'
                ? 'Potentially Relevant Track'
                : 'Consultant Review Recommended'}
            </p>
            <h4 className="text-xl sm:text-2xl font-medium tracking-[-0.015em] text-white leading-snug">
              {recommendation.headline}
            </h4>
            <p className="text-lg sm:text-xl font-serif italic text-[#F5C400] tabular-nums pt-0.5">
              {recommendation.depositSummary}
            </p>
          </div>

          <div className="space-y-4 text-sm leading-[1.7] text-white/80">
            <p>{recommendation.summary}</p>
            <p className="text-white/70">{recommendation.dependentNote}</p>
            <ul className="space-y-2 pt-1 border-t border-white/10">
              {recommendation.caveats.map((caveat) => (
                <li
                  key={caveat}
                  className="flex items-start gap-2.5 text-xs leading-relaxed text-white/70"
                >
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 bg-[#F5C400] mt-1.5 shrink-0"
                  />
                  <span>{caveat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onConsult}
              className="inline-flex items-center justify-center gap-2 bg-[#F5C400] text-[#101C34] hover:bg-[#E0B200] px-5 py-3 text-xs sm:text-sm font-semibold rounded-[2px] whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[44px]"
            >
              <span>Discuss This Track With Expath</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onSelectProgramTab(recommendation.programTabId)}
              className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-white/80 hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors cursor-pointer py-2 px-1"
            >
              <span>View full track details</span>
            </button>
          </div>

          <div className="pt-4 border-t border-white/10 flex items-start gap-2.5 text-[11px] leading-relaxed text-white/55">
            <Info size={14} className="shrink-0 mt-0.5 text-white/55" aria-hidden="true" />
            <p>{recommendation.disclaimer}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
