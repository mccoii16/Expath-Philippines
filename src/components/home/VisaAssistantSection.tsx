import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Info } from 'lucide-react';
import {
  DISCOVERY_DISCLAIMER,
  STAY_GOAL_OPTIONS,
  getStayGoalRecommendation,
  type StayGoalId,
} from '../../lib/visaDiscovery';
import { getServiceBySlug } from '../../data/services';
import { MagneticButton } from '../MagneticButton';

interface VisaAssistantSectionProps {
  onSelectConsultationService: (serviceLabel: string) => void;
}

export function VisaAssistantSection({
  onSelectConsultationService,
}: VisaAssistantSectionProps) {
  const [selectedGoal, setSelectedGoal] = useState<StayGoalId>('retirement');
  const recommendation = getStayGoalRecommendation(selectedGoal);
  const primaryService = getServiceBySlug(recommendation.primaryServiceSlug);
  const secondaryServices = recommendation.secondaryServiceSlugs
    .map((slug) => getServiceBySlug(slug))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  return (
    <section
      id="visa-assistant"
      aria-labelledby="assistant-heading"
      className="bg-white py-24 sm:py-32 lg:py-36 border-y border-[#101C34]/10"
    >
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left 5 columns: Selector */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <p className="type-label text-[#4A5262] mb-4">
                Preliminary Guidance Tool
              </p>
              <h2
                id="assistant-heading"
                className="type-subhead sm:text-[2.75rem] font-normal tracking-[-0.025em] leading-[1.08] text-[#101C34]"
              >
                Not sure which visa is right for you?
              </h2>
              <p className="mt-4 text-[1rem] leading-relaxed text-[#4A5262]">
                Select your primary reason for staying in or departing from the
                Philippines to see potentially relevant Expath pathways.
              </p>
            </div>

            <div
              role="radiogroup"
              aria-label="Primary reason for staying in the Philippines"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5"
            >
              {STAY_GOAL_OPTIONS.map((option) => {
                const isSelected = option.id === selectedGoal;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedGoal(option.id)}
                    className={`w-full text-left px-5 py-4 border rounded-[2px] transition-all duration-200 cursor-pointer flex items-center justify-between gap-4 ${
                      isSelected
                        ? 'bg-[#101C34] border-[#101C34] text-white'
                        : 'bg-[#F6F5F0]/60 border-[#101C34]/12 text-[#101C34] hover:border-[#101C34]/40'
                    }`}
                  >
                    <div>
                      <span className="block text-[0.98rem] font-medium">
                        {option.label}
                      </span>
                      <span
                        className={`block text-xs mt-0.5 ${
                          isSelected ? 'text-white/70' : 'text-[#4A5262]'
                        }`}
                      >
                        {option.shortNote}
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className={`w-2 h-2 shrink-0 transition-colors ${
                        isSelected ? 'bg-[#F5C400]' : 'bg-[#101C34]/20'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 7 columns: Animated Guidance Output */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={recommendation.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="bg-[#F6F5F0] border border-[#101C34]/12 p-7 sm:p-11 space-y-8"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#101C34]/12 pb-6">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A5262]">
                      Suggested Starting Pathway
                    </p>
                    <h3 className="mt-2 text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#101C34]">
                      {primaryService?.title ?? recommendation.consultationPrefill}
                    </h3>
                  </div>
                  {primaryService ? (
                    <span className="text-sm font-semibold tracking-[0.14em] uppercase text-[#101C34]">
                      {primaryService.code}
                    </span>
                  ) : null}
                </div>

                {primaryService ? (
                  <div className="aspect-[16/9] w-full overflow-hidden bg-[#101C34]">
                    <motion.img
                      key={primaryService.slug}
                      src={primaryService.heroImage}
                      alt={primaryService.heroImageAlt}
                      width={primaryService.heroImageWidth}
                      height={primaryService.heroImageHeight}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      style={{ objectPosition: primaryService.heroObjectPosition }}
                      initial={{ opacity: 0.85, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : null}

                <p className="text-[1.03rem] leading-[1.7] text-[#111111]">
                  {recommendation.guidanceSummary}
                </p>

                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4A5262]">
                    Key Considerations
                  </p>
                  <ul className="space-y-2.5">
                    {recommendation.keyConsiderations.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-3 text-[0.95rem] leading-relaxed text-[#4A5262]"
                      >
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 bg-[#101C34] mt-2.5 shrink-0"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {secondaryServices.length > 0 ? (
                  <div className="pt-4 border-t border-[#101C34]/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                    <span className="text-xs uppercase tracking-[0.14em] text-[#4A5262]">
                      Often Paired With:
                    </span>
                    {secondaryServices.map((svc) => (
                      <Link
                        key={svc.slug}
                        to={svc.path}
                        className="inline-flex items-center gap-1 font-medium text-[#101C34] editorial-link"
                      >
                        <span>{svc.shortTitle}</span>
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                ) : null}

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <MagneticButton
                    onClick={() =>
                      onSelectConsultationService(
                        recommendation.consultationPrefill
                      )
                    }
                    variant="navy"
                  >
                    Book Consultation for {primaryService?.code ?? 'This Visa'}
                  </MagneticButton>
                  {primaryService ? (
                    <MagneticButton
                      to={primaryService.path}
                      variant="outline-dark"
                    >
                      Read Full {primaryService.code} Guide
                    </MagneticButton>
                  ) : null}
                </div>

                <p className="pt-4 border-t border-[#101C34]/10 flex items-start gap-2.5 text-xs leading-relaxed text-[#4A5262]">
                  <Info size={15} className="shrink-0 mt-0.5 text-[#101C34]" aria-hidden="true" />
                  <span>{DISCOVERY_DISCLAIMER}</span>
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
